import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import NetworkCanvas from './NetworkCanvas.jsx';
import { gsap, scrollToId } from './smooth.js';

export default function Cta({ signedIn, reduced, openAuth }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.c-in', { yPercent: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: root.current, start: 'top 60%', toggleActions: 'play none none reverse' } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="lp-cta" data-sec>
      <div className="lp-cta-grid" aria-hidden="true" />
      <NetworkCanvas variant="core" poster="/img/sphere.webp" interactive reduced={reduced} className="lp-canvas-full lp-core" />
      <div className="lp-wrap lp-cta-in">
        <h2 className="lp-h1 lp-cta-h"><span className="c-in">Your Network.</span><span className="c-in">Under Control.</span></h2>
        <p className="lp-lead c-in">Bring monitoring, machine learning, AI investigation and network intelligence together in one platform.</p>
        <div className="lp-actions c-in">
          <Link to={signedIn ? '/' : '/login'} onClick={(e) => { if (openAuth) { e.preventDefault(); openAuth('login'); } }} className="lp-btn lp-btn-solid lp-btn-xl">Enter NetSentinel AI <ArrowRight size={20} /></Link>
          <button type="button" className="lp-textlink" onClick={() => scrollToId('monitoring')}>Explore the Platform</button>
        </div>
      </div>
    </section>
  );
}
