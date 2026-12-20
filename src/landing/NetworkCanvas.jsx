import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';

// Three.js is its own chunk and only loads when the canvas is close to the viewport.
const Engine = lazy(() => import('./NetworkEngine.jsx'));
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

// If a 3D scene fails for any reason, the page keeps working and the still image stays visible.
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function NetworkCanvas({ variant, progressRef, poster, interactive = false, reduced = false, className = '' }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [ok0] = useState(hasWebGL);
  const [failed, setFailed] = useState(false);
  const ok = ok0 && !failed;
  const [lite] = useState(() => window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '700px 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`lp-canvas ${ready ? 'is-ready' : ''} ${ok ? '' : 'no-gl'} ${className}`}>
      {poster && <img className="lp-poster" src={poster} alt="" width="800" height="800" />}
      {ok && near && <Guard onFail={() => setFailed(true)}><Suspense fallback={null}><Engine variant={variant} progressRef={progressRef} lite={lite} reduced={reduced} interactive={interactive} onReady={onReady} /></Suspense></Guard>}
    </div>
  );
}
