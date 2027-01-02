import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NetworkMap } from '../../components/topology/NetworkMap';
import type { MapPositions, MapRoute } from '../../components/topology/NetworkMap';
import { Async, Button, ErrorMessage, Loading, Segmented, SelectField } from '../../components/ui';
import { useScenarios, useSimulation, useTopology } from '../../hooks/useSimulator';
import type { SimulationConfig } from '../../types/simulator';
import { Inspector } from './Inspector';
import { SimulationResults } from './SimulationResults';
import styles from './simulator.module.css';
import { headline } from './summary';
import { TrainingSettings } from './TrainingSettings';

const defaults: SimulationConfig = {
  scenarioId: 'busy',
  episodes: 400,
  learningRate: 0.2,
  exploration: 0.9,
  seed: 7,
  failedLinks: [],
};
const ALL = 'all';

export function SimulatorPage() {
  const [params] = useSearchParams();
  const topology = useTopology();
  const scenarios = useScenarios();
  const { run, training, error, train } = useSimulation();

  const [config, setConfig] = useState<SimulationConfig>(defaults);
  const [view, setView] = useState<'before' | 'after'>('before');
  const [flowId, setFlowId] = useState(ALL);
  const [selectedId, setSelectedId] = useState<string>();
  const [positions, setPositions] = useState<MapPositions>({});
  const mapTop = useRef<HTMLDivElement>(null);

  // Train once as soon as the scenarios are known, using the one in the link if there is one.
  const requested = params.get('scenario');
  useEffect(() => {
    if (!scenarios.data?.length) return;
    const known = (id: string | null) => scenarios.data!.some((scenario) => scenario.id === id);
    const scenarioId = known(requested) ? requested! : known(defaults.scenarioId) ? defaults.scenarioId : scenarios.data[0].id;
    const first = { ...defaults, scenarioId };
    setConfig(first);
    void train(first);
  }, [scenarios.data, requested, train]);

  const stale = Boolean(run) && JSON.stringify(run?.config) !== JSON.stringify(config);
  const toggleLink = (id: string) =>
    setConfig((current) => ({
      ...current,
      failedLinks: current.failedLinks.includes(id)
        ? current.failedLinks.filter((other) => other !== id)
        : [...current.failedLinks, id],
    }));

  const showRoute = (id: string) => {
    setFlowId(id);
    setView('after');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    mapTop.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  };

  const route = run?.result.routes.find((item) => item.flowId === flowId);
  const mapRoutes: MapRoute[] = route
    ? [
        { label: 'Before', color: 'var(--series-before)', nodes: route.before, active: view === 'before' },
        { label: 'After', color: 'var(--series-after)', nodes: route.after, active: view === 'after' },
      ]
    : [];
  const scenarioFailures = scenarios.data?.find(({ id }) => id === config.scenarioId)?.failedLinks ?? [];
  const failed = Boolean(error ?? topology.error ?? scenarios.error);
  const sameRoute = route && route.before.join() === route.after.join();

  return (
    <>
      <div className={styles.stage}>
        <div className={styles.stageInner}>
          <header className={styles.head}>
            <div>
              <h1>{run ? headline(run) : failed ? 'The simulator could not start' : 'Training the agent'}</h1>
              <p>A reinforcement learning agent picks a path for each traffic flow and learns from the delay and packet loss that follow.</p>
            </div>
          </header>
          {error && <ErrorMessage message={error} onRetry={() => void train(config)} />}
          <Async state={topology} label="Loading the network">
            {(network) => (
              <div className={styles.work}>
                <div ref={mapTop} style={{ scrollMarginTop: 12 }}>
                  <div className={styles.mapControls}>
                    <SelectField
                      label="Traffic shown"
                      value={flowId}
                      options={[{ value: ALL, label: 'All traffic' }, ...network.flows.map(({ id, label }) => ({ value: id, label }))]}
                      onChange={setFlowId}
                    />
                    <Segmented
                      label="Routing shown"
                      value={view}
                      options={[{ value: 'before', label: 'Before' }, { value: 'after', label: 'After' }]}
                      onChange={setView}
                    />
                    {Object.keys(positions).length > 0 && (
                      <Button variant="quiet" onClick={() => setPositions({})}>Reset layout</Button>
                    )}
                  </div>
                  <div className={styles.mapNote}>
                    {route ? (
                      <div className={styles.keys}>
                        <span><i style={{ background: 'var(--series-before)' }} />Before</span>
                        <span><i style={{ background: 'var(--series-after)' }} />After</span>
                        {sameRoute && 'This flow kept its route.'}
                      </div>
                    ) : 'Thicker links carry more traffic. Red means over capacity.'}
                  </div>
                  <NetworkMap
                    topology={network}
                    loads={run && Object.fromEntries(run.result.linkLoads.map((load) => [load.linkId, load[view]]))}
                    routes={mapRoutes}
                    failedLinks={new Set([...scenarioFailures, ...config.failedLinks])}
                    selectedId={selectedId}
                    onSelect={(id) => setSelectedId((current) => (current === id ? undefined : id))}
                    positions={positions}
                    onMove={(id, position) => setPositions((all) => ({ ...all, [id]: position }))}
                    height={500}
                  />
                </div>
                <div className={styles.side}>
                  <Async state={scenarios} label="Loading scenarios">
                    {(items) => (
                      <TrainingSettings
                        scenarios={items}
                        config={config}
                        training={training}
                        stale={stale}
                        onChange={(changes) => setConfig((current) => ({ ...current, ...changes }))}
                        onTrain={() => void train(config)}
                      />
                    )}
                  </Async>
                  <Inspector
                    topology={network}
                    result={run?.result}
                    selectedId={selectedId}
                    failedLinks={config.failedLinks}
                    scenarioFailures={scenarioFailures}
                    onToggleLink={toggleLink}
                  />
                </div>
              </div>
            )}
          </Async>
        </div>
      </div>
      {run && topology.data ? (
        <SimulationResults run={run} topology={topology.data} training={training} onShowRoute={showRoute} />
      ) : (
        !failed && <div className={styles.results}><Loading label="Training the agent" /></div>
      )}
    </>
  );
}
