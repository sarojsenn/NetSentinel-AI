import type { NetworkTopology } from '../types/network';
import type {
  PerformanceMetrics,
  Scenario,
  SimulationConfig,
  SimulationResult,
} from '../types/simulator';
import { mockSimulatorApi } from '../mocks/simulatorApi.mock';
import { request, USE_MOCKS } from './client';

export interface SimulatorApi {
  getTopology(signal?: AbortSignal): Promise<NetworkTopology>;
  listScenarios(signal?: AbortSignal): Promise<Scenario[]>;
  /** Resolves once training has finished. */
  runSimulation(config: SimulationConfig, signal?: AbortSignal): Promise<SimulationResult>;
  getPerformance(runId: string, signal?: AbortSignal): Promise<PerformanceMetrics>;
}

// TODO(backend): confirm these paths and payloads with the API team. If training is
// long-running on the server, start it here, poll for its status, and resolve when done:
// nothing outside this file needs to change.
const liveSimulatorApi: SimulatorApi = {
  getTopology: (signal) => request('/network/topology', { signal }),
  listScenarios: (signal) => request('/simulator/scenarios', { signal }),
  runSimulation: (config, signal) =>
    request('/simulator/runs', { method: 'POST', body: config, signal }),
  getPerformance: (runId, signal) =>
    request(`/simulator/runs/${encodeURIComponent(runId)}/performance`, { signal }),
};

export const simulatorApi: SimulatorApi = USE_MOCKS ? mockSimulatorApi : liveSimulatorApi;
