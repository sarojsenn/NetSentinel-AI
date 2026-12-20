import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildGraph } from './graphs.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
// Pick the two neighbouring keyframes for progress t.
const kf = (a, t) => { if (a.length === 1) return [a[0], a[0], 0]; const x = clamp01(t) * (a.length - 1), i = Math.min(Math.floor(x), a.length - 2); return [a[i], a[i + 1], x - i]; };

export default function NetworkEngine({ variant, progressRef, lite, reduced, interactive, onReady }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    const g = buildGraph(variant, lite);
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'high-performance' }); } catch { return undefined; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.75));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene(), root = new THREE.Group();
    scene.add(root, new THREE.AmbientLight(0xffffff, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(5, 8, 6); scene.add(sun);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    // Nodes, one InstancedMesh per device kind
    const geos = { router: new THREE.OctahedronGeometry(0.55), switch: new THREE.BoxGeometry(0.95, 0.28, 0.65), server: new THREE.BoxGeometry(0.55, 0.9, 0.55), device: new THREE.IcosahedronGeometry(0.3, 0), dot: new THREE.SphereGeometry(0.2, 8, 6) };
    const nodeMat = new THREE.MeshLambertMaterial();
    const groups = {};
    g.nodes.forEach((n, i) => { (groups[n.k] ||= []).push(i); });
    const meshes = Object.entries(groups).map(([k, ids]) => { const m = new THREE.InstancedMesh(geos[k], nodeMat, ids.length); m.setColorAt(0, new THREE.Color()); root.add(m); return { k, ids, m }; });

    const NP = new Float32Array(g.nodes.length * 3), NR = new Float32Array(g.nodes.length), NC = new Float32Array(g.nodes.length * 3);
    const lineGeo = new THREE.BufferGeometry(), lp = new Float32Array(g.edges.length * 6), lc = new Float32Array(g.edges.length * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lineGeo.setAttribute('color', new THREE.BufferAttribute(lc, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 });
    root.add(new THREE.LineSegments(lineGeo, lineMat));

    const TR = 3, ptGeo = new THREE.BufferGeometry(), pp = new Float32Array(g.packets.length * TR * 3), pc = new Float32Array(g.packets.length * TR * 3);
    ptGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3)); ptGeo.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const cx = cv.getContext('2d'), grad = cx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#fff'); grad.addColorStop(0.4, 'rgba(255,255,255,.7)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = grad; cx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(cv);
    const ptMat = new THREE.PointsMaterial({ size: lite ? 0.3 : 0.36, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    root.add(new THREE.Points(ptGeo, ptMat));

    const c1 = new THREE.Color(), c2 = new THREE.Color(), col = new THREE.Color(), dummy = new THREE.Object3D();
    const camPos = g.cam.map((c) => c.pos), camLook = g.cam.map((c) => c.look);
    const lerpV = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    const colAt = (a, t) => { const [x, y, f] = kf(a, t); return col.copy(c1.set(x)).lerp(c2.set(y), f); };
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    let time = 2, ts = reduced ? g.tStatic : 0, raf = 0, visible = true, last = performance.now(), readyCalled = false;

    const update = (t, dt) => {
      g.nodes.forEach((n, i) => {
        const [a, b, f] = kf(n.p, t), e = smooth(f);
        NP[i * 3] = a[0] + (b[0] - a[0]) * e; NP[i * 3 + 1] = a[1] + (b[1] - a[1]) * e; NP[i * 3 + 2] = a[2] + (b[2] - a[2]) * e;
        NR[i] = smooth((t - n.r) / 0.1 + 0.5);
        colAt(n.c, t).multiplyScalar(0.14 + 0.86 * NR[i]);
        NC[i * 3] = col.r; NC[i * 3 + 1] = col.g; NC[i * 3 + 2] = col.b;
      });
      meshes.forEach(({ k, ids, m: mesh }) => {
        ids.forEach((id, j) => {
          const n = g.nodes[id];
          dummy.position.set(NP[id * 3], NP[id * 3 + 1], NP[id * 3 + 2]);
          dummy.scale.setScalar(n.s * 0.8 * (0.55 + 0.45 * NR[id]));
          dummy.rotation.y = k === 'router' ? time * 0.4 : 0;
          dummy.updateMatrix(); mesh.setMatrixAt(j, dummy.matrix);
          mesh.setColorAt(j, col.setRGB(NC[id * 3], NC[id * 3 + 1], NC[id * 3 + 2]));
        });
        mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      });
      g.edges.forEach((e, i) => {
        const rv = smooth((t - e.r) / 0.1 + 0.5);
        colAt(e.c, t).multiplyScalar(0.15 + 0.85 * rv);
        for (let s = 0; s < 2; s++) {
          const id = s ? e.b : e.a, o = i * 6 + s * 3;
          lp[o] = NP[id * 3]; lp[o + 1] = NP[id * 3 + 1]; lp[o + 2] = NP[id * 3 + 2];
          lc[o] = col.r; lc[o + 1] = col.g; lc[o + 2] = col.b;
        }
      });
      g.packets.forEach((p, pi) => {
        const vis = smooth((t - p.r) / 0.06 + 0.5), L = [0];
        for (let k = 1; k < p.path.length; k++) { const a = p.path[k - 1] * 3, b = p.path[k] * 3; L[k] = L[k - 1] + Math.hypot(NP[b] - NP[a], NP[b + 1] - NP[a + 1], NP[b + 2] - NP[a + 2]); }
        const total = L[L.length - 1] || 1, base = (p.ph0 + time * p.sp) % 1;
        c1.set(p.c);
        for (let tr = 0; tr < TR; tr++) {
          let ph = base - tr * 0.035; if (ph < 0) ph += 1;
          const d = ph * total; let s = 1; while (s < L.length - 1 && L[s] < d) s++;
          const f = (d - L[s - 1]) / (L[s] - L[s - 1] || 1), a = p.path[s - 1] * 3, b = p.path[s] * 3, o = (pi * TR + tr) * 3, k = vis * (1 - tr * 0.3);
          pp[o] = NP[a] + (NP[b] - NP[a]) * f; pp[o + 1] = NP[a + 1] + (NP[b + 1] - NP[a + 1]) * f; pp[o + 2] = NP[a + 2] + (NP[b + 2] - NP[a + 2]) * f;
          pc[o] = c1.r * k; pc[o + 1] = c1.g * k; pc[o + 2] = c1.b * k;
        }
      });
      lineGeo.attributes.position.needsUpdate = lineGeo.attributes.color.needsUpdate = true;
      ptGeo.attributes.position.needsUpdate = ptGeo.attributes.color.needsUpdate = true;

      // Camera: keyframed with progress, plus gentle pointer drift
      const [pa, pb, f] = kf(camPos, t), [la, lb] = kf(camLook, t), e = smooth(f);
      let pos = lerpV(pa, pb, e); const look = lerpV(la, lb, e);
      const k = Math.max(1, 1.2 / camera.aspect) * 1.3; // pull the camera back so scenes sit fully in frame
      pos = pos.map((v, i) => look[i] + (v - look[i]) * k);
      m.x += (m.tx - m.x) * (1 - Math.exp(-dt * 3)); m.y += (m.ty - m.y) * (1 - Math.exp(-dt * 3));
      camera.position.set(pos[0] + m.x * 1.2, pos[1] - m.y * 0.8, pos[2]); camera.lookAt(look[0], look[1], look[2]);
      root.rotation.y = (g.spin ? time * g.spin : 0) + (interactive ? m.x * 0.3 : 0);
      root.rotation.x = interactive ? m.y * 0.15 : 0;
    };

    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    const draw = () => { update(ts, 0.016); renderer.render(scene, camera); if (!readyCalled) { readyCalled = true; onReady && onReady(); } };
    const frame = (now) => {
      raf = 0; if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
      const target = progressRef ? progressRef.current : g.t0 ?? 1;
      ts += (target - ts) * (1 - Math.exp(-dt * 4.5));
      update(ts, dt); renderer.render(scene, camera);
      if (!readyCalled) { readyCalled = true; onReady && onReady(); }
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => { resize(); if (reduced) draw(); });
    ro.observe(el); resize();
    let io, onMove;
    if (reduced) { draw(); } else {
      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
      io.observe(el);
      if (interactive) { onMove = (e) => { const r = el.getBoundingClientRect(); m.tx = Math.max(-1.2, Math.min(1.2, ((e.clientX - r.left) / r.width - 0.5) * 2)); m.ty = Math.max(-1.2, Math.min(1.2, ((e.clientY - r.top) / r.height - 0.5) * 2)); }; window.addEventListener('pointermove', onMove, { passive: true }); }
    }

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); onMove && window.removeEventListener('pointermove', onMove);
      Object.values(geos).forEach((x) => x.dispose()); nodeMat.dispose(); meshes.forEach(({ m: mesh }) => mesh.dispose());
      lineGeo.dispose(); lineMat.dispose(); ptGeo.dispose(); ptMat.dispose(); tex.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [variant, lite, reduced, interactive, progressRef, onReady]);

  return <div ref={host} className="lp-engine" />;
}
