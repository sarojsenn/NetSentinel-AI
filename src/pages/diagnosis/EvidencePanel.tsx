import { LineChart } from '../../components/charts/LineChart';
import type { Anomaly, Evidence, MetricEvidence } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { clock } from './format';

export const evidenceDomId = (evidenceId: string) => `evidence-${evidenceId}`;

const levelLabels = { error: 'Error', warning: 'Warning', info: 'Info' } as const;

function MetricChart({ metric, anomaly }: { metric: MetricEvidence; anomaly: Anomaly }) {
  const x = metric.points.map(({ time }) => Date.parse(time));
  const HOUR = 3_600_000;
  const every = (x[x.length - 1] - x[0]) / HOUR > 6 ? 2 * HOUR : HOUR;
  const ticks = [];
  for (let t = Math.ceil(x[0] / every) * every; t <= x[x.length - 1]; t += every) ticks.push(t);
  return (
    <LineChart
      title={metric.label}
      xLabel="Time"
      x={x}
      xTicks={ticks}
      series={[{ label: 'Measured', color: 'var(--ink)', values: metric.points.map(({ value }) => value) }]}
      band={{
        label: 'Usual range',
        low: metric.points.map(({ expectedLow }) => expectedLow),
        high: metric.points.map(({ expectedHigh }) => expectedHigh),
      }}
      marked={{
        from: Date.parse(anomaly.startedAt),
        to: anomaly.endedAt ? Date.parse(anomaly.endedAt) : x[x.length - 1],
        label: 'Anomaly',
      }}
      formatX={clock}
      formatY={(value) => value.toLocaleString('en-US', { maximumFractionDigits: 1 })}
      height={200}
    />
  );
}

export function EvidencePanel({ evidence, anomaly }: { evidence: Evidence; anomaly: Anomaly }) {
  return (
    <>
      <div className={styles.metrics}>
        {evidence.metrics.map((metric) => (
          <article key={metric.id} id={evidenceDomId(metric.id)} tabIndex={-1} className={styles.metric}>
            <h3>{metric.label} ({metric.unit})</h3>
            <p>{metric.finding}</p>
            <MetricChart metric={metric} anomaly={anomaly} />
          </article>
        ))}
      </div>
      {evidence.logs.length > 0 && (
        <div className={styles.logs}>
          <h3>Log entries</h3>
          <ul>
            {evidence.logs.map((log) => (
              <li key={log.id} id={evidenceDomId(log.id)} tabIndex={-1}>
                <time dateTime={log.time}>{clock(log.time)}</time>
                <span>{log.source}</span>
                <span className={log.level === 'error' ? styles.error : styles.muted}>{levelLabels[log.level]}</span>
                <span>{log.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
