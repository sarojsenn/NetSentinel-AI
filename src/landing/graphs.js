// Illustrative network graphs for the 3D scenes. Nothing here is real telemetry.
// node: {k kind, p [positions per keyframe], c [colours per keyframe], s size, r reveal threshold}
const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const C = { mint: 0x6ff2b6, green: 0x3fb68b, deep: 0x2c7f66, grey: 0x7f8c88, dim: 0x1d2423, amber: 0xd9a04a, amberD: 0x8a6a35, greyD: 0x4a5451, ice: 0xcffff0 };
const arr = (v) => (Array.isArray(v) ? v : [v]);

function mk() {
  const nodes = [], edges = [], packets = [];
  const node = (k, p, c, s = 1, r = 0, role = '') => nodes.push({ k, p: [p], c: arr(c), s, r, role }) - 1;
  const link = (a, b, c = C.deep, r) => edges.push({ a, b, c: arr(c), r: r ?? Math.max(nodes[a].r, nodes[b].r) });
  const pkt = (path, c = C.ice, sp = 0.15, ph0 = 0, r) => packets.push({ path, c, sp, ph0, r: r ?? Math.max(...path.map((i) => nodes[i].r)) });
  return { nodes, edges, packets, node, link, pkt };
}
const dedupe = (a) => a.filter((v, i) => v !== a[i - 1]);

function topo(lite, seed = 7) {
  const R = rng(seed), g = mk(), { node, link, pkt } = g;
  const cores = [0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return node('router', [Math.cos(a) * 1.8, 0.5, Math.sin(a) * 1.8], C.mint, 1.4, 0.02 * i, 'core'); });
  link(cores[0], cores[1], C.green); link(cores[1], cores[2], C.green); link(cores[2], cores[0], C.green);
  const ns = lite ? 5 : 7, sw = [];
  for (let i = 0; i < ns; i++) {
    const a = (i / ns) * Math.PI * 2 + 0.3;
    sw.push(node('switch', [Math.cos(a) * 4.6, (R() - 0.5) * 0.8, Math.sin(a) * 4.6], C.green, 1.2, 0.18 + i * 0.05, 'sw'));
    link(sw[i], cores[i % 3]); link(sw[i], cores[(i + 1) % 3]);
  }
  for (let i = 0; i < ns; i += 2) link(sw[i], sw[(i + 1) % ns]);
  const nl = lite ? 12 : 22, leaves = [];
  for (let i = 0; i < nl; i++) {
    const s = i % ns, a = (s / ns) * Math.PI * 2 + 0.3 + (R() - 0.5) * 0.9, rad = 6.6 + R() * 1.6, k = i % 3 === 0 ? 'server' : 'device';
    const id = node(k, [Math.cos(a) * rad, (R() - 0.5) * 1.6, Math.sin(a) * rad], k === 'server' ? C.grey : C.deep, 1, 0.42 + (i / nl) * 0.4, 'leaf');
    link(id, sw[s]); leaves.push({ id, s });
  }
  for (let k = 0; k < (lite ? 6 : 11); k++) {
    const A = leaves[(k * 3) % nl], B = leaves[(k * 5 + 4) % nl];
    pkt(dedupe([A.id, sw[A.s], cores[A.s % 3], cores[B.s % 3], sw[B.s], B.id]), C.ice, 0.1 + R() * 0.08, R());
  }
  return { g, cores, sw, leaves };
}

function topology(lite) {
  const { g } = topo(lite);
  return { ...g, cam: [{ pos: [10, 6, 13], look: [0, 0, 0] }, { pos: [-8, 5, 14], look: [0, 0, 0] }], spin: 0.03, tStatic: 0.95 };
}

function pipeline(lite) {
  const R = rng(21), g = mk(), { node, link, pkt } = g;
  const sizes = lite ? [5, 4, 3, 3, 2] : [6, 5, 3, 3, 2];
  const kinds = ['dot', 'device', 'router', 'switch', 'server'];
  const cols = [C.grey, C.green, C.mint, C.ice, C.mint];
  const ids = sizes.map((n, st) => Array.from({ length: n }, (_, j) => {
    const anomaly = (st === 0 && (j === 1 || j === 4)) || (st === 2 && j === 0);
    return node(kinds[st], [(st - 2) * 4, (j - (n - 1) / 2) * 1.7, (R() - 0.5) * 2.4], anomaly ? [cols[st], C.amber] : cols[st], st === 0 ? 1.4 : 1.1, st * 0.18);
  }));
  for (let st = 0; st < 4; st++) ids[st].forEach((a, j) => { link(a, ids[st + 1][j % ids[st + 1].length]); link(a, ids[st + 1][(j + 1) % ids[st + 1].length], C.deep); });
  for (let k = 0; k < (lite ? 8 : 14); k++) {
    const path = ids.map((col, st) => (k % 3 === 0 && st === 0 ? col[1] : col[Math.floor(R() * col.length)]));
    pkt(path, k % 3 === 0 ? C.amber : C.ice, k % 3 === 0 ? 0.08 : 0.12 + R() * 0.06, R());
  }
  return { ...g, cam: [{ pos: [-2, 4, 19], look: [1, 0, 0] }, { pos: [2, 2.5, 18], look: [1, 0, 0] }], tStatic: 1 };
}

