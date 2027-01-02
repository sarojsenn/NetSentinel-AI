import type { FinishedRun } from '../../hooks/useSimulator';

const ms = (value: number) => `${value < 10 ? value.toFixed(1) : Math.round(value)} ms`;

/** States the outcome of a run in one sentence, including when the agent did not help. */
export function headline({ performance }: FinishedRun): string {
  const latency = performance.comparisons.find(({ id }) => id === 'latency');
  if (!latency) return 'Simulation finished';
  const change = (latency.after - latency.before) / latency.before;
  if (change < -0.02) return `The agent cut average latency from ${ms(latency.before)} to ${ms(latency.after)}`;
  if (change > 0.02) return `The agent made average latency worse, from ${ms(latency.before)} to ${ms(latency.after)}`;
  return 'The agent found nothing better than the current routes';
}

/** Trailing average, to show the trend behind noisy episode rewards. */
export function movingAverage(values: number[], window: number): number[] {
  let sum = 0;
  return values.map((value, i) => {
    sum += value;
    if (i >= window) sum -= values[i - window];
    return sum / Math.min(i + 1, window);
  });
}

export const formatMs = ms;
