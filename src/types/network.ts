export type NodeRole = 'edge' | 'aggregation' | 'core' | 'gateway' | 'datacenter';

export interface NetworkNode {
  id: string;
  label: string;
  role: NodeRole;
  /** Layout position, 0 to 1 on each axis, left to right along the traffic path. */
  x: number;
  y: number;
}

export interface NetworkLink {
  id: string;
  source: string;
  target: string;
  capacityMbps: number;
  latencyMs: number;
  /** Static routing cost (OSPF-style). Lower is preferred. */
  cost: number;
}

export interface TrafficFlow {
  id: string;
  label: string;
  source: string;
  target: string;
  demandMbps: number;
}

export interface NetworkTopology {
  nodes: NetworkNode[];
  links: NetworkLink[];
  flows: TrafficFlow[];
}
