import type { Evidence } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { evidenceDomId } from './EvidencePanel';
import { clock } from './format';

function goTo(evidenceId: string) {
  const element = document.getElementById(evidenceDomId(evidenceId));
  if (!element) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  element.focus({ preventScroll: true });
  element.classList.remove(styles.found);
  void element.offsetWidth; // restarts the highlight when the same item is opened twice
  element.classList.add(styles.found);
}

/** Buttons that take the reader to the evidence behind a claim. */
export function EvidenceChips({ ids, evidence }: { ids: string[]; evidence?: Evidence }) {
  if (!evidence) return null;
  const items = ids.flatMap((id) => {
    const metric = evidence.metrics.find((m) => m.id === id);
    if (metric) return [{ id, label: metric.label }];
    const log = evidence.logs.find((l) => l.id === id);
    return log ? [{ id, label: `${log.source} log, ${clock(log.time)}` }] : [];
  });
  return (
    <div className={styles.chips} role="group" aria-label="Supporting evidence">
      {items.map(({ id, label }) => (
        <button key={id} type="button" className={styles.chip} onClick={() => goTo(id)}>{label}</button>
      ))}
    </div>
  );
}
