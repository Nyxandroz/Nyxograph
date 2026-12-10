import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Lanyard from '../components/Lanyard';
import BlurText from '../components/BlurText';
import ShinyText from '../components/ShinyText';
import { GlassButton, Guard } from '../shared/ui';

const FRONT = '/assets/images/lanyard/front-image.png';
const BACK = '/assets/images/lanyard/back-image.png';
const BAND = '/assets/images/lanyard/band-image.png';
const CARD_COLOR = '#14181d';   // warna badan kartu (terlihat di sekeliling gambar)
const STRAP_COLOR = '#20262d';  // dipakai bila band-image.png tidak ditemukan
/* UKURAN GAMBAR DI KARTU (custom). Angka = jarak gambar dari tepi kartu (pecahan lebar/tinggi kartu, 0 – 0.5);
   0 = mepet tepi. fit: 'cover' = gambar memenuhi area sampai menyentuh semua tepi (bagian lebih dipotong),
   'contain' = seluruh gambar terlihat (bisa ada sisa ruang di satu sisi). */
const FACES = {
  front: { x: 0, top: 0, bottom: 0, fit: 'cover' },
  back:  { x: 0, top: 0, bottom: 0, fit: 'cover' }
};
const LANYARD_SIZE = 0.62;         // PC: tinggi kartu relatif terhadap tinggi area hero (0.15 – 0.9)
const MOBILE_CARD_PX = 440;        // HP: tinggi kartu dalam piksel (kanvas selebar-setinggi hero, jadi kartu tidak terpotong)

/* Menaruh gambar pada kanvas seukuran kartu (rasio 1.6 : 2.25).
   Area kosong transparan = warna kartu. */
function insetImage(src, { x, top, bottom, fit = 'cover' }) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const W = 1024, H = Math.round(W * 2.25 / 1.6);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      const bx = W * x, by = H * top, bw = W * (1 - x * 2), bh = H * (1 - top - bottom);
      const s = (fit === 'cover' ? Math.max : Math.min)(bw / img.width, bh / img.height);
      const w = img.width * s, h = img.height * s;
      ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
      ctx.drawImage(img, bx + (bw - w) / 2, by + (bh - h) / 2, w, h);
      ctx.restore();
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

function useMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(max-width: 800px)');
    setM(q.matches);
    const h = e => setM(e.matches);
    q.addEventListener('change', h);
    return () => q.removeEventListener('change', h);
  }, []);
  return m;
}

export default function Ideas() {
  const mobile = useMobile();
  const lanRef = useRef(null);
  const [heroH, setHeroH] = useState(0);
  useEffect(() => {
    const el = lanRef.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setHeroH(el.clientHeight));
    ro.observe(el); setHeroH(el.clientHeight);
    return () => ro.disconnect();
  }, []);
  /* HP: ukuran dihitung dari tinggi hero agar kartu selalu ±MOBILE_CARD_PX px */
  const mobileSize = heroH ? Math.min(0.9, Math.max(0.15, Math.min(MOBILE_CARD_PX, window.innerWidth * 1.1) / heroH)) : 0.4;
  const [faces, setFaces] = useState({ front: undefined, back: undefined });
  useEffect(() => {
    let alive = true;
    Promise.all([insetImage(FRONT, FACES.front), insetImage(BACK, FACES.back)])
      .then(([front, back]) => alive && setFaces({ front, back }));
    return () => { alive = false; };
  }, []);

  return (
    <section className="hero section-shell" id="home">
      <div className="hero-meta mono"><span><b className="rec-dot"/> REC 00:00:00:00</span><span>XAVC S 4K · 24P · 100M</span><span>AF-S 1/50 F2.8 ISO 400</span></div>
      <div className="hero-lanyard" ref={lanRef} aria-label="Kartu Nyxograph, bisa ditarik">
        <Guard silent><Lanyard frontImage={faces.front} backImage={faces.back} strapImage={BAND} cardColor={CARD_COLOR} strapColor={STRAP_COLOR} anchor={mobile ? 'center' : 'right'} size={mobile ? mobileSize : LANYARD_SIZE} strapLength={mobile ? 0 : undefined}/></Guard>
      </div>
      <div className="hero-content">
        <motion.p className="eyebrow" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:.1}}>CREATIVE IDEAS, VISUALLY REALIZED.</motion.p>
        <h1><BlurText text="Ideas into" animateBy="letters" direction="top" delay={60} stepDuration={0.3} className="bt-line"/><em><ShinyText text="Visual Stories." speed={3} color="#c5f36b" shineColor="#ffffff"/></em></h1>
        <motion.div className="hero-bottom" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.55}}>
          <p>NYX Creative Studio menghadirkan ide melalui video production, graphic design, dan motion graphics — visual yang punya arah, rasa, dan cerita.</p>
          <div className="hero-actions"><GlassButton href="#projects">VIEW PROJECT <ArrowUpRight size={16}/></GlassButton><a className="text-link" href="#profile">DISCOVER MORE <ArrowDown size={15}/></a></div>
        </motion.div>
      </div>
      <div className="hero-foot mono"><span>MULTIMEDIA CREATOR / VIDEO EDITOR / VISUAL STORYTELLER</span><span>NYX | CREATIVE STUDIO 2026</span></div>
      <div className="hero-cross">✳</div>
    </section>
  );
}
