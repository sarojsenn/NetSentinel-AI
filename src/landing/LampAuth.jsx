import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, X } from 'lucide-react';
import '../lamp.css';
import { lockScroll } from './smooth.js';

const REDUCED = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Login / sign-up popup. A hanging lamp: pull the cord and the light switches on and the form appears in its glow.
export default function LampAuth({ mode: start = 'login', onClose, onAuth }) {
  const nav = useNavigate();
  const [mode, setMode] = useState(start);
  const signup = mode === 'signup';
  const [on, setOn] = useState(REDUCED());
  const [swing, setSwing] = useState(0);
  const [pull, setPull] = useState(0);
  const [drag, setDrag] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState({});
  const y0 = useRef(null);
  const card = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Lock page scroll, close on Escape, return focus to whatever opened the popup.
  useEffect(() => {
    const prev = document.activeElement;
    const html = document.documentElement; const old = html.style.overflow;
    html.style.overflow = 'hidden'; lockScroll(true);
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); html.style.overflow = old; lockScroll(false); prev && prev.focus && prev.focus(); };
  }, [onClose]);

  const toggle = () => { setOn((v) => !v); setSwing((n) => n + 1); };
  useEffect(() => { if (on) { const t = setTimeout(() => card.current && card.current.querySelector('input:not([tabindex="-1"])')?.focus({ preventScroll: true }), 650); return () => clearTimeout(t); } }, [on]);

  // Cord: drag down far enough (or press Enter / Space) to switch the lamp.
  const down = (e) => { y0.current = e.clientY; setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => { if (y0.current != null) setPull(Math.max(0, Math.min(64, e.clientY - y0.current))); };
  const up = () => { if (y0.current == null) return; const pulled = pull > 8 || pull === 0; y0.current = null; setDrag(false); if (pulled) toggle(); setPull(0); };

  const switchMode = (m) => { if (m === mode) return; setMode(m); setErr({}); };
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

  return (
    <div className={`lm ${on ? 'is-on' : ''}`} role="dialog" aria-modal="true" aria-label={signup ? 'Create account' : 'Log in'} data-lenis-prevent
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="lm-close" onClick={onClose} aria-label="Close"><X size={22} /></button>
      <div className="lm-glow" aria-hidden="true" />

      <div className="lm-stage">
        {/* Lamp */}
        <div className="lm-lamp">
          <div key={swing} className={`lm-sway ${swing ? 'go' : ''}`}>
            <svg className="lm-shade" viewBox="0 0 220 150" aria-hidden="true">
              <defs>
                <linearGradient id="lmS" x1="0" x2="1"><stop offset="0" stopColor="#0f4a34" /><stop offset=".5" stopColor="#1c7a55" /><stop offset="1" stopColor="#0f4a34" /></linearGradient>
                <radialGradient id="lmB" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#eafff4" /><stop offset=".45" stopColor="#8df0bd" /><stop offset="1" stopColor="#8df0bd" stopOpacity="0" /></radialGradient>
              </defs>
              <rect x="106" y="0" width="8" height="26" fill="#0b2f22" />
              <path d="M110 22c-30 0-48 20-58 56l-24 52c-3 8 1 14 10 14h144c9 0 13-6 10-14l-24-52c-10-36-28-56-58-56Z" fill="url(#lmS)" />
              <path d="M28 130h164" stroke="#0a3a29" strokeWidth="2" />
              <ellipse className="lm-bulb" cx="110" cy="142" rx="34" ry="16" fill="url(#lmB)" />
            </svg>
            <div className="lm-beam" aria-hidden="true" />
            <div className={`lm-cord ${drag ? 'drag' : ''}`} style={{ '--pull': `${pull}px` }}>
              <i />
              <button type="button" className="lm-knob" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}
                aria-pressed={on} aria-label={on ? 'Pull cord to switch the light off' : 'Pull cord to switch the light on and sign in'} />
            </div>
          </div>
        </div>
        <p className="lm-hint" aria-hidden={on}>Pull the cord to sign in</p>

        {/* Form, revealed by the light */}
        <div ref={card} className="lm-card" aria-hidden={!on}>
          <div className="lm-tabs" data-mode={mode}>
            <i aria-hidden="true" />
            <button type="button" className={!signup ? 'sel' : ''} onClick={() => switchMode('login')} tabIndex={on ? 0 : -1}><User size={18} fill="currentColor" strokeWidth={0} /> Login</button>
            <button type="button" className={signup ? 'sel' : ''} onClick={() => switchMode('signup')} tabIndex={on ? 0 : -1}>Sign Up</button>
          </div>
          <h2 key={`h${mode}`} className="lm-fade">{signup ? 'Create Account' : 'Welcome Back'}</h2>
          <p key={`p${mode}`} className="lm-sub lm-fade">{signup ? 'Set up access to NetSentinel AI.' : 'Sign in to continue to NetSentinel AI.'}</p>

          <form onSubmit={submit} noValidate>
            <div className={`lm-collapse ${signup ? 'open' : ''}`} aria-hidden={!signup}>
              <div>
                <div className="lm-field">
                  <label className="lm-in"><User size={20} strokeWidth={1.6} />
                    <input value={f.name} onChange={set('name')} placeholder="Full name" aria-label="Full name" autoComplete="name" tabIndex={signup && on ? 0 : -1} aria-invalid={!!err.name} /></label>
                  {err.name && <span className="lm-err" role="alert">{err.name}</span>}
                </div>
              </div>
            </div>
            <div className="lm-field">
              <label className="lm-in"><Mail size={20} strokeWidth={1.6} />
                <input type="email" value={f.email} onChange={set('email')} placeholder="Email address" aria-label="Email address" autoComplete="email" tabIndex={on ? 0 : -1} aria-invalid={!!err.email} /></label>
              {err.email && <span className="lm-err" role="alert">{err.email}</span>}
            </div>
            <div className="lm-field">
              <label className="lm-in"><Lock size={20} strokeWidth={1.6} />
                <input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder="Password" aria-label="Password" autoComplete={signup ? 'new-password' : 'current-password'} tabIndex={on ? 0 : -1} aria-invalid={!!err.password} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} tabIndex={on ? 0 : -1}>{show ? <Eye size={20} strokeWidth={1.6} /> : <EyeOff size={20} strokeWidth={1.6} />}</button></label>
              {err.password && <span className="lm-err" role="alert">{err.password}</span>}
            </div>
            <div className={`lm-collapse ${signup ? '' : 'open'}`} aria-hidden={signup}>
              <div>
                <div className="lm-row">
                  <label className="lm-check"><input type="checkbox" tabIndex={!signup && on ? 0 : -1} /> Remember me</label>
                  <button type="button" className="lm-link" title="Coming soon" tabIndex={!signup && on ? 0 : -1}>Forgot password?</button>
                </div>
              </div>
            </div>
            <button className="lm-submit" tabIndex={on ? 0 : -1}><span key={`b${mode}`} className="lm-fade">{signup ? 'Create Account' : 'Sign In'}</span> <ArrowRight size={19} /></button>
          </form>
          <p key={`s${mode}`} className="lm-switch lm-fade">{signup ? 'Already have an account?' : "Don't have an account?"} <button type="button" className="lm-link" onClick={() => switchMode(signup ? 'login' : 'signup')} tabIndex={on ? 0 : -1}>{signup ? 'Sign in' : 'Create one'}</button></p>
          <p className="lm-note">Front-end demo: any valid email and a password of 6+ characters will sign you in.</p>
        </div>
      </div>
    </div>
  );
}
