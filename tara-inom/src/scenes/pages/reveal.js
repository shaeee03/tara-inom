// Gentle fade-up for editorial blocks as they enter the viewport (skipped when movement is reduced).
import { still } from '../../core/dom.js';
export function reveal(root, sel = 'section, .rv') {
  const els = [...root.querySelectorAll(sel)]; if (still() || !('IntersectionObserver' in window)) return () => {};
  els.forEach(e => e.classList.add('rv-wait'));
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('rv-in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e)); return () => io.disconnect();
}
