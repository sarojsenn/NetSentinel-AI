import type {
  AiExplanation,
  Anomaly,
  Evidence,
  LogEvidence,
  MetricEvidence,
  RecommendedAction,
  RootCause,
} from '../types/diagnosis';
import { seededRandom } from './respond';

const MINUTE = 60_000;
const STEP = 5 * MINUTE;
/** Sample times are relative to when the page was opened, on a five-minute mark. */
const NOW = Math.floor(Date.now() / STEP) * STEP;
const ago = (minutes: number) => new Date(NOW - minutes * MINUTE).toISOString();

interface MetricSpec {
  id: string;
  label: string;
  unit: string;
  /** Usual value, and how far it normally strays. */
  usual: number;
  spread: number;
  /** Level during the anomaly, and how long it takes to get there. */
  during: number;
  rampMinutes?: number;
  /** When set, the value jumps between usual and `during` at this interval. */
  flapMinutes?: number;
  digits?: number;
  max?: number;
  finding: (stats: { peak: string; low: string; high: string }) => string;
}

const format = (value: number, digits: number) =>
  value.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits });

/** Builds a series from three hours before the anomaly to three hours after, or until now. */
function metric(spec: MetricSpec, startAgo: number, endAgo: number | null): MetricEvidence {
  const random = seededRandom([...(spec.id + spec.label)].reduce((h, c) => h * 31 + c.charCodeAt(0), startAgo));
  const digits = spec.digits ?? 0;
  const ramp = spec.rampMinutes ?? 10;
  const first = startAgo + 180;
  const last = endAgo === null ? 0 : Math.max(0, endAgo - 180);
  const points = [];
  let peak = -Infinity;
  for (let minute = first; minute >= last; minute -= 5) {
    const into = startAgo - minute;
    const active = into >= 0 && (endAgo === null || minute >= endAgo);
    const flapped = spec.flapMinutes && Math.floor(into / spec.flapMinutes) % 2 === 1;
    const share = active && !flapped ? Math.min(1, (into + 5) / ramp) : 0;
    const drift = spec.spread * 0.35 * Math.sin(minute / 47);
    const noise = spec.spread * 0.5 * (random() - 0.5) * (1 + share);
    const level = spec.usual + (spec.during - spec.usual) * share;
    const value = Math.min(spec.max ?? Infinity, Math.max(0, level + drift + noise));
    const rounded = Number(value.toFixed(digits));
    peak = Math.max(peak, rounded);
    points.push({
      time: ago(minute),
      value: rounded,
      expectedLow: Math.max(0, spec.usual - spec.spread + drift),
      expectedHigh: spec.usual + spec.spread + drift,
    });
  }
  return {
    id: spec.id,
    label: spec.label,
    unit: spec.unit,
    points,
    finding: spec.finding({
      peak: format(peak, digits),
      low: format(Math.max(0, spec.usual - spec.spread), digits),
      high: format(spec.usual + spec.spread, digits),
    }),
  };
}

const log = (
  id: string,
  minutesAgo: number,
  source: string,
  level: LogEvidence['level'],
  message: string,
): LogEvidence => ({ id, time: ago(minutesAgo), source, level, message });

const action = (
  id: string,
  title: string,
  why: string,
  steps: string[],
  risk: RecommendedAction['risk'],
  duration: string,
  simulatorScenario: string | null = null,
): RecommendedAction => ({
  id, title, why, steps, risk, duration, simulatorScenario, status: 'suggested',
});

export interface SampleDiagnosis {
  anomaly: Anomaly;
  evidence: Evidence;
  rootCauses: RootCause[];
  explanation: AiExplanation;
  actions: RecommendedAction[];
}

const explained = (
  minutesAgo: number,
  body: Omit<AiExplanation, 'model' | 'generatedAt'>,
): AiExplanation => ({ ...body, model: 'sample-explainer', generatedAt: ago(minutesAgo) });

