import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Mail, Lock, User, Eye, EyeOff, SquarePen, ArrowRight, Activity, ShieldCheck, BrainCircuit, Rocket, Github, Linkedin } from 'lucide-react';
import '../auth.css';

// Hexagon logo used on this page, matching the reference design.
const HexLogo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M20 2.5 35 11v18L20 37.5 5 29V11Z" stroke="#5fbf8f" strokeWidth="2.2" fill="rgba(95,191,143,.12)" />
    <g stroke="#e8f5ee" strokeWidth="1.6" strokeLinecap="round"><path d="M20 20V11M20 20l8 4.5M20 20l-8 4.5M20 20l8-4.5M20 20l-8-4.5M20 20v9" /></g>
    <circle cx="20" cy="20" r="2.6" fill="#e8f5ee" />
  </svg>
);
const Shield = () => (
  <svg viewBox="0 0 120 140" fill="none" aria-hidden="true">
    <path d="M60 6 108 24v40c0 34-20 56-48 70C32 120 12 98 12 64V24Z" stroke="#7df0b8" strokeWidth="3" fill="rgba(60,200,140,.12)" />
    <g stroke="#bff7dc" strokeWidth="2.6" strokeLinecap="round"><path d="M60 68V40M60 68l24 14M60 68 36 82M60 68l24-14M60 68 36 54M60 68v28" /></g>
    <circle cx="60" cy="68" r="7" fill="#bff7dc" />
  </svg>
);

const feats = [[Activity, 'Monitor', 'in Real-Time'], [ShieldCheck, 'Detect', 'Threats'], [BrainCircuit, 'Investigate', 'with AI'], [Rocket, 'Optimise', 'Networks']];

export default function AuthPage({ mode, onAuth }) {
  const signup = mode === 'signup';
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (signup && !f.name.trim()) x.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address, for example name@company.com.';
    if (f.password.length < 6) x.password = 'Use at least 6 characters.';
    setErr(x);
    if (Object.keys(x).length) return;
    onAuth({ name: f.name.trim() || f.email.split('@')[0], email: f.email });
    nav('/', { replace: true });
  };

  // Called as a function (not <Field/>) so inputs keep focus while typing.
  const Field = ({ k, placeholder, icon: Icon, type = 'text', auto, children }) => (
    <div className="au-field">
      <label className="au-in">
        <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
        <input type={type} value={f[k]} onChange={set(k)} placeholder={placeholder} aria-label={placeholder} autoComplete={auto} aria-invalid={!!err[k]} />
        {children}
      </label>
      {err[k] && <span className="au-err" role="alert">{err[k]}</span>}
    </div>
  );

  return (
    <div className="au">
      <div className="au-bg" aria-hidden="true"><img className="art" src="/img/iso.webp" alt="" /></div>
      <div className="au-hero-art" aria-hidden="true"><Shield /><img src="/scene/chip.webp" alt="" /></div>

      <header className="au-top au-pad">
        <Link to="/" className="au-brand" aria-label="NetSentinel AI, home"><HexLogo /> <span>NetSentinel <b>AI</b></span></Link>
        <Link to="/" className="au-home"><Home size={22} strokeWidth={1.6} /><i /> Back to Home</Link>
      </header>

      <main className="au-main au-pad">
        <section className="au-left">
          <h2 className="au-title">Intelligence Begins With <span>Visibility.</span></h2>
          <p className="au-lead">Access your network intelligence platform to monitor performance, investigate anomalies and explore adaptive optimisation.</p>
          <ul className="au-feats">
            {feats.map(([Icon, a, b]) => <li key={a}><Icon size={32} strokeWidth={1.4} aria-hidden="true" /><span>{a}<br />{b}</span></li>)}
          </ul>
        </section>

        <section className="au-card" aria-label={signup ? 'Create account' : 'Log in'}>
          <nav className="au-tabs" aria-label="Account">
            <Link to="/login" className={`au-tab ${signup ? '' : 'on'}`} aria-current={signup ? undefined : 'page'}><User size={20} fill="currentColor" strokeWidth={0} /> Login</Link>
            <Link to="/signup" className={`au-tab ${signup ? 'on' : ''}`} aria-current={signup ? 'page' : undefined}><SquarePen size={20} strokeWidth={1.6} /> Sign Up</Link>
          </nav>
          <h1>{signup ? 'Create Account' : 'Welcome Back'}</h1>
          <p className="au-sub">{signup ? 'Set up access to NetSentinel AI.' : 'Sign in to continue to NetSentinel AI.'}</p>
          <form className="au-form" onSubmit={submit} noValidate>
            {signup && Field({ k: 'name', placeholder: 'Full name', icon: User, auto: 'name' })}
            {Field({ k: 'email', placeholder: 'Email address', icon: Mail, type: 'email', auto: 'email' })}
            {Field({ k: 'password', placeholder: 'Password', icon: Lock, type: show ? 'text' : 'password', auto: signup ? 'new-password' : 'current-password',
              children: <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <Eye size={22} strokeWidth={1.6} /> : <EyeOff size={22} strokeWidth={1.6} />}</button> })}
            {!signup && (
              <div className="au-row">
                <label className="au-check"><input type="checkbox" /> Remember me</label>
                <button type="button" className="au-link" title="Coming soon">Forgot password?</button>
              </div>
            )}
            <button className="au-submit">{signup ? 'Create Account' : 'Sign In'} <ArrowRight size={20} /></button>
          </form>
          <p className="au-switch">{signup ? 'Already have an account?' : "Don't have an account?"} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create one'}</Link></p>
          <p className="au-note">Front-end demo: any valid email and a password of 6+ characters will sign you in.</p>
        </section>
      </main>

      <footer className="au-foot">
        <div className="au-pad">
          <span className="au-brand"><HexLogo size={34} /> <span>NetSentinel <b>AI</b></span></span>
          <span className="au-copy">© 2026 NetSentinel AI. All rights reserved.</span>
          <div className="au-fl">
            <span className="au-soon" title="Coming soon">Documentation</span>
            <Link to="/">About</Link>
            <span className="au-soon" title="Coming soon">Contact</span>
            <span className="au-soc" aria-hidden="true"><Github size={24} /><Linkedin size={24} /></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
