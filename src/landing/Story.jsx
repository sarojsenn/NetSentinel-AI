import { useLayoutEffect, useRef } from 'react';
import { gsap } from './smooth.js';
import Logo from './Logo.jsx';

const lines = ['Networks are becoming more complex.', 'Performance problems are not always visible.', 'Anomalies need more than simple alerts.', 'Data needs intelligence. Intelligence needs evidence.', 'That is why we built NetSentinel AI.'];
const Words = ({ text }) => text.split(' ').map((w, i) => <span className="lp-w" key={i}><span>{w}</span>&nbsp;</span>);

// Pinned. Each line staggers in word by word, holds, then exits as the next arrives.
export default function Story({ reduced }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      const L = gsap.utils.toArray('.s-line', root.current), end = L.length;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: root.current, start: 'top top', end: '+=450%', pin: true, scrub: 0.8, anticipatePin: 1 } });
      tl.fromTo('.s-bg', { yPercent: -6, scale: 1.05 }, { yPercent: 8, scale: 1.2, ease: 'none', duration: end + 1 }, 0);
      L.forEach((el, i) => {
        const w = el.querySelectorAll('.lp-w > span');
        tl.fromTo(w, { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06 }, i);
        if (i < end - 1) tl.to(w, { yPercent: -80, opacity: 0, duration: 0.45, ease: 'power2.in', stagger: 0.03 }, i + 0.72);
        else tl.to(el, { opacity: 0, y: -40, duration: 0.5, ease: 'power2.in' }, i + 0.8);
      });
      tl.fromTo('.s-end', { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8 }, end + 0.1);
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="story" ref={root} className={`lp-story ${reduced ? 'is-static' : ''}`} data-sec>
      <img className="s-bg" src="/img/sphere.webp" width="1456" height="826" alt="" loading="lazy" />
      <div className="lp-story-shade" />
      <div className="lp-wrap lp-story-in">
        <p className="lp-kicker">Built to understand the network</p>
        <div className="lp-story-lines">
          {lines.map((t) => <p key={t} className="s-line"><Words text={t} /></p>)}
          <div className="s-end"><Logo size={56} /><p className="lp-h2">Monitor. Detect. Understand. Optimise.</p></div>
        </div>
      </div>
    </section>
  );
}
