import { useLayoutEffect, useRef } from 'react';
import NetworkCanvas from './NetworkCanvas.jsx';
import { gsap, ScrollTrigger, parallax, seg } from './smooth.js';

const metrics = [['Latency', '32 ms'], ['Throughput', '124 Mbps'], ['Packet loss', '0.4%'], ['Jitter', '5.2 ms']];
const facts = [['Latency', 'Round-trip delay per interface'], ['Jitter', 'Variation in packet delay'], ['Throughput', 'Data actually moving across a link'], ['Packet loss', 'Share of packets that never arrive'], ['Bandwidth utilisation', 'How full each link is']];

// Layout 1: copy left, visual right. Reveal: headline lines rise out of a mask, then copy fades up, then metric labels pop in.
export default function Monitoring({ reduced }) {
  const root = useRef(null), prog = useRef(0);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      parallax(root.current);
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 65%', toggleActions: 'play none none reverse' } })
        .from('.m-line', { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.12 })
        .from('.m-copy', { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, '-=0.6')
        .from('.lp-metric', { scale: 0.85, y: 20, opacity: 0, duration: 0.7, ease: 'back.out(1.5)', stagger: 0.1 }, '-=0.5');
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { prog.current = seg(s.progress, 0.2, 0.62); } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="monitoring" ref={root} className="lp-feature" data-sec>
      <img className="lp-bgimg" data-par="80" src="/img/split.webp" width="784" height="796" alt="" loading="lazy" />
      <div className="lp-wrap lp-grid2">
        <div className="lp-copy">
          <p className="lp-kicker m-copy">01 · Intelligent network monitoring</p>
          <h2 className="lp-h2"><span className="lp-mask"><span className="m-line">Every connection</span></span><span className="lp-mask"><span className="m-line">tells a story.</span></span></h2>
          <p className="lp-body m-copy">NetSentinel AI collects performance metrics from every monitored interface and ties each reading to the device and link it came from, so a slow path can be traced to a specific hop.</p>
          <ul className="lp-facts m-copy">
            {facts.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
          </ul>
        </div>
        <div className="lp-visual">
          <NetworkCanvas variant="topology" progressRef={prog} poster="/img/split.webp" reduced={reduced} />
          <div className="lp-metrics" data-par="-70">
            {metrics.map(([k, v]) => <div key={k} className="lp-metric"><span>{k}</span><b>{v}</b></div>)}
          </div>
          <p className="lp-illus">Illustrative values, not live measurements.</p>
        </div>
      </div>
    </section>
  );
}
