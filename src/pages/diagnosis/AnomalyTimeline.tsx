import { useNavigate } from 'react-router-dom';
import type { Anomaly, Severity } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { clock, duration } from './format';

const HOUR = 3_600_000;
const order: Severity[] = ['critical', 'high', 'medium', 'low'];

/** Rows by severity, adding another row whenever two anomalies of one severity overlap. */
function toLanes(anomalies: Anomaly[], now: number): Anomaly[][] {
  return order.flatMap((severity) => {
    const lanes: Anomaly[][] = [];
    const sorted = anomalies
      .filter((anomaly) => anomaly.severity === severity)
      .sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
    for (const anomaly of sorted) {
      const free = lanes.find((lane) => {
        const { endedAt } = lane[lane.length - 1];
        return (endedAt ? Date.parse(endedAt) : now) <= Date.parse(anomaly.startedAt);
      });
      if (free) free.push(anomaly);
      else lanes.push([anomaly]);
    }
    return lanes;
  });
}

/** Every sixth hour on the clock, skipping any that would crowd the "Now" label. */
function toTicks(start: number, end: number): number[] {
  const first = new Date(start);
  first.setHours(Math.ceil((first.getHours() + 0.01) / 6) * 6, 0, 0, 0);
  const ticks = [];
  for (let t = first.getTime(); t < end - 2.5 * HOUR; t += 6 * HOUR) ticks.push(t);
  return ticks;
}

/** The last 24 hours of anomalies. */
export function AnomalyTimeline({ anomalies, selectedId }: { anomalies: Anomaly[]; selectedId?: string }) {
  const navigate = useNavigate();
  const end = Date.now();
  const start = end - 24 * HOUR;
  const at = (time: number) => (100 * (Math.min(end, Math.max(start, time)) - start)) / (end - start);
  const visible = anomalies.filter(({ endedAt }) => !endedAt || Date.parse(endedAt) > start);

  return (
    <section className={styles.timeline} aria-labelledby="timeline-title">
      <h2 id="timeline-title">Last 24 hours</h2>
      <div className={styles.lanes}>
        {toTicks(start, end).map((tick) => (
          <div key={tick} className={styles.gridline} style={{ left: `${at(tick)}%` }}>
            <span>{clock(tick)}</span>
          </div>
        ))}
        <div className={`${styles.gridline} ${styles.now}`}><span>Now</span></div>
        {toLanes(visible, end).map((lane) => (
          <div key={lane[0].id} className={styles.lane}>
            {lane.map((anomaly) => {
              const left = at(Date.parse(anomaly.startedAt));
              const right = at(anomaly.endedAt ? Date.parse(anomaly.endedAt) : end);
              const label = `${anomaly.title}, ${anomaly.severity}, from ${clock(anomaly.startedAt)}, ${duration(anomaly.startedAt, anomaly.endedAt)}`;
              return (
                <button
                  key={anomaly.id}
                  type="button"
                  className={styles.event}
                  title={label}
                  aria-label={label}
                  aria-current={anomaly.id === selectedId}
                  style={{ left: `${left}%`, width: `${right - left}%`, background: `var(--${anomaly.severity})` }}
                  onClick={() => navigate(`/diagnosis/${anomaly.id}`)}
                />
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
