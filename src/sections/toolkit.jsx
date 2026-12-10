import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';

const SOFTWARE_DIR = '/assets/images/software/';
const pad = (n, l = 2) => String(n).padStart(l, '0');

/* Software: file logo di /assets/images/software/<id>.png. Lightroom tidak punya file, jadi dibuat lencana dari kode. */
const SOFT = {
  'premiere-pro':    { n: 'Premiere Pro',     d: 'Editor utama untuk cutting, pacing, audio mixing, dan export ke berbagai platform.' },
  'after-effects':   { n: 'After Effects',    d: 'Untuk motion graphics: intro/outro, lower third, animasi logo, dan efek visual.' },
  'davinci-resolve': { n: 'DaVinci Resolve',  d: 'Color grading dan finishing agar hasil visual terasa sinematik dan konsisten.' },
  capcut:            { n: 'CapCut',           d: 'Editing cepat untuk konten sosial media: caption, efek, dan template.' },
  photoshop:         { n: 'Photoshop',        d: 'Retouching, manipulasi foto, dan penyusunan materi visual.' },
  illustrator:       { n: 'Illustrator',      d: 'Desain vektor untuk logo, ikon, poster, dan identitas visual.' },
  'alight-motion':   { n: 'Alight Motion',    d: 'Animasi dan motion graphics berbasis keyframe langsung dari perangkat mobile.' },
  lightroom:         { n: 'Lightroom Classic', badge: 'Lrc' }
};

function SoftIcon({ id, size = 20 }) {
  const s = SOFT[id];
  if (s.badge) return <b className="soft-badge" style={{ width: size, height: size, fontSize: size * 0.42 }}>{s.badge}</b>;
  return <img src={`${SOFTWARE_DIR}${id}.png`} alt="" draggable="false" style={{ width: size, height: size }} onError={e => { e.currentTarget.style.visibility = 'hidden'; }}/>;
}

/* 5 klip = 5 x 6 detik. Edit teks/butir/software di sini. */
const CLIP_SEC = 6;
const CLIPS = [
  { id: 'production', title: 'Video Production', color: '#4f7cff', tag: 'VIDEO · FRAMING', track: 'VIDEOGRAFI', tools: [],
    text: 'Menggarap video dari nol sampai footage siap diedit: mulai dari riset ide, naskah, dan storyboard, sampai eksekusi syuting dengan framing, pencahayaan, dan audio yang rapi. Terbiasa menangani dokumentasi acara, konten edukatif, dan video promosi.',
    points: ['Konsep, naskah & storyboard', 'Shot list, framing & sinematografi', 'Lighting, audio & koordinasi tim di lapangan'], chips: ['Videografi', 'Sinematografi', 'Dokumentasi'] },
  { id: 'editing', title: 'Video Editing', color: '#e0527a', tag: 'EDITING · TIMELINE', tools: ['premiere-pro', 'capcut', 'davinci-resolve'],
    text: 'Merangkai footage menjadi cerita yang enak ditonton: cutting dan pacing, sound design, subtitle, hingga color grading dan export yang disesuaikan dengan platform tujuan.',
    points: ['Cutting, pacing & storytelling', 'Sound design, subtitle & mixing dasar', 'Color grading & export sesuai platform'] },
  { id: 'design', title: 'Graphic Design', color: '#9b5de5', tag: 'DESIGN · VECTOR', tools: ['illustrator'],
    text: 'Membuat materi visual yang jelas dan konsisten: logo, poster, banner, thumbnail, dan konten media sosial dengan identitas visual yang terjaga dari satu materi ke materi lain.',
    points: ['Logo & identitas visual', 'Poster, banner & feed media sosial', 'Thumbnail & materi event'] },
  { id: 'photo', title: 'Photo Editing', color: '#e08a2e', tag: 'PHOTO · BEFORE / AFTER', tools: ['photoshop', 'lightroom'],
    text: 'Mengolah foto agar punya karakter: koreksi eksposur dan warna, retouching, penyesuaian komposisi, sampai finishing siap untuk publikasi digital maupun cetak.',
    points: ['Koreksi warna & color grading', 'Retouching & penyesuaian detail', 'Batch editing untuk rangkaian foto'] },
  { id: 'motion', title: 'Motion Graphics', color: '#22c9a0', tag: 'MOTION · KEYFRAMES', tools: ['after-effects', 'alight-motion'],
    text: 'Menghidupkan teks, logo, dan elemen visual lewat animasi: intro dan outro, lower third, transisi, sampai animasi infografis. Memakai keyframe dan easing agar gerakan terasa halus, ritmenya pas dengan musik, dan mendukung cerita videonya.',
    points: ['Intro, outro & lower third', 'Animasi teks, logo & infografis', 'Transisi kustom & sinkron musik'] }
];
CLIPS.forEach(c => { c.tools.forEach(t => { if (!SOFT[t]) throw new Error('software tidak dikenal: ' + t); }); });
const TOTAL = CLIPS.length * CLIP_SEC;

