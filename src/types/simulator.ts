export interface Scenario {
  id: string;
  label: string;
  description: string;
  /** Links that are down in this scenario. */
  failedLinks: string[];
}

export interface SimulationConfig {
  scenarioId: string;
  episodes: number;
  learningRate: number;
  exploration: number;
  seed: number;
  /** Links taken out of service for this run. */
  failedLinks: string[];
}

export interface RouteComparison {
  flowId: string;
  /** Node ids in order. Empty when no route exists. */
  before: string[];
  after: string[];
  latencyBeforeMs: number | null;
  latencyAfterMs: number | null;
}

export interface LinkLoad {
  linkId: string;
  /** Offered load divided by capacity. Above 1 means overloaded. */
  before: number;
  after: number;
}

export interface SimulationResult {
  runId: string;
  config: SimulationConfig;
  /** Total reward of every training episode, in order. */
  rewards: number[];
  /** Reward of the existing static routing, for reference. */
  baselineReward: number;
  routes: RouteComparison[];
  linkLoads: LinkLoad[];
}

export interface MetricComparison {
  id: string;
  label: string;
  unit: string;
  before: number;
  after: number;
  lowerIsBetter: boolean;
}

export interface LoadSweepPoint {
  /** Traffic level relative to this scenario, where 1 is unchanged. */
  load: number;
  latencyBeforeMs: number;
  latencyAfterMs: number;
}

export interface PerformanceMetrics {
  comparisons: MetricComparison[];
  loadSweep: LoadSweepPoint[];
}
