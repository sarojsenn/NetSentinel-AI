import { useLayoutEffect, useRef } from 'react';
import NetworkCanvas from './NetworkCanvas.jsx';
import { gsap, ScrollTrigger } from './smooth.js';

const stages = [
  ['Unmanaged', 'Scattered devices, no shared view', 'Devices exist, but nothing connects their readings. Problems are found by users, not by the network.'],
  ['Monitored', 'Every link measured', 'Interfaces report in. Topology and metrics are tied together, and the network gets a baseline.'],
  ['Understood', 'Anomalies explained', 'Detection models flag what is unusual and the investigation agent gathers the evidence behind it.'],
  ['Optimised', 'Better routes, tested first', 'The simulator proposes a stronger path. An engineer reviews it before anything changes.'],
];

// Pinned for four viewports: one scene morphs through four stages as you scroll.
export default function Transform({ reduced }) {
  const root = useRef(null), prog = useRef(0);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      const caps = gsap.utils.toArray('.x-stage', root.current), ticks = gsap.utils.toArray('.x-tick', root.current);
      let cur = -1;
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: '+=300%', pin: true, scrub: true, anticipatePin: 1, onUpdate: (s) => {
        prog.current = s.progress;
        const i = Math.min(3, Math.floor(s.progress * 4));
        if (i !== cur) { cur = i; caps.forEach((c, k) => c.classList.toggle('on', k === i)); ticks.forEach((c, k) => c.classList.toggle('on', k <= i)); }
      } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="transform" ref={root} className={`lp-xform ${reduced ? 'is-static' : ''}`} data-sec>
      <NetworkCanvas variant="transform" progressRef={reduced ? undefined : prog} reduced={reduced} interactive className="lp-canvas-full" />
      <div className="lp-wrap lp-xform-in">
        <p className="lp-kicker">The network, transformed</p>
        <div className="lp-xstages">
          {stages.map(([k, t, d], i) => (
            <article key={k} className={`x-stage ${i === 0 || reduced ? 'on' : ''}`}>
              <span className="lp-num">{i + 1}</span><h2 className="lp-h2">{k}</h2><h3>{t}</h3><p>{d}</p>
            </article>
          ))}
        </div>
        <ol className="lp-rail" aria-hidden="true">{stages.map(([k], i) => <li key={k} className={`x-tick ${i === 0 || reduced ? 'on' : ''}`}><i />{k}</li>)}</ol>
        <p className="lp-illus">Illustrative network. Positions and colours are not real telemetry.</p>
      </div>
    </section>
  );
}
