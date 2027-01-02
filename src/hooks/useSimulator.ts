import { useCallback, useEffect, useRef, useState } from 'react';
import { simulatorApi } from '../api/simulatorApi';
import type { PerformanceMetrics, SimulationConfig, SimulationResult } from '../types/simulator';
import { errorMessage, useAsync } from './useAsync';

export const useTopology = () => useAsync('topology', (signal) => simulatorApi.getTopology(signal));
export const useScenarios = () => useAsync('scenarios', (signal) => simulatorApi.listScenarios(signal));

export interface FinishedRun {
  /** The settings this run was started with. */
  config: SimulationConfig;
  result: SimulationResult;
  performance: PerformanceMetrics;
}

/** Runs simulations one at a time. The last finished run stays visible while a new one trains. */
export function useSimulation() {
  const [run, setRun] = useState<FinishedRun>();
  const [training, setTraining] = useState(false);
  const [error, setError] = useState<string>();
  const active = useRef<AbortController>(undefined);

  useEffect(() => () => active.current?.abort(), []);

  const train = useCallback(async (config: SimulationConfig) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setTraining(true);
    setError(undefined);
    try {
      const result = await simulatorApi.runSimulation(config, controller.signal);
      const performance = await simulatorApi.getPerformance(result.runId, controller.signal);
      if (!controller.signal.aborted) setRun({ config, result, performance });
    } catch (caught) {
      if (!controller.signal.aborted) setError(errorMessage(caught));
    } finally {
      if (!controller.signal.aborted) setTraining(false);
    }
  }, []);

  return { run, training, error, train };
}
