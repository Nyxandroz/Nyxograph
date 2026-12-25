import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, animate, useInView, useMotionValue } from 'framer-motion';
import { X } from 'lucide-react';
import { Glass, GlassButton, SpecularButton } from '../shared/ui';
import GooeyGlass from '../shared/GooeyGlass';
import { SOCIALS, SOCIAL_LOGO } from '../shared/socials';
import { FluidButton } from '../shared/ui';

/* Selected Works: papan kartu yang bisa digeser. Kartu SENGAJA tidak memakai GlassSurface (berat);
   hanya tombol filter/aksi di atas dan jendela detail yang memakai kaca. */
const MEDIA_DIR = '/assets/images/projects/';
const OUTPUT = { Video: 'Video', Motion: 'Animasi', Foto: 'Foto', Design: 'Desain' };
const CARD_W = 250, CARD_H = 440, GAP = 22;
const FILTERS = ['Semua', 'Foto', 'Video', 'Motion', 'Design'];
const filterItems = FILTERS.map(f => ({ label: f, href: '#' }));
const pad = n => String(n).padStart(2, '0');
const isVideo = f => f.endsWith('.mp4');

const projects = [
  { n:'001', title:'Q&A CONTENT', type:'Video', tag:'Video Editing', year:'2026', role:'Video Editor', tools:'Premiere Pro · CapCut', file:'01-video1.mp4', accent:'#3fa796', cls:'thumb-red', desc:'Konten tanya jawab dengan pendekatan visual yang ringkas dan dinamis.' },
  { n:'002', title:'SPONSORSHIP MOTION GRAPHS', type:'Motion', tag:'Motion Graphics', year:'2026', role:'Motion Designer', tools:'After Effects', file:'02-motion2.mp4', accent:'#7b4fd8', cls:'thumb-blue', desc:'Visual motion untuk kebutuhan komunikasi sponsor dan event.' },
  { n:'003', title:'JENIS MOTION GRAPHICS', type:'Motion', tag:'Motion Graphics', year:'2026', role:'Motion Designer', tools:'After Effects', file:'03-motion3.mp4', accent:'#e0709a', cls:'thumb-purple', desc:'Animasi identitas visual dengan transisi dan timing yang presisi.' },
  { n:'004', title:'DOKUMENTASI', type:'Video', tag:'Videography', year:'2026', role:'Videographer & Editor', tools:'Premiere Pro', file:'04-video2.mp4', accent:'#d98a4a', cls:'thumb-green', desc:'Dokumentasi kegiatan dengan storytelling dan ritme sinematik.' },
  { n:'005', title:'PHOTOGRAPHY', type:'Foto', tag:'Photography', year:'2025', role:'Photographer', tools:'Adobe Lightroom', file:'05-photo2.jpg', accent:'#c8b445', cls:'thumb-warm', desc:'Mengabadikan momen dengan komposisi dan warna yang natural.' },
  { n:'006', title:'PHOTO EDITING', type:'Foto', tag:'Photo Editing', year:'2025', role:'Photo Editor', tools:'Photoshop', file:'06-photo1.jpg', accent:'#8a96ff', cls:'thumb-mono', desc:'Pengolahan foto, koreksi warna, dan retouching detail.' },
  { n:'007', title:'CREATIVE LESSON CONTENT', type:'Video', tag:'Video Editing', year:'2026', role:'Video Editor', tools:'Premiere Pro · CapCut', file:'07-video3.mp4', accent:'#e8742e', cls:'thumb-orange', desc:'Konten edukasi kreatif dengan penyampaian yang engaging.' },
  { n:'008', title:'TYPOGRAPHY VIDEO', type:'Motion', tag:'Motion Graphics', year:'2026', role:'Motion Designer', tools:'After Effects', file:'08-motion1.mp4', accent:'#2fc7d6', cls:'thumb-pink', desc:'Eksplorasi tipografi bergerak yang mengikuti nuansa musik.' },
  { n:'009', title:'EVENT PROPERTIES DESIGN', type:'Design', tag:'Graphic Design', year:'2026', role:'Graphic Designer', tools:'Illustrator', file:'09-design1.jpg', accent:'#e3c23a', cls:'thumb-yellow', desc:'Desain kebutuhan visual event dengan identitas yang konsisten.' },
  { n:'010', title:'BANNER EVENT', type:'Design', tag:'Graphic Design', year:'2026', role:'Graphic Designer', tools:'Illustrator', file:'10-design2.jpg', accent:'#38b6e8', cls:'thumb-cyan', desc:'Layout banner event yang komunikatif dan mudah dibaca.' }
];

