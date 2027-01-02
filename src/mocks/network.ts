import type { NetworkTopology } from '../types/network';
import type { Scenario } from '../types/simulator';

const link = (
  source: string,
  target: string,
  capacityMbps: number,
  latencyMs: number,
  cost: number,
) => ({ id: `${source}_${target}`, source, target, capacityMbps, latencyMs, cost });

export const sampleTopology: NetworkTopology = {
  nodes: [
    { id: 'edge-1', label: 'edge-1', role: 'edge', x: 0, y: 0.05 },
    { id: 'edge-2', label: 'edge-2', role: 'edge', x: 0, y: 0.35 },
    { id: 'edge-3', label: 'edge-3', role: 'edge', x: 0, y: 0.65 },
    { id: 'edge-4', label: 'edge-4', role: 'edge', x: 0, y: 0.95 },
    { id: 'agg-1', label: 'agg-1', role: 'aggregation', x: 0.26, y: 0.12 },
    { id: 'agg-2', label: 'agg-2', role: 'aggregation', x: 0.26, y: 0.5 },
    { id: 'agg-3', label: 'agg-3', role: 'aggregation', x: 0.26, y: 0.88 },
    { id: 'core-1', label: 'core-1', role: 'core', x: 0.5, y: 0.2 },
    { id: 'core-2', label: 'core-2', role: 'core', x: 0.76, y: 0.2 },
    { id: 'core-3', label: 'core-3', role: 'core', x: 0.5, y: 0.8 },
    { id: 'core-4', label: 'core-4', role: 'core', x: 0.76, y: 0.8 },
    { id: 'gw-1', label: 'gw-1', role: 'gateway', x: 1, y: 0.05 },
    { id: 'dc-1', label: 'dc-1', role: 'datacenter', x: 1, y: 0.5 },
    { id: 'gw-2', label: 'gw-2', role: 'gateway', x: 1, y: 0.95 },
  ],
  links: [
    link('edge-1', 'agg-1', 1000, 1, 1),
    link('edge-1', 'agg-2', 1000, 1.5, 2),
    link('edge-2', 'agg-1', 1000, 1.5, 2),
    link('edge-2', 'agg-2', 1000, 1, 1),
    link('edge-3', 'agg-2', 1000, 1, 1),
    link('edge-3', 'agg-3', 1000, 1.5, 2),
    link('edge-4', 'agg-2', 1000, 1.5, 2),
    link('edge-4', 'agg-3', 1000, 1, 1),
    link('agg-1', 'core-1', 1000, 2, 1),
    link('agg-1', 'core-3', 1000, 3, 3),
    link('agg-2', 'core-1', 1000, 2, 1),
    link('agg-2', 'core-3', 1000, 2, 2),
    link('agg-3', 'core-3', 1000, 2, 1),
    link('core-1', 'core-2', 1000, 4, 1),
    link('core-1', 'core-3', 1000, 2, 1),
    link('core-2', 'core-4', 1000, 2, 1),
    link('core-3', 'core-4', 1000, 6, 4),
    link('core-2', 'gw-1', 1000, 1, 1),
    link('core-2', 'dc-1', 1000, 1, 1),
    link('core-4', 'dc-1', 1000, 1, 1),
    link('core-4', 'gw-2', 1000, 1, 1),
    link('gw-1', 'dc-1', 1000, 2, 3),
    link('dc-1', 'gw-2', 1000, 2, 3),
  ],
  flows: [
    { id: 'video', label: 'Video calls', source: 'edge-1', target: 'dc-1', demandMbps: 210 },
    { id: 'files', label: 'File storage', source: 'edge-2', target: 'dc-1', demandMbps: 190 },
    { id: 'apps', label: 'Business apps', source: 'edge-3', target: 'dc-1', demandMbps: 150 },
    { id: 'web-4', label: 'Web, edge-4', source: 'edge-4', target: 'gw-1', demandMbps: 170 },
    { id: 'web-2', label: 'Web, edge-2', source: 'edge-2', target: 'gw-1', demandMbps: 130 },
    { id: 'cloud-1', label: 'Cloud sync, edge-1', source: 'edge-1', target: 'gw-2', demandMbps: 120 },
    { id: 'cloud-3', label: 'Cloud sync, edge-3', source: 'edge-3', target: 'gw-2', demandMbps: 110 },
    { id: 'backup', label: 'Off-site backup', source: 'dc-1', target: 'gw-1', demandMbps: 320 },
  ],
};

export interface SampleScenario extends Scenario {
  demandScale: number;
}

export const sampleScenarios: SampleScenario[] = [
  {
    id: 'busy',
    label: 'Evening peak',
    description: 'Traffic at its daily high, with every link in service.',
    demandScale: 1,
    failedLinks: [],
  },
  {
    id: 'normal',
    label: 'Normal day',
    description: 'Typical daytime traffic, 40% below the peak.',
    demandScale: 0.6,
    failedLinks: [],
  },
  {
    id: 'link-failure',
    label: 'Core link failure',
    description: 'The core-2 to core-4 link is down and traffic is 10% below the peak.',
    demandScale: 0.9,
    failedLinks: ['core-2_core-4'],
  },
];
