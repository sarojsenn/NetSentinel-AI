import { useEffect, useRef, useState } from 'react';
import { pieces, cables } from './sceneData.js';

// The hero render, rebuilt from separate cut-outs.
// `parallax` drifts each piece by its own depth as the page scrolls.
export default function Scene({ parallax = false, className = '' }) {
  const root = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { const t = setTimeout(() => setReady(true), 150); return () => clearTimeout(t); }, []);

  useEffect(() => {
    if (!parallax) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
      root.current?.style.setProperty('--p', p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [parallax]);

  return (
    <div ref={root} className={`lp-scene ${ready ? 'is-ready' : ''} ${className}`} role="img"
      aria-label="Isometric illustration of a central AI chip linked to sensors, servers and a simulator">
      <svg className="lp-cables" viewBox="0 0 2576 1438" preserveAspectRatio="none" aria-hidden="true">
        {cables.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" style={{ animationDelay: `${i * -0.7}s` }} />)}
      </svg>
      {pieces.map((p) => (
        <div key={p.id} className={`lp-piece`}
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, '--lift': p.lift, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--d': `${p.d}s` }}>
          <div className="lp-piece-in">
            <img src={`/scene/${p.id}.webp`} alt="" draggable="false" className={p.bob ? 'bob' : ''} style={{ animationDelay: `${p.d * 3}s` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
