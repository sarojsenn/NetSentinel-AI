import { useEffect, useState } from 'react';
import '../landing.css';
import LandingNav from '../landing/LandingNav.jsx';
import Hero from '../landing/Hero.jsx';
import Monitoring from '../landing/Monitoring.jsx';
import Intelligence from '../landing/Intelligence.jsx';
import Optimisation from '../landing/Optimisation.jsx';
import Transform from '../landing/Transform.jsx';
import Story from '../landing/Story.jsx';
import Stats from '../landing/Stats.jsx';
import Cta from '../landing/Cta.jsx';
import SiteFooter from '../landing/SiteFooter.jsx';
import LampAuth from '../landing/LampAuth.jsx';
import useReducedMotion from '../landing/useReducedMotion.js';
import { initSmooth, ScrollTrigger } from '../landing/smooth.js';

// Public landing page. Section order is fixed: hero, monitoring, intelligence, optimisation, transformation, story, stats, CTA, footer.
export default function Landing({ signedIn = false, onAuth }) {
  const reduced = useReducedMotion();
  const [auth, setAuth] = useState(null); // null | 'login' | 'signup'
  const openAuth = onAuth && !signedIn ? setAuth : undefined;
  useEffect(() => {
    const off = initSmooth(reduced);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts && document.fonts.ready.then(refresh);
    const t = setTimeout(refresh, 700);
    return () => { clearTimeout(t); window.removeEventListener('load', refresh); off(); };
  }, [reduced]);

  return (
    <div className="lp" id="top">
      <LandingNav signedIn={signedIn} openAuth={openAuth} />
      <main>
        <Hero signedIn={signedIn} reduced={reduced} openAuth={openAuth} />
        <Monitoring reduced={reduced} />
        <Intelligence reduced={reduced} />
        <Optimisation reduced={reduced} />
        <Transform reduced={reduced} />
        <Story reduced={reduced} />
        <Stats reduced={reduced} />
        <Cta signedIn={signedIn} reduced={reduced} openAuth={openAuth} />
      </main>
      <SiteFooter signedIn={signedIn} openAuth={openAuth} />
      {auth && <LampAuth mode={auth} onClose={() => setAuth(null)} onAuth={onAuth} />}
    </div>
  );
}
