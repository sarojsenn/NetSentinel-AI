import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useWidth } from '../../hooks/useWidth';
import type { NetworkNode, NetworkTopology, NodeRole } from '../../types/network';
import styles from './NetworkMap.module.css';

export interface MapRoute {
  label: string;
  color: string;
  nodes: string[];
  /** The route being looked at now. Others are drawn faintly for comparison. */
  active: boolean;
}

export type MapPositions = Record<string, { x: number; y: number }>;

interface Props {
  topology: NetworkTopology;
  /** Load divided by capacity, by link id. Links over 100% are marked. */
  loads?: Record<string, number>;
  routes?: MapRoute[];
  failedLinks?: ReadonlySet<string>;
  /** Nodes and links to mark as having a problem. */
  affected?: ReadonlySet<string>;
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Positions the person has dragged nodes to. */
  positions?: MapPositions;
  onMove?: (id: string, position: { x: number; y: number }) => void;
  height?: number;
}

const roleNames: Record<NodeRole, string> = {
  edge: 'edge switch',
  aggregation: 'aggregation router',
  core: 'core router',
  gateway: 'internet gateway',
  datacenter: 'data center',
};

function NodeShape({ role }: { role: NodeRole }) {
  const props = { className: styles.shape };
  switch (role) {
    case 'core': return <circle r={16} {...props} />;
    case 'aggregation': return <circle r={11} {...props} />;
    case 'gateway': return <path d="M0-16L16 0 0 16-16 0z" {...props} />;
    case 'datacenter': return <path d="M-14-14h28v28h-28zM-14-4.7h28M-14 4.7h28" {...props} />;
    case 'edge': return <rect x={-10} y={-10} width={20} height={20} rx={3} {...props} />;
  }
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const PAD_X = 40;
const PAD_Y = 34;
const ROUTE_GAP = 4;

/** Network map shared by both pages. Turns from sideways to top-down on narrow screens. */
export function NetworkMap({
  topology, loads, routes = [], failedLinks, affected, selectedId, onSelect, positions, onMove, height = 460,
}: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean }>(undefined);
  const [dragging, setDragging] = useState<string>();

  const upright = width < 560;
  const innerW = Math.max(1, width - PAD_X * 2);
  const innerH = height - PAD_Y * 2;
  const place = (node: NetworkNode) => {
    const { x, y } = positions?.[node.id] ?? node;
    return { x: PAD_X + (upright ? y : x) * innerW, y: PAD_Y - 6 + (upright ? x : y) * innerH };
  };
  const at = new Map(topology.nodes.map((node) => [node.id, place(node)]));
  const linkBetween = (a: string, b: string) =>
    topology.links.find((l) => (l.source === a && l.target === b) || (l.source === b && l.target === a));
  const onRoute = new Set(routes.flatMap(({ nodes }) => nodes));
  const routeLinks = new Set(
    routes.flatMap(({ nodes }) => nodes.slice(1).map((id, i) => linkBetween(nodes[i], id)?.id)),
  );

  const controlProps = (id: string, label: string) =>
    onSelect
      ? {
          role: 'button',
          tabIndex: 0,
          'aria-label': label,
          'aria-pressed': selectedId === id,
          onKeyDown: (event: KeyboardEvent) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            onSelect(id);
          },
        }
      : {};

  const startDrag = (id: string) => (event: PointerEvent<SVGGElement>) => {
    if (event.button !== 0) return;
    drag.current = { id, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent) => {
    const state = drag.current;
    if (!state || !onMove || !svg.current) return;
    if (!state.moved && Math.hypot(event.clientX - state.x, event.clientY - state.y) < 5) return;
    state.moved = true;
    setDragging(state.id);
    const box = svg.current.getBoundingClientRect();
    const across = clamp((event.clientX - box.left - PAD_X) / innerW);
    const down = clamp((event.clientY - box.top - PAD_Y + 6) / innerH);
    onMove(state.id, upright ? { x: down, y: across } : { x: across, y: down });
  };
  const endDrag = (event: PointerEvent) => {
    const state = drag.current;
    drag.current = undefined;
    setDragging(undefined);
    if (state && !state.moved && event.type === 'pointerup') onSelect?.(state.id);
  };

  return (
    <div ref={ref} className={styles.map} style={{ height }}>
      {width > 0 && (
        <svg ref={svg} height={height} viewBox={`0 0 ${width} ${height}`}
          role={onSelect ? 'group' : 'img'} aria-label="Network map">
          {topology.links.map((link) => {
            const a = at.get(link.source)!;
            const b = at.get(link.target)!;
            const down = failedLinks?.has(link.id);
            const load = loads?.[link.id];
            const over = affected?.has(link.id) || (!down && load !== undefined && load > 1);
            const line = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
            const state = down ? 'out of service' : load === undefined ? '' : `${Math.round(load * 100)}% full`;
            return (
              <g key={link.id} className={onSelect && styles.control}
                onClick={onSelect && (() => onSelect(link.id))}
                {...controlProps(link.id, `Link from ${link.source} to ${link.target}, ${state}`)}>
                <line {...line} className={`${styles.link} ${down ? styles.linkDown : over ? styles.linkOver : ''}`}
                  strokeWidth={down ? 2 : routes.length ? 1.5 : load === undefined ? (over ? 5 : 2) : 1.5 + Math.min(load, 1.1) * 7}
                  opacity={routes.length && !routeLinks.has(link.id) ? 0.45 : 1} />
                <line {...line} className={styles.hit} />
              </g>
            );
          })}

          {routes.map((route, r) => (
            <g key={route.label}>
              {route.nodes.slice(1).map((id, i) => {
                const from = at.get(route.nodes[i]);
                const to = at.get(id);
                const link = linkBetween(route.nodes[i], id);
                if (!from || !to || !link) return null;
                // Offset against the link's own direction, so routes stay side by side.
                const a = at.get(link.source)!;
                const b = at.get(link.target)!;
                const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                const shift = routes.length > 1 ? (r - (routes.length - 1) / 2) * 2 * ROUTE_GAP : 0;
                const ox = (-(b.y - a.y) / length) * shift;
                const oy = ((b.x - a.x) / length) * shift;
                const line = { x1: from.x + ox, y1: from.y + oy, x2: to.x + ox, y2: to.y + oy };
                return (
                  <g key={id}>
                    <line {...line} className={styles.route} stroke={route.color}
                      strokeWidth={route.active ? 7 : 4} />
                    {route.active && <line {...line} className={styles.moving} strokeWidth={2.5} />}
                  </g>
                );
              })}
            </g>
          ))}

          {topology.links.map((link) => {
            const a = at.get(link.source)!;
            const b = at.get(link.target)!;
            const x = (a.x + b.x) / 2;
            const y = (a.y + b.y) / 2;
            if (failedLinks?.has(link.id)) {
              return <path key={link.id} d={`M${x - 6} ${y - 6}l12 12m0-12l-12 12`} stroke="var(--critical)"
                strokeWidth={3} strokeLinecap="round" pointerEvents="none" />;
            }
            const load = loads?.[link.id];
            // Only the busiest links carry a number. Any other is a tap away.
            if (load === undefined || (load < 0.5 && selectedId !== link.id)) return null;
            return (
              <text key={link.id} x={x} y={y - (Math.abs(a.x - b.x) > Math.abs(a.y - b.y) ? 11 : -5)} textAnchor="middle"
                className={`${styles.value} ${load > 1 ? styles.over : ''}`}>{Math.round(load * 100)}%</text>
            );
          })}

          {topology.nodes.map((node) => {
            const { x, y } = at.get(node.id)!;
            const classes = [
              onSelect && styles.control, onSelect && styles.node,
              affected?.has(node.id) && styles.affected,
              routes.length > 0 && !onRoute.has(node.id) && styles.dim,
            ].filter(Boolean).join(' ');
            return (
              <g key={node.id} className={classes} transform={`translate(${x} ${y})`}
                style={{ cursor: dragging === node.id ? 'grabbing' : undefined }}
                onPointerDown={onSelect && startDrag(node.id)} onPointerMove={onSelect && moveDrag}
                onPointerUp={onSelect && endDrag} onPointerCancel={onSelect && endDrag}
                {...controlProps(node.id, `${node.label}, ${roleNames[node.role]}`)}>
                <circle r={22} fill="transparent" />
                <circle r={22} className={styles.halo} />
                <NodeShape role={node.role} />
                <text y={32} textAnchor="middle">{node.label}</text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

export { roleNames };
