import type { Evidence, RootCause } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { EvidenceChips } from './EvidenceChips';

export function RootCauses({ causes, evidence }: { causes: RootCause[]; evidence?: Evidence }) {
  const ranked = [...causes].sort((a, b) => b.confidence - a.confidence);
  return (
    <ul>
      {ranked.map((cause, i) => {
        const percent = Math.round(cause.confidence * 100);
        const body = (
          <>
            <p>{cause.reasoning}</p>
            {cause.against && <p className={styles.against}><b>Against it:</b> {cause.against}</p>}
            <EvidenceChips ids={cause.supports} evidence={evidence} />
          </>
        );
        return (
          <li key={cause.id} className={styles.cause}>
            <div className={styles.causeHead}>
              <h3>{cause.title}</h3>
              <b>{percent}%</b>
            </div>
            <div className={styles.meter} role="img" aria-label={`${percent}% confidence`}>
              <i style={{ width: `${percent}%` }} />
            </div>
            {i === 0 ? body : <details><summary>Why this is less likely</summary>{body}</details>}
          </li>
        );
      })}
    </ul>
  );
}