export const sampleDiagnoses: SampleDiagnosis[] = [
  {
    anomaly: {
      id: 'ANM-2041',
      title: 'Congestion between core-1 and core-2',
      severity: 'critical',
      status: 'open',
      affected: ['core-1', 'core-2', 'core-1_core-2'],
      startedAt: ago(95),
      endedAt: null,
      score: 0.97,
    },
    evidence: {
      metrics: [
        metric({
          id: 'M1', label: 'Load on core-1 to core-2', unit: '%', usual: 58, spread: 9, during: 99,
          rampMinutes: 25, max: 100,
          finding: ({ peak, low, high }) => `Reached ${peak}% of capacity. ${low}% to ${high}% is usual.`,
        }, 95, null),
        metric({
          id: 'M2', label: 'Latency to dc-1', unit: 'ms', usual: 10, spread: 3, during: 53,
          rampMinutes: 30,
          finding: ({ peak, high }) => `Peaked at ${peak} ms. It normally stays under ${high} ms.`,
        }, 95, null),
        metric({
          id: 'M3', label: 'Packets dropped at core-1', unit: '%', usual: 0.1, spread: 0.1, during: 7.2,
          rampMinutes: 35, digits: 1,
          finding: ({ peak }) => `Up to ${peak}% of packets dropped. Almost none is usual.`,
        }, 95, null),
      ],
      logs: [
        log('L1', 97, 'dc-1', 'info', 'Off-site backup started, target gw-1, 320 Mbps'),
        log('L2', 84, 'core-1', 'warning', 'Output queue to core-2 above 80% full'),
        log('L3', 71, 'core-1', 'error', 'Tail drops on the interface to core-2'),
        log('L4', 52, 'core-3', 'info', 'Interface to core-4 idle, 0% load'),
      ],
    },
    rootCauses: [
      {
        id: 'R1',
        title: 'Static routing sends almost everything over one link',
        confidence: 0.82,
        reasoning:
          'Seven of the eight traffic flows cross core-1 to core-2 because it has the lowest routing cost. Together they offer about 1,080 Mbps to a 1,000 Mbps link, while the path through core-3 and core-4 carries nothing.',
        supports: ['M1', 'M3', 'L4'],
        against: null,
      },
      {
        id: 'R2',
        title: 'The off-site backup overlapped with the peak',
        confidence: 0.11,
        reasoning:
          'The backup began two minutes before load started climbing, and adds 320 Mbps close to the affected routers.',
        supports: ['L1'],
        against: 'The backup runs from dc-1 through core-2 to gw-1, so it does not use the congested link.',
      },
      {
        id: 'R3',
        title: 'A failing optic on core-1',
        confidence: 0.03,
        reasoning: 'A degraded transceiver can also cause drops and added delay.',
        supports: ['M3'],
        against: 'No link errors were logged, and drops follow load rather than appearing at random.',
      },
    ],
    explanation: explained(90, {
      summary:
        'The link from core-1 to core-2 is being asked to carry more than it can. Packets queue, then get dropped, and everything bound for the data center slows down.',
      sections: [
        {
          heading: 'What happened',
          text: 'Load climbed to the link\u2019s limit within about 25 minutes. Latency to dc-1 rose with it, and core-1 began dropping packets once its queue filled.',
          evidenceIds: ['M1', 'M2', 'M3', 'L3'],
        },
        {
          heading: 'Why this points to routing',
          text: 'There is spare capacity one hop away. The path through core-3 and core-4 was idle the whole time, so the network has enough room but is not using it.',
          evidenceIds: ['L4', 'M1'],
        },
      ],
      uncertainty:
        'It is not clear why traffic is higher than usual today. Per-application counters from the edge sites would settle that.',
    }),
    actions: [
      action(
        'A1', 'Spread traffic across both core paths',
        'Uses the idle path through core-3 and core-4. This fixes the cause rather than the symptom.',
        [
          'Test the new routes in the RL simulator',
          'Raise the routing cost of core-1 to core-2 from 1 to 5',
          'Watch load and latency for 15 minutes',
        ],
        'Medium', '20 min', 'busy',
      ),
      action(
        'A2', 'Limit file storage traffic during the peak',
        'Takes up to 190 Mbps off the link, enough to bring it back under capacity.',
        ['Apply a 100 Mbps limit to file storage at edge-2', 'Remove it once load is under 70%'],
        'Low', '5 min',
      ),
      action(
        'A3', 'Plan a second link between core-1 and core-2',
        'Gives the busiest pair of routers room to grow, and a fallback if one link fails.',
        ['Confirm free ports on both routers', 'Order optics and fibre', 'Bundle both links with LACP'],
        'Low', '2 to 3 weeks',
      ),
    ],
  },
  {
    anomaly: {
      id: 'ANM-2038',
      title: 'Packet errors on the link from agg-2 to edge-3',
      severity: 'high',
      status: 'investigating',
      affected: ['agg-2', 'edge-3', 'edge-3_agg-2'],
      startedAt: ago(260),
      endedAt: null,
      score: 0.88,
    },
    evidence: {
      metrics: [
        metric({
          id: 'M1', label: 'Corrupted packets received', unit: 'per min', usual: 2, spread: 2, during: 184,
          rampMinutes: 90,
          finding: ({ peak, high }) => `Rose to ${peak} a minute. ${high} or fewer is usual.`,
        }, 260, null),
        metric({
          id: 'M2', label: 'Light received at agg-2', unit: '\u00b5W', usual: 410, spread: 30, during: 96,
          rampMinutes: 120,
          finding: ({ low }) => `Fell to about a quarter of normal. It should stay above ${low} \u00b5W.`,
        }, 260, null),
      ],
      logs: [
        log('L1', 262, 'agg-2', 'warning', 'Receive power low on the port to edge-3'),
        log('L2', 190, 'agg-2', 'error', 'CRC error rate above threshold on the port to edge-3'),
        log('L3', 120, 'edge-3', 'info', 'Transmit power normal, laser temperature normal'),
      ],
    },
    rootCauses: [
      {
        id: 'R1', title: 'Dirty or bent fibre between agg-2 and edge-3', confidence: 0.71,
        reasoning:
          'Light reaching agg-2 dropped gradually while edge-3 kept transmitting at full power, so the light is being lost along the way.',
        supports: ['M2', 'L1', 'L3'], against: null,
      },
      {
        id: 'R2', title: 'A failing receiver in agg-2', confidence: 0.22,
        reasoning: 'A worn-out receiver would report low light in the same way.',
        supports: ['M1', 'M2'], against: 'The other ports on the same card are healthy.',
      },
    ],
    explanation: explained(250, {
      summary:
        'The optical signal from edge-3 is arriving too weak to read reliably, so a growing share of packets is corrupted and has to be sent again.',
      sections: [
        {
          heading: 'What happened',
          text: 'Received light fell steadily over two hours. Packet errors rose as it fell, which is the usual sign of a physical fault rather than a software one.',
          evidenceIds: ['M1', 'M2'],
        },
        {
          heading: 'Why this points to the cable',
          text: 'The sending side reports normal power and temperature. That leaves the fibre, its connectors or the receiver.',
          evidenceIds: ['L1', 'L3'],
        },
      ],
      uncertainty:
        'The fibre and the receiver look the same from here. Swapping the optic on agg-2 would tell them apart.',
    }),
    actions: [
      action(
        'A1', 'Clean and reseat the fibre at both ends',
        'The most common fix for a slow loss of light, and it needs no new parts.',
        ['Move edge-3 traffic to agg-3', 'Clean both connectors', 'Check for tight bends', 'Confirm light is above 380 \u00b5W'],
        'Low', '30 min',
      ),
      action(
        'A2', 'Replace the optic on agg-2',
        'Do this if cleaning does not bring the signal back.',
        ['Fit a spare optic', 'Compare received light before and after'],
        'Low', '15 min',
      ),
    ],
  },
  {
    anomaly: {
      id: 'ANM-2035',
      title: 'Unusual outbound traffic from edge-4',
      severity: 'high',
      status: 'open',
      affected: ['edge-4'],
      startedAt: ago(415),
      endedAt: null,
      score: 0.84,
    },
    evidence: {
      metrics: [
        metric({
          id: 'M1', label: 'DNS lookups from edge-4', unit: 'per min', usual: 320, spread: 90, during: 4100,
          rampMinutes: 20,
          finding: ({ peak, high }) => `Peaked at ${peak} a minute. ${high} or fewer is usual.`,
        }, 415, null),
        metric({
          id: 'M2', label: 'Average length of looked-up names', unit: 'characters', usual: 21, spread: 5, during: 58,
          rampMinutes: 20,
          finding: ({ peak, low, high }) => `Up to ${peak} characters. ${low} to ${high} is usual.`,
        }, 415, null),
      ],
      logs: [
        log('L1', 418, 'edge-4', 'info', 'New device joined the guest network'),
        log('L2', 402, 'edge-4', 'warning', 'DNS request rate limit reached by one device'),
        log('L3', 300, 'gw-1', 'warning', 'Repeated lookups under a single domain registered 3 days ago'),
      ],
    },
    rootCauses: [
      {
        id: 'R1', title: 'A compromised device is sending data out through DNS', confidence: 0.66,
        reasoning:
          'Many long, one-off names under one new domain is how data is hidden inside DNS lookups. It began minutes after a new device joined.',
        supports: ['M1', 'M2', 'L1', 'L3'], against: null,
      },
      {
        id: 'R2', title: 'A misconfigured app is retrying lookups', confidence: 0.24,
        reasoning: 'A broken app can flood DNS after an update.',
        supports: ['M1', 'L2'], against: 'Retries repeat the same name. These names are nearly all different.',
      },
    ],
    explanation: explained(405, {
      summary:
        'One device behind edge-4 is making thousands of unusually long DNS lookups to a newly registered domain. That pattern often means data is leaving the network unnoticed.',
      sections: [
        {
          heading: 'What happened',
          text: 'Lookups rose more than tenfold within 20 minutes of a new device joining the guest network, and the names being looked up became much longer.',
          evidenceIds: ['M1', 'M2', 'L1'],
        },
        {
          heading: 'Why this looks deliberate',
          text: 'The lookups all sit under one domain registered three days ago. Ordinary browsing spreads across many older domains.',
          evidenceIds: ['L3'],
        },
      ],
      uncertainty:
        'The contents of the lookups have not been decoded, so it is not confirmed that data was taken.',
    }),
    actions: [
      action(
        'A1', 'Isolate the device on edge-4',
        'Stops the traffic immediately and keeps the device available for inspection.',
        ['Move the device to the quarantine network', 'Keep it powered on', 'Tell the security team'],
        'Low', '5 min',
      ),
      action(
        'A2', 'Block the domain at both gateways',
        'Covers any other device doing the same thing.',
        ['Add the domain to the DNS block list', 'Search the last 7 days of logs for other matches'],
        'Low', '10 min',
      ),
    ],
  },
  {
    anomaly: {
      id: 'ANM-2032',
      title: 'Routes through gw-2 keep dropping out',
      severity: 'medium',
      status: 'investigating',
      affected: ['gw-2', 'core-4_gw-2'],
      startedAt: ago(690),
      endedAt: ago(560),
      score: 0.71,
    },
    evidence: {
      metrics: [
        metric({
          id: 'M1', label: 'Routes withdrawn by the provider', unit: 'per min', usual: 3, spread: 3, during: 240,
          rampMinutes: 5, flapMinutes: 20,
          finding: ({ peak, high }) => `Bursts of up to ${peak} a minute. ${high} or fewer is usual.`,
        }, 690, 560),
      ],
      logs: [
        log('L1', 690, 'gw-2', 'error', 'BGP session to provider closed: hold timer expired'),
        log('L2', 672, 'gw-2', 'info', 'BGP session to provider established'),
        log('L3', 650, 'gw-2', 'error', 'BGP session to provider closed: hold timer expired'),
        log('L4', 556, 'gw-2', 'info', 'BGP session to provider stable'),
      ],
    },
    rootCauses: [
      {
        id: 'R1', title: 'An unstable router on the provider\u2019s side', confidence: 0.63,
        reasoning: 'The session timed out again and again while gw-2 itself stayed healthy.',
        supports: ['M1', 'L1', 'L3'], against: null,
      },
      {
        id: 'R2', title: 'Packet loss between gw-2 and the provider', confidence: 0.28,
        reasoning: 'Lost keepalive messages would also let the hold timer run out.',
        supports: ['L1', 'L3'], against: 'No interface errors were recorded on gw-2.',
      },
    ],
    explanation: explained(640, {
      summary:
        'The connection between gw-2 and the internet provider kept closing and reopening for about two hours. Each time, traffic had to find another way out.',
      sections: [
        {
          heading: 'What happened',
          text: 'The BGP session timed out repeatedly, and every drop withdrew a burst of routes. It has been stable since.',
          evidenceIds: ['M1', 'L1', 'L3', 'L4'],
        },
      ],
      uncertainty: 'The provider has not confirmed a fault. Their logs for this window would.',
    }),
    actions: [
      action(
        'A1', 'Open a ticket with the provider',
        'The evidence points to their side, and it could return.',
        ['Attach the session log', 'Ask for their router logs for the same window'],
        'Low', '10 min',
      ),
      action(
        'A2', 'Turn on fast failure detection for the session',
        'Traffic would move to gw-1 in under a second instead of after the hold timer.',
        ['Agree BFD settings with the provider', 'Enable BFD on gw-2', 'Test a failover out of hours'],
        'Medium', '1 hour',
      ),
    ],
  },
  {
    anomaly: {
      id: 'ANM-2029',
      title: 'High processor load on core-3',
      severity: 'low',
      status: 'resolved',
      affected: ['core-3'],
      startedAt: ago(1130),
      endedAt: ago(1085),
      score: 0.58,
    },
    evidence: {
      metrics: [
        metric({
          id: 'M1', label: 'Processor load on core-3', unit: '%', usual: 22, spread: 7, during: 86,
          max: 100,
          finding: ({ peak, low, high }) => `Peaked at ${peak}%. ${low}% to ${high}% is usual.`,
        }, 1130, 1085),
      ],
      logs: [
        log('L1', 1132, 'core-3', 'info', 'Configuration change committed by automation'),
        log('L2', 1128, 'core-3', 'warning', 'Route recalculation running longer than 1 second'),
        log('L3', 1084, 'core-3', 'info', 'Processor load back to normal'),
      ],
    },
    rootCauses: [
      {
        id: 'R1', title: 'A configuration change triggered route recalculation', confidence: 0.9,
        reasoning: 'Load jumped two minutes after the change and fell once recalculation finished.',
        supports: ['M1', 'L1', 'L2', 'L3'], against: null,
      },
    ],
    explanation: explained(1080, {
      summary: 'An automated configuration change made core-3 recalculate its routes. It recovered by itself after 45 minutes.',
      sections: [
        {
          heading: 'What happened',
          text: 'Processor load rose straight after the change and returned to normal without help. No traffic was affected.',
          evidenceIds: ['M1', 'L1', 'L3'],
        },
      ],
      uncertainty: 'It is not clear why recalculation took 45 minutes. It normally takes seconds.',
    }),
    actions: [
      action(
        'A1', 'Schedule automated changes outside busy hours',
        'The same change at peak time could slow down routing for everyone.',
        ['Set a change window of 01:00 to 04:00', 'Apply it to all core routers'],
        'Low', '15 min',
      ),
    ],
  },
];
