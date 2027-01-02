import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, SelectField, SeverityLabel } from '../../components/ui';
import type { Anomaly } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { clock, statusLabels } from './format';

const severities = [
  { value: 'all', label: 'Any severity' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];
const statuses = [
  { value: 'all', label: 'Any status' },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export function AnomalyList({ anomalies, selectedId }: { anomalies: Anomaly[]; selectedId?: string }) {
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');
  const shown = anomalies.filter(
    (anomaly) =>
      (severity === 'all' || anomaly.severity === severity) && (status === 'all' || anomaly.status === status),
  );

  return (
    <section className={styles.list} aria-label="Detected anomalies">
      <div className={styles.filters}>
        <SelectField label="Severity" value={severity} options={severities} onChange={setSeverity} />
        <SelectField label="Status" value={status} options={statuses} onChange={setStatus} />
      </div>
      {shown.length === 0 ? (
        <div className={styles.empty}>
          <p>No anomalies match these filters.</p>
          <Button variant="quiet" onClick={() => { setSeverity('all'); setStatus('all'); }}>Clear filters</Button>
        </div>
      ) : (
        <ul>
          {shown.map((anomaly) => (
            <li key={anomaly.id}>
              <Link to={`/diagnosis/${anomaly.id}`} className={styles.item} aria-current={anomaly.id === selectedId}>
                <span className={styles.meta}>
                  <SeverityLabel severity={anomaly.severity} />
                  <span>{statusLabels[anomaly.status]}</span>
                </span>
                <strong>{anomaly.title}</strong>
                <span className={styles.meta}>
                  <span>Started {clock(anomaly.startedAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
