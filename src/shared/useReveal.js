import { useEffect } from 'react';

/* Animasi masuk & keluar yang mengikuti posisi scroll (scrub), terinspirasi AnimatedContent React Bits:
   - masuk: elemen naik + membesar + memudar-masuk saat muncul dari bawah layar
   - keluar: elemen naik sedikit + mengecil + memudar saat meninggalkan layar ke atas
   Dua arah (scroll ke bawah/atas) otomatis halus karena progresnya mengikuti posisi, lalu diperhalus dengan lerp.
   Kelas ditambahkan lewat JS, jadi tanpa JS konten tetap terlihat. Hormati prefers-reduced-motion. */
const TARGETS = [
  '.section-kicker', '.section-heading', '.tech-head', '.profile-copy', '.xgrid > .xwrap', '.craft-cell',
  '.project-toolbar', '.ed', '.sup', '.music-card', '.contact-content', '.cc-grid > *', '.contact-bottom', '.footer'
].join(',');

const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => 1 - Math.pow(1 - x, 3);

export function useReveal(ready) {
  useEffect(() => {
    if (!ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const items = [...document.querySelectorAll(TARGETS)].map(el => {
      const idx = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.classList.add('rv');
      return { el, lag: Math.min(idx, 4) * 0.035, cur: { o: 0, y: 64, s: 0.955 }, last: '' };
    });
    let raf = 0, running = false;

    const frame = () => {
      const vh = window.innerHeight;
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 6;   // elemen terakhir di dasar halaman tetap bisa tampil penuh
      let moving = false;
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        const enter = atEnd && r.top < vh ? 1 : clamp((vh * (0.97 - it.lag) - r.top) / Math.min(vh * 0.32, r.height * 0.8 + 40));
        const exit = clamp(r.bottom / (vh * 0.35));
        const e = ease(enter), x = ease(exit), m = Math.min(e, x);
        const tgt = { o: m, y: (1 - e) * 64 - (1 - x) * 44, s: 0.955 + 0.045 * m };
        const k = 0.16;
        it.cur.o += (tgt.o - it.cur.o) * k; it.cur.y += (tgt.y - it.cur.y) * k; it.cur.s += (tgt.s - it.cur.s) * k;
        if (Math.abs(tgt.o - it.cur.o) > 0.004 || Math.abs(tgt.y - it.cur.y) > 0.3) moving = true;
        const sig = it.cur.o.toFixed(3) + it.cur.y.toFixed(1) + it.cur.s.toFixed(3);
        if (sig !== it.last) {
          it.last = sig;
          it.el.style.setProperty('--rv-o', it.cur.o.toFixed(3));
          it.el.style.setProperty('--rv-y', it.cur.y.toFixed(1));
          it.el.style.setProperty('--rv-s', it.cur.s.toFixed(3));
        }
      }
      raf = moving ? requestAnimationFrame(frame) : 0;
      running = moving;
    };
    const kick = () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } };

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    kick();
    return () => {
      window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); cancelAnimationFrame(raf);
      items.forEach(({ el }) => { el.classList.remove('rv'); ['--rv-o', '--rv-y', '--rv-s'].forEach(p => el.style.removeProperty(p)); });
    };
  }, [ready]);
}
