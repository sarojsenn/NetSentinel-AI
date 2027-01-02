import { Button, RangeField, SelectField } from '../../components/ui';
import type { Scenario, SimulationConfig } from '../../types/simulator';
import styles from './simulator.module.css';

interface Props {
  scenarios: Scenario[];
  config: SimulationConfig;
  training: boolean;
  stale: boolean;
  onChange: (changes: Partial<SimulationConfig>) => void;
  onTrain: () => void;
}

export function TrainingSettings({ scenarios, config, training, stale, onChange, onTrain }: Props) {
  return (
    <form className={styles.settings} onSubmit={(event) => { event.preventDefault(); onTrain(); }}>
      <SelectField
        label="Scenario"
        value={config.scenarioId}
        hint={scenarios.find(({ id }) => id === config.scenarioId)?.description}
        options={scenarios.map(({ id, label }) => ({ value: id, label }))}
        onChange={(scenarioId) => onChange({ scenarioId })}
      />
      <details>
        <summary>Training settings</summary>
        <div className={styles.advanced}>
          <RangeField label="Episodes" value={config.episodes} min={50} max={1000} step={50}
            onChange={(episodes) => onChange({ episodes })} />
          <RangeField label="Learning rate" value={config.learningRate} min={0.05} max={1} step={0.05}
            onChange={(learningRate) => onChange({ learningRate })} />
          <RangeField label="Exploration at start" hint="How often the agent tries a random route. It fades out as training goes on."
            value={config.exploration} min={0} max={1} step={0.05} onChange={(exploration) => onChange({ exploration })} />
          <RangeField label="Random seed" hint="The same seed and settings always give the same result."
            value={config.seed} min={1} max={50} step={1} onChange={(seed) => onChange({ seed })} />
        </div>
      </details>
      <Button type="submit" variant="primary" disabled={training}>{training ? 'Training' : 'Train agent'}</Button>
      <p className={styles.stale} role="status">
        {training ? `Running ${config.episodes} episodes` : stale ? 'Settings changed. Train the agent to update the results.' : ''}
      </p>
    </form>
  );
}