/* ---------- helper animasi ---------- */
const clamp01 = x => Math.min(1, Math.max(0, x));
const seg = (k, a, b) => clamp01((k - a) / (b - a));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeIn = x => x * x * x;
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
/* masuk lalu keluar: 0 -> 1 pada [a,b], tahan, 1 -> 0 pada [c,d] */
const inOut = (k, a, b, c, d, enter = easeOut, exit = easeIn) => enter(seg(k, a, b)) * (1 - exit(seg(k, c, d)));
const place = (x, y, s = 1, r = 0) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;

/* huruf N: titik-titik garis luar + panjang kumulatif, untuk pena yang mengikuti garis */
const N_PTS = [[112, 150], [112, 50], [138, 50], [176, 112], [176, 50], [202, 50], [202, 150], [176, 150], [138, 88], [138, 150], [112, 150]];
const N_PATH = 'M112 150V50H138L176 112V50H202V150H176L138 88V150Z';
const N_CUM = N_PTS.reduce((acc, p, i) => { if (i) acc.push(acc[i - 1] + Math.hypot(p[0] - N_PTS[i - 1][0], p[1] - N_PTS[i - 1][1])); else acc.push(0); return acc; }, []);
const N_LEN = N_CUM[N_CUM.length - 1];
const nPoint = u => {
  const d = clamp01(u) * N_LEN;
  let i = 1; while (i < N_CUM.length - 1 && N_CUM[i] < d) i++;
  const f = (d - N_CUM[i - 1]) / (N_CUM[i] - N_CUM[i - 1] || 1);
  return [N_PTS[i - 1][0] + (N_PTS[i][0] - N_PTS[i - 1][0]) * f, N_PTS[i - 1][1] + (N_PTS[i][1] - N_PTS[i - 1][1]) * f];
};

