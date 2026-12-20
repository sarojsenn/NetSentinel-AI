import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

let lenis = null;
export const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

// Smooth inertial scrolling, synced with ScrollTrigger. Skipped for reduced motion.
export function initSmooth(reduced) {
  if (reduced) return () => {};
  lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis && lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(tick); lenis && lenis.destroy(); lenis = null; };
}
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -68, duration: 1.5 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 68, behavior: 'smooth' });
}
export function lockScroll(on) { if (lenis) { on ? lenis.stop() : lenis.start(); } }
export function scrollTop() { lenis ? lenis.scrollTo(0, { duration: 1.5 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); }

// Depth layers: data-par="60" drifts down while the page scrolls (reads slower), data-par="-60" drifts up (reads faster).
export function parallax(scope) {
  gsap.utils.toArray('[data-par]', scope).forEach((el) => {
    const v = parseFloat(el.dataset.par);
    const sec = el.closest('[data-sec]') || el;
    gsap.fromTo(el, { y: -v }, { y: v, ease: 'none', scrollTrigger: { trigger: sec, start: sec.dataset.first ? 'top top' : 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
}
export { gsap, ScrollTrigger };
