import type { MetricComparison } from '../../types/simulator';
import styles from './charts.module.css';

const show = (value: number, unit: string) => {
  const digits = unit === 'Mbps' || Math.abs(value) >= 100 ? 0 : 1;
  const number = value.toLocaleString('en-US', { maximumFractionDigits: digits });
  return unit === '%' ? `${number}%` : `${number} ${unit}`;
};

function verdict({ before, after, lowerIsBetter }: MetricComparison) {
  const change = before === 0 ? (after === 0 ? 0 : Infinity) : (after - before) / Math.abs(before);
  if (Math.abs(change) < 0.005) return { text: 'No change', note: '' };
  if (after === 0) return { text: 'Down to zero', note: lowerIsBetter ? 'better' : 'worse' };
  const better = change < 0 === lowerIsBetter;
  const text = Number.isFinite(change)
    ? `${Math.max(1, Math.round(Math.abs(change) * 100))}% ${change < 0 ? 'lower' : 'higher'}`
    : 'Went up from zero';
  return { text, note: better ? 'better' : 'worse' };
}

/** One small before-and-after bar chart per metric, each on its own scale. */
export function MetricCompare({ metrics }: { metrics: MetricComparison[] }) {
  return (
    <div className={styles.metrics}>
      {metrics.map((metric) => {
        const top = Math.max(metric.before, metric.after) || 1;
        const { text, note } = verdict(metric);
        return (
          <div key={metric.id} className={styles.metric}>
            <h3>{metric.label}</h3>
            <p className={styles.verdict}>{text} {note && <small>{note}</small>}</p>
            {(['before', 'after'] as const).map((side) => (
              <div key={side} className={styles.pair}>
                <span>{side === 'before' ? 'Before' : 'After'}</span>
                <i style={{ width: `${(100 * metric[side]) / top}%`, background: `var(--series-${side})` }} />
                <b>{show(metric[side], metric.unit)}</b>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
