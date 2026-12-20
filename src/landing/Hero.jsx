import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown } from 'lucide-react';
import Scene from './Scene.jsx';
import { gsap, parallax, scrollToId } from './smooth.js';

export default function Hero({ signedIn, reduced, openAuth }) {
  const root = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => { parallax(root.current); }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} className="lp-hero" data-sec data-first="1">
      <div className="lp-hero-bg" aria-hidden="true"><img data-par="70" src="/img/sphere.webp" width="1456" height="826" alt="" fetchpriority="high" /></div>
      <div className="lp-wrap">
        <p className="lp-kicker">Intelligent network monitoring</p>
        <h1 className="lp-h1">
          <span className="lp-line"><span>Your network,</span></span>
          <span className="lp-line"><span>seen in full.</span></span>
        </h1>
        <div className="lp-hero-row">
          <p className="lp-lead">NetSentinel AI watches performance, spots anomalies and tests fixes using machine learning, deep learning, agentic AI and reinforcement learning.</p>
          <div className="lp-actions">
            <Link to={signedIn ? '/' : '/signup'} onClick={(e) => { if (openAuth) { e.preventDefault(); openAuth('signup'); } }} className="lp-btn lp-btn-solid lp-btn-lg">{signedIn ? 'Open dashboard' : 'Create account'} <ArrowRight size={18} /></Link>
            <button type="button" className="lp-btn lp-btn-ghost lp-btn-lg" onClick={() => scrollToId('monitoring')}>Explore the platform <ArrowDown size={18} /></button>
          </div>
        </div>
      </div>
      <Scene parallax={!reduced} className="lp-scene-hero" />
    </section>
  );
}
