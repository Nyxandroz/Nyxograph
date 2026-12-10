import React, { useEffect, useRef } from 'react';

/* Efek "cipher reveal" buatan sendiri (bukan komponen React Bits Pro, yang berbayar):
   tiap huruf berubah acak sebentar lalu terkunci menjadi huruf aslinya, dari kiri ke kanan.
   Berputar saat masuk layar, dan di-reset saat keluar layar agar bisa terdekode lagi ketika kembali. */
const POOL = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digit: '0123456789' };
const randomLike = ch => {
  const pool = /[a-z]/.test(ch) ? POOL.lower : /[A-Z]/.test(ch) ? POOL.upper : /[0-9]/.test(ch) ? POOL.digit : null;
  return pool ? pool[Math.floor(Math.random() * pool.length)] : ch;
};

export default function CipherText({ text, as: Tag = 'p', className = '', duration = 1.6, scramble = 0.5, rate = 16, threshold = 0.35 }) {
  const rootRef = useRef(null);
  const words = text.split(' ');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const chars = [...root.querySelectorAll('.cx')];
    const n = chars.length;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const set = (c, state, fake = '') => {
      if (c.dataset.state !== state) { c.dataset.state = state; c.className = 'cx ' + state; }
      if (c.lastChild.textContent !== fake) c.lastChild.textContent = fake;
    };
    const reset = () => { cancelAnimationFrame(raf); chars.forEach(c => set(c, 'hid')); };
    const showAll = () => { cancelAnimationFrame(raf); chars.forEach(c => set(c, 'done')); };
    const play = () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const slot = n > 1 ? Math.max(0, duration - scramble) / (n - 1) : 0;
      const tick = now => {
        const t = (now - start) / 1000;
        let done = 0;
        for (let i = 0; i < n; i++) {
          const c = chars[i], t0 = i * slot;
          if (t < t0) set(c, 'hid');
          else if (t < t0 + scramble) {
            const step = Math.floor((t - t0) * rate);
            if (c._step !== step) { c._step = step; set(c, 'scr', randomLike(c.dataset.ch)); } else if (c.dataset.state !== 'scr') set(c, 'scr', randomLike(c.dataset.ch));
          } else { set(c, 'done'); done++; }
        }
        if (done < n) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (reduce) { showAll(); return undefined; }
    reset();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : reset()), { threshold });
    io.observe(root);
    return () => { io.disconnect(); cancelAnimationFrame(raf); showAll(); };
  }, [text, duration, scramble, rate, threshold]);

  return <Tag ref={rootRef} className={`cipher ${className}`} aria-label={text}>
    {words.map((w, wi) => <React.Fragment key={wi}>
      <span className="cx-w" aria-hidden="true">{[...w].map((ch, i) => <span key={i} className="cx done" data-state="done" data-ch={ch}><i className="cx-real">{ch}</i><b className="cx-fake"/></span>)}</span>
      {wi < words.length - 1 && ' '}
    </React.Fragment>)}
  </Tag>;
}