/* ---------- util ---------- */
function useTouch() {
  const [t, setT] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(hover: none)');
    setT(m.matches);
    const h = e => setT(e.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);
  return t;
}
function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el); setW(Math.round(el.clientWidth));
    return () => ro.disconnect();
  }, []);
  return w;
}
const calcCols = W => Math.max(1, Math.min(5, Math.floor((W + GAP) / (CARD_W + GAP))));
function gridPositions(items, W) {
  const cols = calcCols(W), cw = cols === 1 ? Math.min(W, 340) : CARD_W;
  const ox = (W - (cols * cw + (cols - 1) * GAP)) / 2, pos = {};
  items.forEach((p, i) => { pos[p.n] = { x: ox + (i % cols) * (cw + GAP), y: Math.floor(i / cols) * (CARD_H + GAP), r: 0 }; });
  return { pos, cw, h: Math.max(1, Math.ceil(items.length / cols)) * (CARD_H + GAP) - GAP };
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function scatterPositions(items, W, cw, H, seed) {
  const rnd = rng(seed), pos = {};
  items.forEach(p => { pos[p.n] = { x: rnd() * Math.max(0, W - cw), y: rnd() * Math.max(0, H - CARD_H), r: (rnd() - 0.5) * 18 }; });
  return pos;
}

/* ---------- media: video main saat dipilih (hover/fokus; di HP saat terlihat), foto/desain tampil biasa ---------- */
function Media({ p, play, controls = false, eager = false, onRatio }) {
  const ref = useRef(null);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (play) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
  }, [play]);
  if (bad) return <div className="pc-missing mono">{p.file}</div>;
  const src = MEDIA_DIR + p.file;
  if (!isVideo(p.file)) return <img src={src} alt={p.title} loading="lazy" draggable="false" onLoad={e => onRatio && e.currentTarget.naturalHeight && onRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} onError={() => setBad(true)}/>;
  return <video ref={ref} src={src + '#t=0.1'} muted loop playsInline preload={eager ? 'auto' : 'metadata'} controls={controls}
    onLoadedMetadata={e => onRatio && e.currentTarget.videoHeight && onRatio(e.currentTarget.videoWidth / e.currentTarget.videoHeight)} onError={() => setBad(true)}/>;
}

/* ---------- kartu ---------- */
function ProjectCard({ p, order, total, target, tick, cw, z, touch, boardRef, onFront, onOpen }) {
  const x = useMotionValue(target.x), y = useMotionValue(target.y), r = useMotionValue(target.r);
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const o = { type: 'spring', stiffness: 170, damping: 22 };
    const a = [animate(x, target.x, o), animate(y, target.y, o), animate(r, target.r, o)];
    return () => a.forEach(c => c.stop());
  }, [target.x, target.y, target.r, tick]);

  useEffect(() => {
    if (!touch || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.55 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [touch]);

  const play = touch ? inView : hover;
  const visible = useInView(ref, { amount: 0.15 });   // animasi masuk & keluar saat kartu masuk/keluar layar
  return <motion.article ref={ref} className="pcard" tabIndex={0} role="button" aria-label={`${p.title}. Klik untuk detail`}
    style={{ x, y, rotate: r, zIndex: z, width: cw, '--accent': p.accent }}
    initial={{ opacity: 0, scale: 0.7 }} animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.82 }} exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.22 } }}
    transition={{ duration: 0.5, delay: visible ? (order % 5) * 0.06 : 0, ease: [0.22, 1, 0.36, 1] }}
    drag={!touch} dragMomentum={false} dragElastic={0.05} dragConstraints={boardRef} whileDrag={{ scale: 1.04 }}
    onPointerDown={() => onFront(p.n)} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
    onFocus={() => setHover(true)} onBlur={() => setHover(false)}
    onTap={() => onOpen(p)} onKeyDown={e => { if (e.key === 'Enter') onOpen(p); }}>
    <div className="pc-head mono"><span>NYX</span><span>{p.year}</span><span>{p.n}</span></div>
    <span className="pc-spark" aria-hidden="true">✦</span>
    <div className="pc-rule"/>
    <div className="pc-media"><Media p={p} play={play}/></div>
    <span className="pc-side mono" aria-hidden="true">CREATIVE STUDIO</span>
    <div className="pc-info">
      <span className="pc-no mono">NO. {p.n} / {pad(total)} · {p.tag.toUpperCase()}</span>
      <h3>{p.title}</h3>
      <dl className="pc-meta mono">
        <dt>KATEGORI</dt><dd>{p.type}</dd><dt>ROLE</dt><dd>{p.role}</dd><dt>TOOLS</dt><dd>{p.tools}</dd><dt>YEAR</dt><dd>{p.year}</dd><dt>OUTPUT</dt><dd>{OUTPUT[p.type]}</dd>
      </dl>
    </div>
  </motion.article>;
}

