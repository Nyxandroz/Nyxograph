import React, { useState } from 'react';

/* Logo tiap kartu pengalaman. Ganti urutan/pemasangan di array `experience` bila perlu.
   Nama file "project dadakan.png" mengandung spasi, jadi di-encode (%20) di URL. */
const LOGO_DIR = '/assets/images/exsperience/';
const hide = e => { e.currentTarget.style.visibility = 'hidden'; };
const pad = n => String(n).padStart(2, '0');

const experience = [
  { org: 'KARYA LOKAL', date: '2023 — PRESENT', title: 'Support Karya Lokal', logo: 'support.png',
    text: 'Mendukung kreator dan pelaku usaha lokal lewat dokumentasi, desain, dan konten visual, agar karya mereka lebih dikenal dan dihargai.' },
  { org: 'MEDIATECH', date: 'PRESENT', title: 'Head of Videography Division', logo: 'Clapperboard.png',
    text: 'Tidak hanya terlibat dalam produksi video, tetapi juga mengembangkan standar produksi, mengoordinasi anggota, dan mendampingi proses kreatif tim media.' },
  { org: 'NYX CREATIVE STUDIO', date: '2026 — PRESENT', title: 'Founder & Multimedia Creator', logo: 'desain.png',
    text: 'NYX Creative Studio adalah ruang untuk mengembangkan ide menjadi karya visual: video editing, motion graphics, fotografi, hingga desain grafis.' },
  { org: 'MFLFEST 2026', date: '2026', title: 'Short Video Project Lead', logo: 'project dadakan.png',
    text: 'Dipercaya memimpin proyek kategori Short Video: pengembangan konsep, alur cerita, perencanaan produksi, hingga hasil akhir yang siap tayang.' }
];

/* Kartu 3D: depan = logo, klik (atau Enter/Spasi) = seluruh kotak berputar dan menampilkan deskripsi. */
function ExpCard({ e, i, flip, onToggle }) {
  const toggle = () => onToggle(i);
  const tilt = ev => {
    const r = ev.currentTarget.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
    ev.currentTarget.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
    ev.currentTarget.style.setProperty('--ry', (x * 11).toFixed(2) + 'deg');
    /* posisi kursor dalam piksel untuk Border Glow; --gxr = cermin X untuk sisi belakang kartu (yang berputar 180°) */
    ev.currentTarget.style.setProperty('--gx', ((x + 0.5) * r.width).toFixed(0) + 'px');
    ev.currentTarget.style.setProperty('--gxr', ((0.5 - x) * r.width).toFixed(0) + 'px');
    ev.currentTarget.style.setProperty('--gy', ((y + 0.5) * r.height).toFixed(0) + 'px');
    ev.currentTarget.style.setProperty('--go', '1');
  };
  const untilt = ev => { ['--rx', '--ry'].forEach(k => ev.currentTarget.style.setProperty(k, '0deg')); ev.currentTarget.style.setProperty('--go', '0'); };
  return <div className="xwrap" onPointerMove={tilt} onPointerLeave={untilt}>
    <div className="xtilt">
      <div className={`xcard interactive-target ${flip ? 'flipped' : ''}`} role="button" tabIndex={0} aria-pressed={flip}
        aria-label={`${e.title} — ${e.org}. Klik untuk ${flip ? 'kembali' : 'melihat detail'}`}
        onClick={toggle} onKeyDown={k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); toggle(); } }}>
        <div className="xface xfront">
          <div className="xtop mono"><span>{pad(i + 1)}</span><span className="xpill">{e.date}</span></div>
          <div className="xlogo"><img src={LOGO_DIR + encodeURI(e.logo)} alt="" draggable="false" onError={hide}/></div>
          <div className="xbottom"><h3>{e.title}</h3><b className="mono">{e.org}</b><span className="mono xhint">KLIK UNTUK MELIHAT DETAIL</span></div>
        </div>
        <div className="xface xback">
          <div className="xtop mono"><span>{pad(i + 1)}</span><span className="xpill">{e.date}</span></div>
          <div className="xbody"><b className="mono">{e.org}</b><h3>{e.title}</h3><p>{e.text}</p></div>
          <span className="mono xhint">KLIK UNTUK KEMBALI</span>
        </div>
      </div>
    </div>
  </div>;
}

export default function Journey() {
  /* hanya satu kartu yang terbuka: membuka kartu lain otomatis memutar kartu sebelumnya kembali */
  const [open, setOpen] = useState(null);
  const toggleCard = i => setOpen(o => (o === i ? null : i));
  return (
    <section className="section-shell section-pad" id="experience">
      <div className="section-kicker"><span>02 — JOURNEY</span><span>EXPERIENCE</span></div>
      <div className="section-heading"><div><p className="eyebrow">THE FOUNDATION</p><h2>Learning<br/>by <em>Experience.</em></h2></div><p className="muted heading-note">Perjalanan yang membentuk cara saya berpikir, bekerja, dan bercerita melalui visual. Klik kartu untuk melihat detailnya.</p></div>
      <div className="xgrid">{experience.map((e, i) => <ExpCard key={e.org} e={e} i={i} flip={open === i} onToggle={toggleCard}/>)}</div>
    </section>
  );
}
