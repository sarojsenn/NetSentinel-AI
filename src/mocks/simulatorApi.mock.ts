import type { SimulatorApi } from '../api/simulatorApi';
import type { PerformanceMetrics } from '../types/simulator';
import { sampleScenarios, sampleTopology } from './network';
import { respond } from './respond';
import { simulate } from './routingEngine';

const finishedRuns = new Map<string, PerformanceMetrics>();

export const mockSimulatorApi: SimulatorApi = {
  getTopology: (signal) => respond(() => sampleTopology, 150, signal),
  listScenarios: (signal) =>
    respond(
      () => sampleScenarios.map(({ id, label, description, failedLinks }) => ({ id, label, description, failedLinks })),
      150,
      signal,
    ),
  runSimulation: (config, signal) =>
    respond(
      () => {
        const scenario = sampleScenarios.find(({ id }) => id === config.scenarioId);
        if (!scenario) throw new Error(`There is no scenario called "${config.scenarioId}".`);
        const { result, performance } = simulate({
          topology: sampleTopology,
          demandScale: scenario.demandScale,
          failedLinks: scenario.failedLinks,
          config,
        });
        finishedRuns.set(result.runId, performance);
        return result;
      },
      700,
      signal,
    ),
  getPerformance: (runId, signal) =>
    respond(
      () => {
        const performance = finishedRuns.get(runId);
        if (!performance) throw new Error('That simulation run was not found.');
        return performance;
      },
      100,
      signal,
    ),
};