/* ---------- adegan di viewer (SVG, bergerak mengikuti waktu t) ---------- */
function Scene({ id, t }) {
  const k = (((t % CLIP_SEC) + CLIP_SEC) % CLIP_SEC) / CLIP_SEC;

  if (id === 'production') {
    const rise = easeOut(seg(k, 0, 0.6));
    const sunY = 150 - 62 * rise + Math.sin(t * 1.6) * 1.2;
    const glow = 26 + 6 * Math.sin(t * 2.2);
    const lock = seg(k, 0.45, 0.6);
    const bx = 112 + Math.sin(k * 6.28 * 1.2) * 24 * (1 - lock) + 20 * lock;
    const by = 64 + Math.cos(k * 6.28 * 1.2) * 7 * (1 - lock);
    const flap = Math.abs(Math.sin(t * 7));
    const cloud = (base, y, sp, sc) => <g transform={place(((base + t * sp) % 420) - 50, y, sc)} opacity=".55"><ellipse cx="0" cy="0" rx="26" ry="6" fill="#fff"/><ellipse cx="14" cy="-4" rx="15" ry="6" fill="#fff"/><ellipse cx="-12" cy="-3" rx="12" ry="5" fill="#fff"/></g>;
    const bird = (base, y, sp) => <g transform={place(((base + t * sp) % 380) - 30, y + Math.sin(t * 2 + base) * 4)}><path d={`M-6 0 Q-3 ${-5 * flap} 0 0 Q3 ${-5 * flap} 6 0`} stroke="#2a1f45" strokeWidth="1.4" fill="none" strokeLinecap="round"/></g>;
    return <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3f7a"/><stop offset=".55" stopColor="#e07a4a"/><stop offset="1" stopColor="#f4b36a"/></linearGradient>
        <radialGradient id="sunGlow"><stop offset="0" stopColor="#ffe8a6" stopOpacity=".95"/><stop offset="1" stopColor="#ffb86b" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="320" height="200" fill="url(#sky)"/>
      <rect width="320" height="200" fill="#ff9a5a" opacity={0.22 * rise}/>
      {cloud(20, 40, 5, 1)}{cloud(210, 62, 3, 0.8)}{cloud(120, 24, 2, 0.6)}
      <circle cx="205" cy={sunY} r={glow + 20} fill="url(#sunGlow)"/>
      <circle cx="205" cy={sunY} r="17" fill="#ffe8a6"/>
      <g transform={`translate(${-k * 34} 0)`}><polygon points="-60,200 -60,130 10,86 70,134 130,92 190,138 250,94 320,132 380,100 420,128 420,200" fill="#3a2b57"/></g>
      <g transform={`translate(${-k * 64} 0)`}><polygon points="-80,200 -80,160 -10,126 60,162 130,128 200,166 270,130 340,164 400,136 460,160 460,200" fill="#241a3c"/></g>
      {bird(40, 56, 9)}{bird(150, 40, 7)}
      <rect x={bx} y={by} width="46" height="34" fill="none" stroke={lock > 0.8 ? '#5ee27a' : '#fff'} strokeOpacity=".9" strokeWidth="1.3"/>
      <circle cx="290" cy="20" r="3.2" fill="#ff4d5a" opacity={Math.floor(t * 2) % 2 ? 0.2 : 1}/><text x="278" y="23.5" textAnchor="end" fill="#fff" fontSize="8" fontFamily="monospace" letterSpacing="1.5">REC</text>
      {[[12, 12, 1, 1], [308, 12, -1, 1], [12, 188, 1, -1], [308, 188, -1, -1]].map(([x, y, a, b], i) => <path key={i} d={`M${x} ${y + 14 * b}V${y}H${x + 14 * a}`} stroke="#fff" strokeOpacity=".8" strokeWidth="1.4" fill="none"/>)}
    </svg>;
  }

  if (id === 'editing') return <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2fd6a1"/><stop offset="1" stopColor="#7fe8c0"/></linearGradient></defs>
    <rect width="320" height="200" fill="#0b0f12"/><rect x="16" y="14" width="288" height="96" rx="6" fill="url(#eg)"/>
    <rect x="16" y="122" width="288" height="62" rx="6" fill="#10151a"/>
    {[[24, 130, 92, '#a855f7'], [150, 130, 64, '#7c5cff'], [24, 152, 70, '#3b82f6'], [102, 152, 80, '#ec6a5c'], [192, 152, 96, '#f59e0b']].map(([x, y, w, c], i) => <rect key={i} x={x} y={y} width={w} height="18" rx="3" fill={c}/>)}
    <rect x={24 + k * 270} y="124" width="2" height="58" fill="#ff4d5a"/>
  </svg>;

  if (id === 'design') {
    const draw = easeInOut(seg(k, 0.04, 0.46));
    const fill = easeOut(seg(k, 0.46, 0.64));
    const fade = 1 - easeIn(seg(k, 0.9, 1));
    const pop = 1 + 0.06 * Math.sin(Math.PI * seg(k, 0.46, 0.7));
    const tip = nPoint(draw);
    const tool = Math.min(3, Math.floor(k * 4));
    const dot = Math.floor(k * 3.2) % 3;
    return <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="nGrad" gradientTransform={`translate(${(k * 2 - 1) * 70} 0)`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffffff"/><stop offset=".5" stopColor="#c9a6ff"/><stop offset="1" stopColor="#ffffff"/></linearGradient></defs>
      <rect width="320" height="200" fill="#1a0f2e"/>
      <rect x="14" y="40" width="22" height="120" rx="8" fill="#ffffff14"/>
      {[62, 86, 110, 134].map((y, i) => <circle key={y} cx="25" cy={y} r={i === tool ? 5.5 : 4} fill={i === tool ? '#b97bff' : 'none'} stroke="#cdbdf5" strokeWidth="1.2"/>)}
      <rect x="86" y="30" width="148" height="140" fill="none" stroke="#ffffff30" strokeDasharray="4 4" strokeDashoffset={-t * 6}/>
      <g opacity={fade} transform={`translate(157 100) scale(${pop}) translate(-157 -100)`}>
        <path d={N_PATH} fill="url(#nGrad)" opacity={fill}/>
        <path d={N_PATH} pathLength="1" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={1 - 0.7 * fill}/>
        {draw < 1 && N_PTS.slice(0, -1).map(([x, y], i) => N_CUM[i] / N_LEN <= draw ? <g key={i}><rect x={x - 2.6} y={y - 2.6} width="5.2" height="5.2" fill="#1a0f2e" stroke="#b97bff" strokeWidth="1.2"/></g> : null)}
        {draw > 0 && draw < 1 && <g transform={`translate(${tip[0]} ${tip[1]})`}><circle r="9" fill="#b97bff" opacity=".25"/><path d="M0 0 L9 4 L4 6 L2 11Z" fill="#fff" transform="translate(1 1)"/></g>}
        {fill > 0.8 && <rect x="104" y="42" width="106" height="116" fill="none" stroke="#b97bff" strokeWidth="1" strokeDasharray="3 3" strokeDashoffset={-t * 8} opacity={seg(k, 0.64, 0.74)}/>}
      </g>
      {['#ffffff', '#b97bff', '#ffd166'].map((c, i) => <circle key={c} cx="290" cy={70 + i * 28} r={i === dot ? 11 : 8} fill={c} stroke={i === dot ? '#fff' : 'none'} strokeWidth="2"/>)}
    </svg>;
  }

  if (id === 'photo') { const s = 40 + 20 * Math.sin(k * 6.28); return <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b6fe0"/><stop offset=".55" stopColor="#ff9f8a"/><stop offset="1" stopColor="#ffd1a0"/></linearGradient><clipPath id="half"><rect width={`${s * 3.2}`} height="200"/></clipPath></defs>
    <rect width="320" height="200" fill="url(#ps)"/><polygon points="0,200 0,140 90,96 170,150 250,110 320,160 320,200" fill="#2d2547"/>
    <g clipPath="url(#half)" style={{ filter: 'grayscale(1) brightness(.75)' }}><rect width="320" height="200" fill="url(#ps)"/><polygon points="0,200 0,140 90,96 170,150 250,110 320,160 320,200" fill="#2d2547"/></g>
    <line x1={s * 3.2} x2={s * 3.2} y1="0" y2="200" stroke="#fff" strokeWidth="1.5"/><circle cx={s * 3.2} cy="100" r="9" fill="#fff"/>
  </svg>; }

  /* motion: semua elemen masuk lalu keluar, berulang tiap klip */
  const circ = inOut(k, 0.04, 0.2, 0.8, 0.92, backOut);
  const sq = inOut(k, 0.1, 0.28, 0.82, 0.94, backOut);
  const tri = inOut(k, 0.16, 0.34, 0.84, 0.96, backOut);
  const orbit = inOut(k, 0.06, 0.3, 0.8, 0.95);
  const lineIn = inOut(k, 0.28, 0.4, 0.82, 0.94);
  const letters = 'MOTION'.split('');
  return <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
    <rect width="320" height="200" fill="#05060a"/>
    <circle cx="160" cy="70" r={60 * orbit} fill="none" stroke="#ffffff33" strokeDasharray="3 5" strokeDashoffset={-t * 14}/>
    <g transform={place(110, 70 + Math.sin(t * 3) * 3 * circ, circ)}><circle r="19" fill="#eef0f7"/></g>
    <g transform={place(165, 70 + (1 - sq) * -50, sq, -90 * (1 - sq) + (k > 0.8 ? 90 * seg(k, 0.82, 0.94) : 0))}><rect x="-19" y="-19" width="38" height="38" rx="10" fill="#ff6b8e"/></g>
    <g transform={place(226, 72, tri, 180 * (1 - tri))}><polygon points="0,-20 22,18 -22,18" fill="#ffd166"/></g>
    {letters.map((l, i) => { const e = inOut(k, 0.26 + i * 0.03, 0.4 + i * 0.03, 0.74 + i * 0.025, 0.88 + i * 0.025, easeOut, easeInOut);
      const y = 140 + (1 - e) * 22 - (k > 0.74 ? seg(k, 0.74 + i * 0.025, 0.88 + i * 0.025) * 22 : 0);
      return <text key={i} x={160 + (i - 2.5) * 30} y={y} textAnchor="middle" fill="#fff" fontSize="26" fontWeight="800" fontFamily="Manrope,sans-serif" opacity={e}>{l}</text>; })}
    <line x1="40" x2={40 + 240 * lineIn} y1="178" y2="178" stroke="#ffffff30"/>
    {[50, 140, 190, 255].map((x, i) => { const p = inOut(k, 0.34 + i * 0.06, 0.44 + i * 0.06, 0.84, 0.94, backOut); return <g key={x} transform={place(x, 178, p, 45)}><rect x="-5" y="-5" width="10" height="10" fill="#ffd166"/></g>; })}
    <rect x={40 + k * 240} y="164" width="2" height="28" fill="#ff4d5a" opacity={lineIn}/>
  </svg>;
}

/* ---------- gelombang audio (statis) ---------- */
const WAVE = Array.from({ length: 130 }, (_, i) => 18 + 70 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.113)) + 12 * Math.abs(Math.sin(i * 2.1)));

