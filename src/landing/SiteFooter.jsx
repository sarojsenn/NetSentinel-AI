import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { scrollToId, scrollTop } from './smooth.js';

const Jump = ({ id, children }) => <a href={`#${id}`} onClick={(e) => { e.preventDefault(); id === 'top' ? scrollTop() : scrollToId(id); }}>{children}</a>;
// Destinations that do not exist yet are plain text, never fake links.
const Soon = ({ children }) => <span className="lp-soon" title="Coming soon">{children}<small>Soon</small></span>;

export default function SiteFooter({ signedIn, openAuth }) {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-grid">
          <div className="lp-footer-brand">
            <span className="lp-brand"><Logo size={28} /> NetSentinel AI</span>
            <p>Intelligent network monitoring, anomaly detection and adaptive optimisation.</p>
          </div>
          <nav aria-label="Platform"><h4>Platform</h4>
            <Jump id="top">Overview</Jump><Jump id="intelligence">Technology</Jump><Jump id="monitoring">Capabilities</Jump></nav>
          <nav aria-label="Resources"><h4>Resources</h4>
            <Soon>Documentation</Soon><Soon>GitHub</Soon><Jump id="story">Project Information</Jump></nav>
          <nav aria-label="Account"><h4>Account</h4>
            {signedIn ? <Link to="/">Open dashboard</Link> : <><Link to="/login" onClick={(e) => { if (openAuth) { e.preventDefault(); openAuth('login'); } }}>Login</Link><Link to="/signup" onClick={(e) => { if (openAuth) { e.preventDefault(); openAuth('signup'); } }}>Get Started</Link></>}</nav>
        </div>
        <div className="lp-footer-base">© 2026 NetSentinel AI. All rights reserved.</div>
      </div>
    </footer>
  );
}
