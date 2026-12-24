/* Fluid glass: melacak posisi kursor di atas kartu agar cahaya tepinya mengikuti (variabel CSS --fx/--fy/--fo). */
const SEL = '.fluid, .music-card, .cc-plain, .craft-cell, .contact-section';

export function initFluid() {
  let cur = null;
  const move = e => {
    const el = e.target instanceof Element ? e.target.closest(SEL) : null;
    if (cur && cur !== el) cur.style.setProperty('--fo', '0');
    cur = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--fx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--fy', (e.clientY - r.top) + 'px');
    el.style.setProperty('--fo', '1');
  };
  document.addEventListener('pointermove', move, { passive: true });
  return () => document.removeEventListener('pointermove', move);
}