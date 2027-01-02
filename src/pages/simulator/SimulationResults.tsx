import { LineChart } from '../../components/charts/LineChart';
import { LinkLoadChart } from '../../components/charts/LinkLoadChart';
import { MetricCompare } from '../../components/charts/MetricCompare';
import { Button, Section } from '../../components/ui';
import type { FinishedRun } from '../../hooks/useSimulator';
import type { NetworkTopology } from '../../types/network';
import styles from './simulator.module.css';
import { formatMs, movingAverage } from './summary';

interface Props {
  run: FinishedRun;
  topology: NetworkTopology;
  training: boolean;
  onShowRoute: (flowId: string) => void;
}

const AVERAGE_OVER = 20;

function Hops({ side, nodes }: { side: 'before' | 'after'; nodes: string[] }) {
  return (
    <div>
      <i style={{ background: `var(--series-${side})` }} />
      <span>{side === 'before' ? 'Before' : 'After'}</span>
      {nodes.length ? <ol>{nodes.map((id) => <li key={id}>{id}</li>)}</ol> : <span>No route available</span>}
    </div>
  );
}

export function SimulationResults({ run, topology, training, onShowRoute }: Props) {
  const { result, performance } = run;
  const episodes = result.rewards.map((_, i) => i + 1);
  const moved = result.routes.filter(({ before, after }) => before.join() !== after.join());
  const loads = result.linkLoads
    .filter(({ before, after }) => before > 0 || after > 0)
    .map(({ linkId, before, after }) => {
      const link = topology.links.find(({ id }) => id === linkId);
      return { id: linkId, label: link ? `${link.source}, ${link.target}` : linkId, before, after };
    })
    .sort((a, b) => b.before - a.before);

  return (
    <div className={styles.results} aria-busy={training}>
      <Section title="Before and after" intro="Before is today's static routing. After is the trained agent. Both carry the same traffic.">
        <MetricCompare metrics={performance.comparisons} />
      </Section>

      <div className={styles.two}>
        <Section title="Reward during training" intro="Reward is latency in ms plus 2 points per 1% of packets lost, as a negative number. Closer to zero is better.">
          <LineChart
            title="Reward during training"
            xLabel="Episode"
            x={episodes}
            series={[
              { label: 'Each episode', color: 'var(--series-after)', values: result.rewards, faint: true },
              { label: `Average of last ${AVERAGE_OVER}`, color: 'var(--series-after)', values: movingAverage(result.rewards, AVERAGE_OVER) },
            ]}
            reference={{ label: 'Static routing', value: result.baselineReward }}
            formatX={(value) => value.toLocaleString('en-US')}
            formatY={(value) => value.toLocaleString('en-US', { maximumFractionDigits: 1 }).replace('-', '\u2212')}
            tableEvery={20}
            height={270}
          />
        </Section>
        <Section title="Latency as traffic grows" intro="Both sets of routes, kept as they are while traffic is scaled up and down. 100% is this scenario.">
          <LineChart
            title="Latency as traffic grows"
            xLabel="Traffic"
            x={performance.loadSweep.map(({ load }) => load * 100)}
            xTicks={[50, 75, 100, 125, 150]}
            series={[
              { label: 'Before', color: 'var(--series-before)', values: performance.loadSweep.map((p) => p.latencyBeforeMs) },
              { label: 'After', color: 'var(--series-after)', values: performance.loadSweep.map((p) => p.latencyAfterMs) },
            ]}
            formatX={(value) => `${Math.round(value)}%`}
            formatY={(value) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} ms`}
            height={270}
          />
        </Section>
      </div>

      <div className={styles.two}>
        <Section title="Load on each link" intro="Every link that carried traffic, busiest before first.">
          <LinkLoadChart rows={loads} />
        </Section>
        <Section
          title={moved.length ? `${moved.length} of ${result.routes.length} traffic flows changed route` : 'No traffic flows changed route'}
          intro="Show one on the map to compare its old and new path."
        >
          <div className={styles.routes}>
            {moved.map((route) => {
              const flow = topology.flows.find(({ id }) => id === route.flowId);
              return (
                <article key={route.flowId} className={styles.route}>
                  <div>
                    <h3>{flow?.label ?? route.flowId}</h3>
                    <p>
                      {route.latencyBeforeMs === null || route.latencyAfterMs === null
                        ? 'No route available'
                        : `${formatMs(route.latencyBeforeMs)} before, ${formatMs(route.latencyAfterMs)} after`}
                    </p>
                  </div>
                  <Button aria-label={`Show ${flow?.label ?? route.flowId} on the map`} onClick={() => onShowRoute(route.flowId)}>Show on map</Button>
                  <div className={styles.hops}>
                    <Hops side="before" nodes={route.before} />
                    <Hops side="after" nodes={route.after} />
                  </div>
                </article>
              );
            })}
          </div>
        </Section>
      </div>
    </div>
  );
}