export default function Selected() {
  const [filter, setFilter] = useState('Semua');
  const [selected, setSelected] = useState(null);
  const [ratio, setRatio] = useState(16 / 9);   // rasio lebar/tinggi media yang sedang dibuka
  const [layout, setLayout] = useState({ mode: 'tidy', seed: 0, tick: 0 });
  const [zs, setZs] = useState({});
  const zTop = useRef(10);
  const boardRef = useRef(null);
  const W = useWidth(boardRef);
  const touch = useTouch();

  const visible = useMemo(() => projects.filter(p => filter === 'Semua' || p.type === filter), [filter]);
  const grid = useMemo(() => (W ? gridPositions(visible, W) : null), [visible, W]);
  const boardH = grid ? (layout.mode === 'scatter' ? Math.max(grid.h, 640) : grid.h) : 0;
  const targets = useMemo(() => {
    if (!grid) return {};
    return layout.mode === 'tidy' ? grid.pos : scatterPositions(visible, W, grid.cw, boardH, layout.seed);
  }, [grid, layout, visible, W, boardH]);

  const cols = W ? calcCols(W) : 0;
  useEffect(() => { setLayout({ mode: 'tidy', seed: 0, tick: Date.now() }); }, [filter, cols]);
  useEffect(() => {
    if (!selected) return undefined;
    const k = e => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [selected]);

  /* lebar jendela = lebar media pada tinggi 64vh (min 340px, maks 880px); deskripsi selalu di bawah media */
  const modalWidth = `min(calc(100vw - 32px), 880px, max(340px, ${(ratio * 64).toFixed(2)}vh))`;
  const openProject = p => { setRatio(16 / 9); setSelected(p); };
  const front = id => setZs(z => ({ ...z, [id]: ++zTop.current }));
  const tidy = () => setLayout({ mode: 'tidy', seed: 0, tick: Date.now() });
  const shuffle = () => setLayout({ mode: 'scatter', seed: Date.now() % 100000, tick: Date.now() });

  return <>
    <section className="section-shell section-pad" id="projects">
      <div className="section-kicker"><span>04 — SELECTED WORK</span><span>RECAP PROJECT 2025—2026</span></div>
      <div className="section-heading"><div><p className="eyebrow">A FEW THINGS I'VE MADE</p><h2>Selected<br/><em>Works.</em></h2></div><p className="muted heading-note">Kumpulan karya pilihan dari berbagai eksplorasi visual, produksi, dan kolaborasi. {touch ? 'Geser layar untuk melihat karya.' : 'Geser kartu sesuka hati; arahkan kursor untuk memutar video.'}</p></div>
      <div className="project-toolbar">
        <GooeyGlass className="compact" items={filterItems}
          onClickCapture={e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); setFilter(a.textContent.trim()); } }}/>
        <div className="board-actions">
          <SpecularButton as="span" className="spec-badge" aria-live="polite">{pad(visible.length)} KARYA</SpecularButton>
          <SpecularButton type="button" onClick={tidy}>RAPIKAN</SpecularButton>
          <SpecularButton type="button" onClick={shuffle}>ACAK</SpecularButton>
        </div>
      </div>
      <div className="board" ref={boardRef} style={{ height: boardH || undefined }}>
        <AnimatePresence>
        {grid && visible.map((p, order) => <ProjectCard key={p.n} p={p} order={order} total={projects.length} target={targets[p.n] || { x: 0, y: 0, r: 0 }} tick={layout.tick}
          cw={grid.cw} z={zs[p.n] || 1} touch={touch} boardRef={boardRef} onFront={front} onOpen={openProject}/>)}
        </AnimatePresence>
      </div>
    </section>

    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}>
      <Glass className="project-modal pm" width={modalWidth} onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelected(null)} aria-label="Tutup"><X/></button>
        <div className="pm-media" style={{ '--r': ratio }}><Media p={selected} play controls eager onRatio={setRatio}/></div>
        <div className="pm-body">
          <span className="eyebrow">PROJECT / {selected.n}</span>
          <h2>{selected.title}</h2>
          <p>{selected.desc}</p>
          <div className="modal-data"><span>ROLE <b>{selected.role}</b></span><span>TOOLS <b>{selected.tools}</b></span><span>YEAR <b>{selected.year}</b></span></div>
          <div className="pm-social">
            <span className="mono">LIHAT DI SOSIAL MEDIA</span>
            <div className="pm-social-btns">
              <FluidButton href={SOCIALS.instagram} target="_blank" rel="noreferrer"><img className="soc-ico" src={SOCIAL_LOGO.instagram} alt=""/> Instagram</FluidButton>
              <FluidButton href={SOCIALS.tiktok} target="_blank" rel="noreferrer"><img className="soc-ico" src={SOCIAL_LOGO.tiktok} alt=""/> TikTok</FluidButton>
              <FluidButton href={SOCIALS.youtube} target="_blank" rel="noreferrer"><img className="soc-ico" src={SOCIAL_LOGO.youtube} alt=""/> YouTube</FluidButton>
            </div>
          </div>
        </div>
      </Glass>
    </div>}
  </>;
}
