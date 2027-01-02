/**
 * Sample-data engine for the RL simulator. It stands in for the backend, but it is a real,
 * small experiment: a tabular Q-learning agent picks a path for each traffic flow, and both
 * its routes and the static shortest-path routes are scored by the same latency model.
 *
 * Latency model per link and direction, with utilisation u = offered load / capacity:
 *   delay = propagation + Q * u / (1 - u)      for u <= 0.95 (M/M/1 queueing)
 *   beyond 0.95 the curve continues along its tangent, as buffers are finite
 *   loss  = 1 - 1/u                            for u > 1 (fluid approximation)
 *
 * Simplification: load lost on one link is still counted on the links after it.
 */
import type { NetworkLink, NetworkTopology, TrafficFlow } from '../types/network';
import type {
  MetricComparison,
  PerformanceMetrics,
  SimulationConfig,
  SimulationResult,
} from '../types/simulator';
import { seededRandom } from './respond';

const QUEUE_MS = 0.6;
const KNEE = 0.95;
const LOSS_PENALTY = 2; // reward points per 1% of packets lost
const UNROUTABLE_MS = 200; // stands in for latency when a flow has no route
const MAX_HOPS = 7;
const PATH_CHOICES = 5;
const OVERLAP_MS = 2; // how strongly to avoid links that earlier options already use

interface Hop {
  link: NetworkLink;
  key: string;
}

export interface Path {
  nodes: string[];
  hops: Hop[];
  cost: number;
  latencyMs: number;
}

type Load = Map<string, number>;

interface Score {
  latencyMs: number;
  lossPct: number;
  deliveredMbps: number;
  reward: number;
}

export function findPaths(
  topology: NetworkTopology,
  flow: TrafficFlow,
  failed: ReadonlySet<string>,
): Path[] {
  const neighbours = new Map<string, { to: string; link: NetworkLink }[]>();
  for (const node of topology.nodes) neighbours.set(node.id, []);
  for (const link of topology.links) {
    if (failed.has(link.id)) continue;
    neighbours.get(link.source)?.push({ to: link.target, link });
    neighbours.get(link.target)?.push({ to: link.source, link });
  }
  const roles = new Map(topology.nodes.map((node) => [node.id, node.role]));
  const found: Path[] = [];
  const walk = (nodes: string[], hops: Hop[]) => {
    const here = nodes[nodes.length - 1];
    if (here === flow.target) {
      found.push({
        nodes,
        hops,
        cost: hops.reduce((sum, hop) => sum + hop.link.cost, 0),
        latencyMs: hops.reduce((sum, hop) => sum + hop.link.latencyMs, 0),
      });
      return;
    }
    // Edge sites only originate traffic, they never carry it for others.
    if (hops.length > 0 && roles.get(here) === 'edge') return;
    if (hops.length >= MAX_HOPS) return;
    for (const { to, link } of neighbours.get(here) ?? []) {
      if (nodes.includes(to)) continue;
      walk([...nodes, to], [...hops, { link, key: `${here}>${to}` }]);
    }
  };
  walk([flow.source], []);
  return found.sort((a, b) => a.cost - b.cost || a.latencyMs - b.latencyMs);
}

/**
 * The agent's options for one flow: the static route first, then paths that are short but
 * overlap little with those already listed. Taking the cheapest few instead would offer
 * near-copies that all cross the same bottleneck.
 */
export function choosePaths(paths: Path[], count = PATH_CHOICES): Path[] {
  const chosen = paths.slice(0, 1);
  const used = new Map<string, number>();
  const note = (path: Path) =>
    path.hops.forEach(({ key }) => used.set(key, (used.get(key) ?? 0) + 1));
  chosen.forEach(note);
  while (chosen.length < Math.min(count, paths.length)) {
    const rank = (path: Path) =>
      path.latencyMs + OVERLAP_MS * path.hops.reduce((sum, { key }) => sum + (used.get(key) ?? 0), 0);
    const next = paths
      .filter((path) => !chosen.includes(path))
      .reduce((a, b) => (rank(b) < rank(a) ? b : a));
    chosen.push(next);
    note(next);
  }
  return chosen;
}

function linkDelay(link: NetworkLink, load: number): number {
  const u = load / link.capacityMbps;
  const queue =
    u <= KNEE ? u / (1 - u) : KNEE / (1 - KNEE) + (u - KNEE) / (1 - KNEE) ** 2;
  return link.latencyMs + QUEUE_MS * queue;
}

const addLoad = (load: Load, path: Path | null, mbps: number) => {
  for (const hop of path?.hops ?? []) load.set(hop.key, (load.get(hop.key) ?? 0) + mbps);
};

const pathLatency = (path: Path, load: Load) =>
  path.hops.reduce((sum, hop) => sum + linkDelay(hop.link, load.get(hop.key) ?? 0), 0);

const pathDelivery = (path: Path, load: Load) =>
  path.hops.reduce(
    (share, hop) => share * Math.min(1, hop.link.capacityMbps / (load.get(hop.key) ?? 1)),
    1,
  );

/** Scores the first `assignment.length` flows, weighting each by its demand. */
export function scoreRoutes(flows: TrafficFlow[], assignment: (Path | null)[]): Score & { load: Load } {
  const load: Load = new Map();
  assignment.forEach((path, i) => addLoad(load, path, flows[i].demandMbps));
  const total = flows.reduce((sum, flow) => sum + flow.demandMbps, 0);
  let latency = 0;
  let delivered = 0;
  let offered = 0;
  assignment.forEach((path, i) => {
    const { demandMbps } = flows[i];
    offered += demandMbps;
    latency += demandMbps * (path ? pathLatency(path, load) : UNROUTABLE_MS);
    delivered += demandMbps * (path ? pathDelivery(path, load) : 0);
  });
  const latencyMs = latency / total;
  const lossPct = (100 * (offered - delivered)) / total;
  return {
    load,
    latencyMs,
    lossPct,
    deliveredMbps: delivered,
    reward: -(latencyMs + LOSS_PENALTY * lossPct),
  };
}

