import { describe, expect, it } from 'vitest';
import type { SimulationConfig } from '../types/simulator';
import { sampleScenarios, sampleTopology } from './network';
import { choosePaths, findPaths, scaleFlows, scoreRoutes, simulate, trainAgent } from './routingEngine';
import type { Path } from './routingEngine';

const config: SimulationConfig = {
  scenarioId: 'busy',
  episodes: 400,
  learningRate: 0.2,
  exploration: 0.9,
  seed: 7,
  failedLinks: [],
};

const run = (scenarioId: string, changes: Partial<SimulationConfig> = {}) => {
  const scenario = sampleScenarios.find(({ id }) => id === scenarioId)!;
  return simulate({
    topology: sampleTopology,
    demandScale: scenario.demandScale,
    failedLinks: scenario.failedLinks,
    config: { ...config, scenarioId, ...changes },
  });
};

describe('routing engine', () => {
  it('gives the same result for the same seed', () => {
    expect(run('busy')).toEqual(run('busy'));
  });

  it.each(sampleScenarios.map(({ id }) => id))('agent is no worse than static routing: %s', (id) => {
    const [latency, loss] = run(id).performance.comparisons;
    expect(latency.after).toBeLessThanOrEqual(latency.before + 1e-9);
    expect(loss.after).toBeLessThanOrEqual(loss.before + 1e-9);
  });

  it('lands within 10% of the best mix of its path options at evening peak, for ten seeds', () => {
    const flows = scaleFlows(sampleTopology.flows, 1);
    const choices = flows.map((f) => choosePaths(findPaths(sampleTopology, f, new Set())));
    let best = -Infinity;
    const search = (picked: Path[]) => {
      if (picked.length === flows.length) {
        best = Math.max(best, scoreRoutes(flows, picked).reward);
        return;
      }
      for (const path of choices[picked.length]) search([...picked, path]);
    };
    search([]);
    const gaps = Array.from({ length: 10 }, (_, seed) => {
      const { assignment } = trainAgent(flows, choices, { ...config, seed: seed + 1 });
      return scoreRoutes(flows, assignment).reward / best - 1;
    });
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(-1e-9);
    expect(Math.max(...gaps)).toBeLessThan(0.1);
  }, 60_000);

  it('never routes over a link that is out of service', () => {
    const { result } = run('busy', { failedLinks: ['core-1_core-2'] });
    const load = result.linkLoads.find(({ linkId }) => linkId === 'core-1_core-2')!;
    expect([load.before, load.after]).toEqual([0, 0]);
  });

  it('reports flows with no route instead of failing', () => {
    const { result, performance } = run('busy', { failedLinks: ['edge-1_agg-1', 'edge-1_agg-2'] });
    const video = result.routes.find(({ flowId }) => flowId === 'video')!;
    expect(video).toMatchObject({ before: [], after: [], latencyAfterMs: null });
    expect(performance.comparisons[1].after).toBeGreaterThan(0);
  });
});
