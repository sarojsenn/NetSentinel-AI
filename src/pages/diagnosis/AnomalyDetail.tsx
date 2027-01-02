import { Link } from 'react-router-dom';
import { NetworkMap } from '../../components/topology/NetworkMap';
import { Async, Section, SeverityLabel } from '../../components/ui';
import { useDiagnosis } from '../../hooks/useDiagnosis';
import { useTopology } from '../../hooks/useSimulator';
import type { Anomaly } from '../../types/diagnosis';
import styles from './diagnosis.module.css';
import { EvidencePanel } from './EvidencePanel';
import { ExplanationPanel } from './ExplanationPanel';
import { clock, duration, statusLabels } from './format';
import { RecommendedActions } from './RecommendedActions';
import { RootCauses } from './RootCauses';

export function AnomalyDetail({ anomaly }: { anomaly: Anomaly }) {
  const { evidence, rootCauses, explanation } = useDiagnosis(anomaly.id);
  const topology = useTopology();
  return (
    <article className={styles.detail}>
      <header className={styles.title}>
        <Link className={styles.back} to="/diagnosis">Back to all anomalies</Link>
        <h2>{anomaly.title}</h2>
        <dl className={styles.facts}>
          <div><dt>Severity</dt><dd><SeverityLabel severity={anomaly.severity} /></dd></div>
          <div><dt>Status</dt><dd>{statusLabels[anomaly.status]}</dd></div>
          <div><dt>Started</dt><dd>{clock(anomaly.startedAt)}</dd></div>
          <div><dt>{anomaly.endedAt ? 'Lasted' : 'Ongoing for'}</dt><dd>{duration(anomaly.startedAt, anomaly.endedAt)}</dd></div>
          <div><dt>Anomaly score</dt><dd>{anomaly.score.toFixed(2)} out of 1</dd></div>
          <div><dt>Reference</dt><dd>{anomaly.id}</dd></div>
        </dl>
      </header>

      <Section title="AI explanation">
        <div className={styles.explain}>
          <Async state={explanation} label="Loading the AI explanation">
            {(data) => <ExplanationPanel explanation={data} evidence={evidence.data} />}
          </Async>
          <div className={styles.where}>
            <h3>Where it is</h3>
            <Async state={topology} label="Loading the network map">
              {(data) => <NetworkMap topology={data} affected={new Set(anomaly.affected)} height={400} />}
            </Async>
          </div>
        </div>
      </Section>

      <Section title="Evidence">
        <Async state={evidence} label="Loading evidence">
          {(data) => <EvidencePanel evidence={data} anomaly={anomaly} />}
        </Async>
      </Section>

      <div className={styles.pairUp}>
        <Section title="Possible root causes" intro="Ranked by how well each one fits the evidence.">
          <Async state={rootCauses} label="Loading possible causes">
            {(data) => <RootCauses causes={data} evidence={evidence.data} />}
          </Async>
        </Section>
        <Section title="Recommended actions" intro="Approving an action records your decision. It does not change the network.">
          <RecommendedActions anomalyId={anomaly.id} />
        </Section>
      </div>
    </article>
  );
}
