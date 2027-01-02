import styles from './charts.module.css';

export interface LinkLoadRow {
  id: string;
  label: string;
  before: number;
  after: number;
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Load on each link before and after, with the gap between them drawn as a line. */
export function LinkLoadChart({ rows }: { rows: LinkLoadRow[] }) {
  const top = Math.max(1, ...rows.flatMap(({ before, after }) => [before, after])) * 1.02;
  const at = (value: number) => `${(100 * value) / top}%`;
  return (
    <figure>
      <ul className={styles.legend}>
        <li><span className={styles.dot} style={{ background: 'var(--series-before)' }} />Before</li>
        <li><span className={styles.dot} style={{ background: 'var(--series-after)' }} />After, with its value</li>
        <li><span className={`${styles.key} ${styles.keyDash}`} />Link capacity, 100%</li>
      </ul>
      <div className={styles.dumbbells} role="list">
        {rows.map(({ id, label, before, after }) => (
          <div
            key={id}
            role="listitem"
            className={styles.dumbbell}
            title={`${label}: ${percent(before)} before, ${percent(after)} after`}
            aria-label={`${label}: ${percent(before)} before, ${percent(after)} after`}
          >
            <span>{label}</span>
            <div className={styles.track}>
              <span className={styles.limit} style={{ left: at(1) }} />
              <span className={styles.span} style={{ left: at(Math.min(before, after)), width: at(Math.abs(after - before)) }} />
              <span className={styles.point} style={{ left: at(before), background: 'var(--series-before)' }} />
              <span className={styles.point} style={{ left: at(after), background: 'var(--series-after)' }} />
              <output>{percent(after)}</output>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.axis} aria-hidden="true">
        {[0, 0.5, 1].map((tick) => <span key={tick} style={{ left: at(tick) }}>{percent(tick)}</span>)}
      </div>
    </figure>
  );
}