function routing(lite) {
  const R = rng(33), g = mk(), { node, link, pkt } = g;
  const src = node('server', [-9, 0, 0], C.mint, 1.6), dst = node('server', [9, 0, 0], C.mint, 1.6);
  const path = (pts, kinds, c0, c1) => pts.map((p, i) => node(kinds[i], p, [c0, c0, c1], 1.2));
  const sel = path([[-5, 0, 0.5], [-1, 0.2, 0.8], [3, 0, 0.4]], ['router', 'switch', 'router'], C.greyD, C.mint);
  const altA = path([[-5, 3.2, -1], [0, 4, -1.5], [5, 3, -1]], ['router', 'switch', 'router'], C.amber, C.amberD);
  const altB = path([[-4.5, -3, 1], [0, -3.8, 1.8], [4.5, -3.2, 1]], ['router', 'switch', 'router'], C.grey, C.greyD);
  const chain = (ids, c0, c1) => { const full = [src, ...ids, dst]; for (let i = 0; i < full.length - 1; i++) link(full[i], full[i + 1], [c0, c0, c1]); return full; };
  const pS = chain(sel, C.greyD, C.mint), pA = chain(altA, C.amber, C.amberD), pB = chain(altB, C.grey, C.greyD);
  [[sel[0], altA[0]], [sel[2], altA[2]], [sel[1], altB[1]], [sel[0], altB[0]]].forEach(([a, b]) => link(a, b, C.dim));
  for (let i = 0; i < (lite ? 14 : 30); i++) node('dot', [(R() - 0.5) * 24, (R() - 0.5) * 10, -4 - R() * 5], C.greyD, 1.2);
  [0, 0.33, 0.66].forEach((o) => pkt(pS, C.ice, 0.2, o, 0)); [0, 0.5].forEach((o) => { pkt(pA, C.amber, 0.09, o, 0); pkt(pB, C.grey, 0.07, o + 0.2, 0); });
  return { ...g, cam: [{ pos: [0, 10, 17], look: [0, 0, 0] }, { pos: [-6, 3, 9], look: [-3, 0, 0] }, { pos: [7, 2.5, 8], look: [5, 0, 0] }], tStatic: 1 };
}

function transform(lite) {
  const { g, cores, sw, leaves } = topo(lite, 11), R = rng(5);
  g.nodes.forEach((n) => { const b = n.c[0]; n.p = [[(R() - 0.5) * 16, (R() - 0.5) * 8, (R() - 0.5) * 10], n.p[0], n.p[0], n.p[0]]; n.c = [C.grey, b, b, b]; n.r = 0; });
  const anom = [leaves[2].id, sw[1], leaves[7].id];
  anom.forEach((i) => { const b = g.nodes[i].c[1]; g.nodes[i].c = [C.grey, b, C.amber, b]; });
  const A = leaves[0], B = leaves[Math.floor(leaves.length / 2)];
  const route = dedupe([A.id, sw[A.s], cores[A.s % 3], cores[B.s % 3], sw[B.s], B.id]);
  route.forEach((i) => { g.nodes[i].c[3] = C.mint; });
  g.edges.forEach((e) => {
    const onR = route.includes(e.a) && route.includes(e.b) && Math.abs(route.indexOf(e.a) - route.indexOf(e.b)) === 1;
    e.c = [C.dim, C.deep, anom.includes(e.a) || anom.includes(e.b) ? C.amberD : C.deep, onR ? C.mint : C.deep]; e.r = 0;
  });
  g.packets.forEach((p) => { p.r = 0.3; });
  return { ...g, cam: [{ pos: [0, 4, 20], look: [0, 0, 0] }, { pos: [9, 7, 13], look: [0, 0, 0] }, { pos: [-9, 5, 13], look: [0, 0, 0] }, { pos: [0, 12, 11], look: [0, 0, 0] }], spin: 0.02, tStatic: 1 };
}

function core(lite) {
  const R = rng(3), g = mk(), { node, link, pkt } = g, n = lite ? 70 : 150, P = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963, rad = 5.2 + (R() - 0.5) * 0.4;
    P.push([Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad]);
    node(i % 17 === 0 ? 'router' : 'dot', P[i], i % 23 === 0 ? C.amber : i % 3 ? C.green : C.mint, i % 17 === 0 ? 1.2 : 1);
  }
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    P.map((q, j) => [j, Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3)
      .forEach(([j]) => { const key = i < j ? `${i}-${j}` : `${j}-${i}`; if (!seen.has(key)) { seen.add(key); link(i, j, C.deep); } });
  }
  const inner = Array.from({ length: 12 }, () => node('dot', [(R() - 0.5) * 4, (R() - 0.5) * 4, (R() - 0.5) * 4], C.mint, 1.3));
  inner.forEach((a, i) => { link(a, inner[(i + 1) % inner.length], C.green); link(a, Math.floor(R() * n), C.deep); link(a, Math.floor(R() * n), C.deep); });
  for (let k = 0; k < (lite ? 8 : 16); k++) { const e = g.edges[Math.floor(R() * g.edges.length)]; pkt([e.a, e.b], C.ice, 0.25 + R() * 0.3, R(), 0); }
  return { ...g, cam: [{ pos: [0, 0, 15], look: [0, 0, 0] }], spin: 0.07, tStatic: 1, t0: 1 };
}

const builders = { topology, pipeline, routing, transform, core };
export const buildGraph = (variant, lite) => builders[variant](lite);
