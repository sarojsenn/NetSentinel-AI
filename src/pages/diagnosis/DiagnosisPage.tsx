import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Async } from '../../components/ui';
import { useAnomalies } from '../../hooks/useDiagnosis';
import { AnomalyDetail } from './AnomalyDetail';
import { AnomalyList } from './AnomalyList';
import { AnomalyTimeline } from './AnomalyTimeline';
import styles from './diagnosis.module.css';

export function DiagnosisPage() {
  const { anomalyId } = useParams();
  const anomalies = useAnomalies();

  // On small screens opening an anomaly replaces the list, so start at the top.
  useEffect(() => {
    if (window.matchMedia('(max-width: 860px)').matches) window.scrollTo(0, 0);
  }, [anomalyId]);

  return (
    <div className={styles.page} data-open={Boolean(anomalyId)}>
      <Async state={anomalies} label="Loading anomalies">
        {(items) => {
          const unresolved = items.filter(({ status }) => status !== 'resolved').length;
          // Wide screens always show a detail view, starting with the first anomaly.
          const selected = anomalyId ? items.find(({ id }) => id === anomalyId) : items[0];
          return (
            <>
              <header className={styles.top}>
                <h1>{unresolved === 0 ? 'No unresolved anomalies' : `${unresolved} unresolved ${unresolved === 1 ? 'anomaly' : 'anomalies'}`}</h1>
                <p>Pick one to see the evidence, the likely cause and what to do about it.</p>
              </header>
              <AnomalyTimeline anomalies={items} selectedId={selected?.id} />
              <div className={styles.columns} data-open={Boolean(anomalyId)}>
                <AnomalyList anomalies={items} selectedId={selected?.id} />
                {selected ? (
                  <AnomalyDetail key={selected.id} anomaly={selected} />
                ) : (
                  <div className={styles.empty}>
                    {anomalyId ? `There is no anomaly called ${anomalyId}. Pick one from the list.` : 'New anomalies will appear here as they are detected.'}
                  </div>
                )}
              </div>
            </>
          );
        }}
      </Async>
    </div>
  );
}
