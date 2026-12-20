import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { scrollToId, scrollTop } from './smooth.js';

const links = [['Monitoring', 'monitoring'], ['Intelligence', 'intelligence'], ['Optimisation', 'optimisation'], ['Our story', 'story']];

export default function LandingNav({ signedIn, openAuth }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const auth = (mode) => (e) => { if (openAuth) { e.preventDefault(); setOpen(false); openAuth(mode); } };
  const go = (e, id) => { e.preventDefault(); setOpen(false); scrollToId(id); };

  return (
    <header className={`lp-nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="lp-wrap lp-nav-row">
        <a href="#top" onClick={(e) => { e.preventDefault(); setOpen(false); scrollTop(); }} className="lp-brand" aria-label="NetSentinel AI, back to top">
          <Logo /> <span>NetSentinel AI</span>
        </a>
        <nav className="lp-links" aria-label="Page sections">
          {links.map(([l, id]) => <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>{l}</a>)}
        </nav>
        <div className="lp-nav-cta">
          {signedIn ? <Link to="/" className="lp-btn lp-btn-solid">Open dashboard</Link> : <>
            <Link to="/login" onClick={auth('login')} className="lp-btn lp-btn-ghost">Log in</Link>
            <Link to="/signup" onClick={auth('signup')} className="lp-btn lp-btn-solid">Sign up</Link></>}
        </div>
        <button className="lp-burger" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      <div className="lp-drawer">
        {links.map(([l, id]) => <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>{l}</a>)}
        <Link to={signedIn ? '/' : '/login'} onClick={auth('login')}>{signedIn ? 'Open dashboard' : 'Log in'}</Link>
        {!signedIn && <Link to="/signup" onClick={auth('signup')} className="lp-btn lp-btn-solid">Sign up</Link>}
      </div>
    </header>
  );
}
