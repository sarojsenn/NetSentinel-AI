import { Link } from 'react-router-dom';
import { Async, Button, buttonClass, ErrorMessage } from '../../components/ui';
import { useActions } from '../../hooks/useDiagnosis';
import styles from './diagnosis.module.css';

export function RecommendedActions({ anomalyId }: { anomalyId: string }) {
  const actions = useActions(anomalyId);
  return (
    <Async state={actions} label="Loading recommended actions">
      {(items) => (
        <>
          {actions.saveError && <ErrorMessage message={`Your choice was not saved. ${actions.saveError}`} />}
          <ul>
            {items.map((action) => {
              const busy = actions.saving === action.id;
              const set = (status: typeof action.status) => () => actions.setStatus(action.id, status);
              return (
                <li key={action.id} className={`${styles.action} ${action.status === 'dismissed' ? styles.dismissed : ''}`}>
                  <h3>{action.title}</h3>
                  <p>{action.why}</p>
                  <dl className={styles.facts}>
                    <div><dt>Risk</dt><dd>{action.risk}</dd></div>
                    <div><dt>Time needed</dt><dd>{action.duration}</dd></div>
                  </dl>
                  <details>
                    <summary>Show the steps</summary>
                    <ol>{action.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  </details>
                  {action.status === 'suggested' ? (
                    <div className={styles.buttons}>
                      {action.simulatorScenario && (
                        <Link className={buttonClass('primary')} to={`/simulator?scenario=${encodeURIComponent(action.simulatorScenario)}`}>
                          Test in RL simulator
                        </Link>
                      )}
                      <Button variant={action.simulatorScenario ? 'secondary' : 'primary'} disabled={busy} onClick={set('approved')}>
                        Approve
                      </Button>
                      <Button variant="quiet" disabled={busy} onClick={set('dismissed')}>Dismiss</Button>
                    </div>
                  ) : (
                    <div className={styles.done} role="status">
                      <b>{action.status === 'approved' ? 'Approved.' : 'Dismissed.'}</b>
                      {action.status === 'approved' && 'The network has not been changed yet.'}
                      <Button variant="quiet" disabled={busy} onClick={set('suggested')}>Undo</Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Async>
  );
}
