import { useEffect, useRef } from 'react';

// Animates children in when they enter the viewport. `as` sets the tag, `delay` is in seconds, `from` the direction.
export default function Reveal({ as: Tag = 'div', delay = 0, from = 'up', className = '', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} data-from={from} style={{ '--delay': `${delay}s` }} className={`lp-reveal ${className}`} {...rest}>{children}</Tag>;
}
