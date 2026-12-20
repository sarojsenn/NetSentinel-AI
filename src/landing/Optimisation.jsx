import { useLayoutEffect, useRef } from 'react';
import NetworkCanvas from './NetworkCanvas.jsx';
import { gsap, ScrollTrigger, parallax, seg } from './smooth.js';

const rows = [['Latency', '18 ms', '31 ms', '27 ms'], ['Packet loss', '0.1%', '0.6%', '0.9%'], ['Throughput', '940 Mbps', '610 Mbps', '720 Mbps'], ['RL reward', '+0.82', '+0.21', '−0.05']];

// Layout 3: full-bleed canvas behind overlaid copy and a comparison panel. Reveal: blur and scale in, scrubbed with the scroll.
export default function Optimisation({ reduced }) {
  const root = useRef(null), prog = useRef(0);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      parallax(root.current);
      gsap.from('.o-in', { opacity: 0, scale: 0.94, filter: 'blur(12px)', y: 30, ease: 'power2.out', stagger: 0.12,
        scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'top 20%', scrub: 0.6 } });
      const ep = root.current.querySelector('.o-ep'), bar = root.current.querySelector('.o-bar');
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (s) => {
        const t = seg(s.progress, 0.1, 0.78); prog.current = t;
        ep.textContent = Math.round(t * 500); bar.style.transform = `scaleX(${0.12 + t * 0.88})`;
      } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="optimisation" ref={root} className="lp-feature lp-opt" data-sec>
      <img className="lp-bgimg lp-bgimg-opt" data-par="90" src="/img/iso.webp" width="780" height="798" alt="" loading="lazy" />
      <NetworkCanvas variant="routing" progressRef={prog} poster="/img/iso.webp" reduced={reduced} className="lp-canvas-full" />
      <div className="lp-wrap lp-opt-grid">
        <div className="lp-copy">
          <p className="lp-kicker o-in">03 · Reinforcement learning and optimisation</p>
          <h2 className="lp-h2 o-in">Find a smarter path.</h2>
          <p className="lp-body o-in">Q-Learning scores network states and routing actions. Over repeated simulation episodes it learns which route earns the best reward, balancing delay, loss and throughput.</p>
          <p className="lp-sim o-in"><b>Simulation only.</b> This optimisation runs in a simulated network environment. NetSentinel AI does not autonomously change real networks.</p>
        </div>
        <div className="lp-panel o-in" data-par="-60" role="table" aria-label="Illustrative route comparison">
          <div className="lp-panel-head"><span>Route comparison</span><span>Episode <b className="o-ep">0</b> / 500</span></div>
          <div className="lp-bar"><i className="o-bar" /></div>
          <table>
            <thead><tr><th /><th className="sel">Selected</th><th className="altA">Alt. A</th><th className="altB">Alt. B</th></tr></thead>
            <tbody>{rows.map(([k, ...v]) => <tr key={k}><th scope="row">{k}</th>{v.map((x, i) => <td key={i} className={i === 0 ? 'sel' : ''}>{x}</td>)}</tr>)}</tbody>
          </table>
          <p className="lp-illus">Illustrative values from a simulated environment.</p>
        </div>
      </div>
    </section>
  );
}
