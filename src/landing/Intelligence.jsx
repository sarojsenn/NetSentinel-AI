import { useLayoutEffect, useRef } from 'react';
import NetworkCanvas from './NetworkCanvas.jsx';
import { gsap, ScrollTrigger, parallax, seg } from './smooth.js';

const flow = ['Network data', 'Feature extraction', 'ML detection', 'AI investigation', 'Recommendations'];
const caps = [
  ['Performance anomaly detection', 'Isolation Forest', 'Isolates unusual latency and throughput behaviour without needing labelled examples.'],
  ['Security classification', 'Random Forest, XGBoost and FFNN', 'Three classifiers, including a feed-forward neural network, categorise suspicious traffic patterns.'],
  ['Evidence-based investigation', 'Agentic AI', 'An agent gathers evidence from detections and metrics, then proposes a possible root cause for an engineer to verify.'],
];

// Layout 2 (mirrored): visual left, copy right. Reveal: headline slides in from the right, capability cards wipe open with a clip-path.
export default function Intelligence({ reduced }) {
  const root = useRef(null), prog = useRef(0);
  useLayoutEffect(() => {
    if (reduced) { root.current.querySelectorAll('.i-chip').forEach((c) => c.classList.add('on')); return undefined; }
    const ctx = gsap.context(() => {
      parallax(root.current);
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 65%', toggleActions: 'play none none reverse' } })
        .from('.i-head', { x: 90, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.1 })
        .from('.i-cap', { clipPath: 'inset(0 100% 0 0)', opacity: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.15 }, '-=0.5')
        .from('.i-chip', { y: 14, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 }, '-=0.6');
      const chips = gsap.utils.toArray('.i-chip', root.current);
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (s) => {
        const t = seg(s.progress, 0.18, 0.62); prog.current = t;
        chips.forEach((c, i) => c.classList.toggle('on', t >= i / 5 + 0.02));
      } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="intelligence" ref={root} className="lp-feature lp-feature-alt" data-sec>
      <img className="lp-bgimg lp-bgimg-left" data-par="80" src="/img/sphere.webp" width="1456" height="826" alt="" loading="lazy" />
      <div className="lp-wrap lp-grid2 lp-grid2-rev">
        <div className="lp-visual">
          <NetworkCanvas variant="pipeline" progressRef={prog} poster="/img/sphere.webp" interactive reduced={reduced} />
          <ol className="lp-flow" data-par="-50" aria-label="Analysis workflow">
            {flow.map((f) => <li key={f} className="i-chip">{f}</li>)}
          </ol>
        </div>
        <div className="lp-copy">
          <p className="lp-kicker i-head">02 · Machine learning and agentic AI</p>
          <h2 className="lp-h2 i-head">From detection to understanding.</h2>
          <p className="lp-body i-head">Network data is turned into features, scored by detection models and handed to an investigation agent. Anomalies are marked in amber; every recommendation keeps its evidence attached.</p>
          <div className="lp-caps3">
            {caps.map(([t, m, d]) => <article key={t} className="i-cap"><small>{m}</small><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </div>
      </div>
    </section>
  );
}
