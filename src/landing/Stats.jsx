import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, parallax } from './smooth.js';

const stats = [
  [4, 'Core intelligence layers', 'Machine learning, deep learning, agentic AI and reinforcement learning.'],
  [8, 'Platform modules', 'Overview, live monitoring, analytics, security, incidents, AI diagnosis, RL simulator and settings.'],
  [1, 'Unified monitoring platform', 'One console for monitoring, detection, investigation and optimisation.'],
];

export default function Stats({ reduced }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      parallax(root.current);
      gsap.from('.st-in', { opacity: 0, y: 40, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: root.current, start: 'top 70%', toggleActions: 'play none none reverse' } });
      gsap.utils.toArray('.st-num', root.current).forEach((el) => {
        const target = +el.dataset.to, o = { v: 0 }, show = () => { el.textContent = String(Math.round(o.v)).padStart(2, '0'); };
        let tw;
        const run = () => { tw && tw.kill(); o.v = 0; show(); tw = gsap.to(o, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: show }); };
        const reset = () => { tw && tw.kill(); o.v = 0; show(); };
        ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'bottom 5%', onEnter: run, onEnterBack: run, onLeave: reset, onLeaveBack: reset });
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="lp-stats" data-sec>
      <img className="lp-stats-bg" data-par="60" src="/img/sphere.webp" width="1456" height="826" alt="" loading="lazy" />
      <div className="lp-wrap">
        <h2 className="lp-h2 st-in">The platform, by design.</h2>
        <div className="lp-stat-grid">
          {stats.map(([n, label, text]) => (
            <div key={label} className="lp-stat st-in">
              <div className="st-num" data-to={n}>{String(n).padStart(2, '0')}</div>
              <i className="lp-rule" />
              <h3>{label}</h3><p>{text}</p>
            </div>
          ))}
        </div>
        <p className="lp-illus st-in">These figures describe the project’s architecture. They are not measured performance or deployment statistics.</p>
      </div>
    </section>
  );
}