export interface EngineInput {
  topology: NetworkTopology;
  demandScale: number;
  failedLinks: string[];
  config: SimulationConfig;
}

export const scaleFlows = (flows: TrafficFlow[], scale: number): TrafficFlow[] =>
  flows.map((flow) => ({ ...flow, demandMbps: flow.demandMbps * scale }));

/**
 * One episode routes every flow in turn. The state is which flow is next plus which of its
 * candidate paths would end up over 90% full. Each step is rewarded with the change in the
 * network-wide score, so an episode's total reward equals the final score exactly.
 */
export function trainAgent(flows: TrafficFlow[], choices: Path[][], config: SimulationConfig) {
  const random = seededRandom(config.seed);
  const table = new Map<string, number[]>();
  const valuesFor = (step: number, load: Load) => {
    const crowded = choices[step].map((path) =>
      path.hops.some(
        (hop) =>
          (load.get(hop.key) ?? 0) + flows[step].demandMbps > 0.9 * hop.link.capacityMbps,
      )
        ? 1
        : 0,
    );
    const key = `${step}|${crowded.join('')}`;
    let values = table.get(key);
    if (!values) table.set(key, (values = choices[step].map(() => 0)));
    return values;
  };
  const best = (values: number[]) => values.indexOf(Math.max(...values));

  const playEpisode = (epsilon: number, learn: boolean) => {
    const assignment: (Path | null)[] = [];
    const load: Load = new Map();
    let score = 0;
    for (let step = 0; step < flows.length; step++) {
      const options = choices[step];
      const values = options.length ? valuesFor(step, load) : [];
      const action = random() < epsilon ? Math.floor(random() * options.length) : best(values);
      const path = options[action] ?? null;
      assignment.push(path);
      addLoad(load, path, flows[step].demandMbps);
      const next = scoreRoutes(flows, assignment).reward;
      const reward = next - score;
      score = next;
      if (learn && path) {
        const hasNext = step + 1 < flows.length && choices[step + 1].length > 0;
        const future = hasNext ? Math.max(...valuesFor(step + 1, load)) : 0;
        values[action] += config.learningRate * (reward + future - values[action]);
      }
    }
    return { assignment, score };
  };

  const rewards: number[] = [];
  for (let episode = 0; episode < config.episodes; episode++) {
    const progress = Math.min(1, episode / (0.7 * config.episodes));
    const epsilon = config.exploration + (Math.min(0.02, config.exploration) - config.exploration) * progress;
    rewards.push(playEpisode(epsilon, true).score);
  }
  return { rewards, assignment: playEpisode(0, false).assignment };
}

const busiest = (topology: NetworkTopology, load: Load) =>
  Math.max(...topology.links.map((link) => utilisation(link, load)));

const utilisation = (link: NetworkLink, load: Load) =>
  Math.max(
    load.get(`${link.source}>${link.target}`) ?? 0,
    load.get(`${link.target}>${link.source}`) ?? 0,
  ) / link.capacityMbps;

/** Runs the experiment and returns what the two backend endpoints would. */
export function simulate({ topology, demandScale, failedLinks, config }: EngineInput): {
  result: SimulationResult;
  performance: PerformanceMetrics;
} {
  const flows = scaleFlows(topology.flows, demandScale);
  const failed = new Set([...failedLinks, ...config.failedLinks]);
  const choices = flows.map((flow) => choosePaths(findPaths(topology, flow, failed)));

  const staticRoutes = choices.map((paths) => paths[0] ?? null);
  const { rewards, assignment } = trainAgent(flows, choices, config);
  const before = scoreRoutes(flows, staticRoutes);
  const after = scoreRoutes(flows, assignment);

  const compare = (
    id: string,
    label: string,
    unit: string,
    b: number,
    a: number,
    lowerIsBetter: boolean,
  ): MetricComparison => ({ id, label, unit, before: b, after: a, lowerIsBetter });

  return {
    result: {
      runId: `sample-${JSON.stringify([demandScale, failedLinks, config])}`,
      config,
      rewards,
      baselineReward: before.reward,
      routes: flows.map((flow, i) => {
        const from = staticRoutes[i];
        const to = assignment[i];
        return {
          flowId: flow.id,
          before: from?.nodes ?? [],
          after: to?.nodes ?? [],
          latencyBeforeMs: from && pathLatency(from, before.load),
          latencyAfterMs: to && pathLatency(to, after.load),
        };
      }),
      linkLoads: topology.links.map((link) => ({
        linkId: link.id,
        before: utilisation(link, before.load),
        after: utilisation(link, after.load),
      })),
    },
    performance: {
      comparisons: [
        compare('latency', 'Average latency', 'ms', before.latencyMs, after.latencyMs, true),
        compare('loss', 'Packet loss', '%', before.lossPct, after.lossPct, true),
        compare('delivered', 'Traffic delivered', 'Mbps', before.deliveredMbps, after.deliveredMbps, false),
        compare(
          'busiest',
          'Busiest link load',
          '%',
          100 * busiest(topology, before.load),
          100 * busiest(topology, after.load),
          true,
        ),
      ],
      loadSweep: Array.from({ length: 11 }, (_, i) => {
        const load = (5 + i) / 10;
        const scaled = scaleFlows(flows, load);
        return {
          load,
          latencyBeforeMs: scoreRoutes(scaled, staticRoutes).latencyMs,
          latencyAfterMs: scoreRoutes(scaled, assignment).latencyMs,
        };
      }),
    },
  };
}