function Editor() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const drag = useRef(false);
  const start = useRef(null);
  const tracks = useRef(null);

  useEffect(() => {
    if (!playing) return undefined;
    let raf, last = performance.now();
    const loop = now => {
      const dt = (now - last) / 1000; last = now;
      if (!drag.current && dt > 0) setT(v => (((v + dt) % TOTAL) + TOTAL) % TOTAL);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seek = clientX => {
    const r = tracks.current.getBoundingClientRect();
    const v = r.width > 0 ? ((clientX - r.left) / r.width) * TOTAL : 0;
    setT(Number.isFinite(v) ? Math.min(TOTAL - 0.01, Math.max(0, v)) : 0);
  };
  const down = e => {
    drag.current = true;
    const clip = e.target.closest('.tl-clip');
    start.current = { x: e.clientX, i: clip ? Number(clip.dataset.i) : null };
    e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX);
  };
  const move = e => { if (drag.current) seek(e.clientX); };
  const up = e => {
    drag.current = false;
    const s0 = start.current; start.current = null;
    // klik (tanpa geser) pada klip = lompat ke awal klip
    if (s0 && s0.i !== null && e.clientX !== undefined && Math.abs(e.clientX - s0.x) < 4) setT(s0.i * CLIP_SEC + 0.01);
  };

  const safeT = Number.isFinite(t) ? Math.min(TOTAL - 0.001, Math.max(0, t)) : 0;
  const idx = Math.min(CLIPS.length - 1, Math.max(0, Math.floor(safeT / CLIP_SEC)));
  const c = CLIPS[idx];
  const p = t / TOTAL;
  const tc = `00:00:${pad(Math.floor(t))}:${pad(Math.floor((t % 1) * 24))}`;
  const wave = useMemo(() => WAVE, []);

  return <div className="ed" style={{ '--c': c.color }}>
    <div className="ed-bar mono">
      <span className="ed-dots"><i/><i/><i/></span>
      <span>SEQUENCE 01 · SKILL_REEL</span>
      <span className="ed-right"><span className="ed-tc">{tc}</span>
        <button className="ed-play interactive-target" onClick={() => setPlaying(v => !v)} aria-label={playing ? 'Jeda' : 'Putar'}>{playing ? <Pause size={13}/> : <Play size={13}/>}</button></span>
    </div>

    <div className="ed-main">
      <div className="ed-view">
        <div className="ed-screen"><Scene id={c.id} t={t}/><span className="ed-pill mono"><b/>{c.tag}</span></div>
        <div className="ed-prog"><i style={{ width: ((t % CLIP_SEC) / CLIP_SEC) * 100 + '%' }}/></div>
        <div className="ed-view-foot mono"><span>{c.title.toUpperCase()}</span><span>{pad(idx + 1)} / {pad(CLIPS.length)}</span></div>
      </div>
      <div className="ed-info" key={c.id}>
        <span className="ed-clipno mono">CLIP {pad(idx + 1)} / {pad(CLIPS.length)}</span>
        <h3>{c.title}</h3>
        <p>{c.text}</p>
        <ul className="ed-points">{c.points.map(x => <li key={x}>{x}</li>)}</ul>
        <div className="ed-chips">{c.tools.length
          ? c.tools.map(id => <span className="ed-chip" key={id}><SoftIcon id={id}/>{SOFT[id].n}</span>)
          : c.chips.map(x => <span className="ed-chip" key={x}>{x}</span>)}</div>
      </div>
    </div>

    <div className="tl">
      <div className="tl-labels"><span/><span>V1</span><span>V2</span><span>A1</span></div>
      <div className="tl-tracks" ref={tracks} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="tl-ruler">{Array.from({ length: CLIPS.length + 1 }, (_, i) => <span key={i} style={{ left: `${(i / CLIPS.length) * 100}%`, transform: i === CLIPS.length ? 'translateX(-100%)' : 'none' }}>00:{pad(i * CLIP_SEC)}</span>)}</div>
        <div className="tl-clips">{CLIPS.map((x, i) => <button key={x.id} data-i={i} className={`tl-clip ${i === idx ? 'on' : ''}`} style={{ '--c': x.color }}
          onClick={() => { setT(i * CLIP_SEC + 0.01); }}><small>{pad(i + 1)}</small>{x.title}</button>)}</div>
        <div className="tl-tools">{CLIPS.map(x => <div key={x.id}>{x.tools.length ? x.tools.map(id => <SoftIcon key={id} id={id} size={18}/>) : <span>{x.track}</span>}</div>)}</div>
        <div className="tl-wave">{wave.map((h, i) => <i key={i} className={i / wave.length <= p ? 'on' : ''} style={{ height: h + '%' }}/>)}</div>
        <div className="tl-head" style={{ left: p * 100 + '%' }}/>
      </div>
    </div>
    <p className="tl-hint mono">SERET PLAYHEAD ATAU KLIK KLIP UNTUK MENJELAJAH</p>
  </div>;
}

/* ---------- logo software mengambang: klik untuk melihat kegunaannya ---------- */
const FLOAT = [
  { id: 'premiere-pro', x: 4, y: 38, s: 92 }, { id: 'photoshop', x: 19, y: 4, s: 76 }, { id: 'capcut', x: 33, y: 52, s: 84 },
  { id: 'after-effects', x: 48, y: 6, s: 96 }, { id: 'illustrator', x: 62, y: 50, s: 88 }, { id: 'alight-motion', x: 76, y: 8, s: 80 },
  { id: 'davinci-resolve', x: 87, y: 44, s: 90 }
];

function Supported() {
  const [open, setOpen] = useState(null);
  return <div className="sup">
    <small className="mono">DIDUKUNG OLEH</small>
    <p>Klik logo software untuk melihat performa saya.</p>
    <div className="float-logos">
      {FLOAT.map((f, i) => <button key={f.id} className="fl interactive-target" aria-label={SOFT[f.id].n} onClick={() => setOpen(f.id)}
        style={{ left: f.x + '%', top: f.y + '%', width: f.s, height: f.s, animationDelay: -i * 0.9 + 's' }}><SoftIcon id={f.id} size={f.s}/></button>)}
      {open && <div className="fl-pop" role="dialog" aria-label={SOFT[open].n}>
        <button className="fl-x" onClick={() => setOpen(null)} aria-label="Tutup"><X size={14}/></button>
        <span className="mono">SOFTWARE</span><h4>{SOFT[open].n}</h4><p>{SOFT[open].d}</p>
      </div>}
    </div>
  </div>;
}

export default function Toolkit() {
  return (
    <section className="section-shell section-pad tech-section" id="tech">
      <div className="section-kicker"><span>05 — TOOLKIT</span><span>TECH STACK / SOFTWARE</span></div>
      <div className="tech-head"><div><p className="eyebrow">TOOLS OF THE TRADE</p><h2>My creative<br/><em>toolkit.</em></h2></div><p className="muted">Tools yang mendukung proses kreatif dari produksi, editing, hingga final delivery.</p></div>
      <Editor/>
      <Supported/>
    </section>
  );
}
