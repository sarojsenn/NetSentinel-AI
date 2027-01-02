import { roleNames } from '../../components/topology/NetworkMap';
import { Button } from '../../components/ui';
import type { NetworkTopology } from '../../types/network';
import type { SimulationResult } from '../../types/simulator';
import styles from './simulator.module.css';

interface Props {
  topology: NetworkTopology;
  result?: SimulationResult;
  selectedId?: string;
  failedLinks: string[];
  /** Links the scenario itself takes down. These cannot be put back. */
  scenarioFailures: string[];
  onToggleLink: (linkId: string) => void;
}

const percent = (value: number) => `${Math.round(value * 100)}%`;

/** Details of whichever node or link is selected on the map. */
export function Inspector({ topology, result, selectedId, failedLinks, scenarioFailures, onToggleLink }: Props) {
  const link = topology.links.find(({ id }) => id === selectedId);
  const node = topology.nodes.find(({ id }) => id === selectedId);

  if (link) {
    const load = result?.linkLoads.find(({ linkId }) => linkId === link.id);
    const down = failedLinks.includes(link.id);
    return (
      <section className={styles.inspector} aria-live="polite">
        <h2>{link.source} to {link.target}</h2>
        <dl>
          <div><dt>Capacity</dt><dd>{link.capacityMbps.toLocaleString('en-US')} Mbps</dd></div>
          <div><dt>Distance delay</dt><dd>{link.latencyMs} ms</dd></div>
          <div><dt>Routing cost</dt><dd>{link.cost}</dd></div>
          {load && <div><dt>Load before</dt><dd>{percent(load.before)}</dd></div>}
          {load && <div><dt>Load after</dt><dd>{percent(load.after)}</dd></div>}
        </dl>
        {scenarioFailures.includes(link.id) ? (
          <p className={styles.muted}>Out of service in this scenario.</p>
        ) : (
          <Button onClick={() => onToggleLink(link.id)}>{down ? 'Put back in service' : 'Take out of service'}</Button>
        )}
      </section>
    );
  }

  if (node) {
    const through = (side: 'before' | 'after') => {
      const ids = result?.routes.filter((route) => route[side].includes(node.id)).map(({ flowId }) => flowId) ?? [];
      return topology.flows.filter(({ id }) => ids.includes(id)).length;
    };
    const role = roleNames[node.role];
    return (
      <section className={styles.inspector} aria-live="polite">
        <h2>{node.label}</h2>
        <dl>
          <div><dt>Role</dt><dd>{role[0].toUpperCase() + role.slice(1)}</dd></div>
          <div><dt>Links</dt><dd>{topology.links.filter((l) => l.source === node.id || l.target === node.id).length}</dd></div>
          {result && <div><dt>Traffic flows before</dt><dd>{through('before')}</dd></div>}
          {result && <div><dt>Traffic flows after</dt><dd>{through('after')}</dd></div>}
        </dl>
      </section>
    );
  }

  return (
    <section className={styles.inspector}>
      <h2>Inspect the network</h2>
      <p className={styles.muted}>Select a node or link to see its details. Take a link out of service to see how the agent copes.</p>
    </section>
  );
}
