import React from 'react';
import { Glass } from '../shared/ui';

const skills = [
  { tag: 'VIDEO', label: 'POST-PRODUCTION', title: 'Video Editing',
    text: 'Merangkai footage menjadi cerita yang enak ditonton melalui cutting, pacing, sound design, subtitle, dan color grading.', chips: ['Premiere Pro', 'CapCut', 'DaVinci Resolve'] },
  { tag: 'DESIGN', label: 'VISUAL IDENTITY', title: 'Graphic Design',
    text: 'Membuat materi visual yang jelas dan konsisten: logo, poster, banner, thumbnail, hingga konten media sosial.', chips: ['Illustrator', 'Layout', 'Visual Identity'] },
  { tag: 'PHOTO', label: 'RETOUCHING', title: 'Photo Editing',
    text: 'Mengolah foto melalui koreksi eksposur dan warna, retouching, penyesuaian komposisi, dan finishing.', chips: ['Photoshop', 'Color Grading', 'Retouching'] },
  { tag: 'MOTION', label: 'ANIMATION', title: 'Motion Graphics',
    text: 'Menghidupkan teks, logo, dan elemen visual lewat animasi, lower third, transisi, serta infografis.', chips: ['After Effects', 'Alight Motion', 'Animation'] }
];

export default function Capabilities() {
  return (
    <section className="section-shell section-pad" id="skills">
      <div className="section-kicker"><span>03 — CAPABILITIES</span><span>SKILLS & SOFTWARE</span></div>
      <div className="section-heading"><div><p className="eyebrow">WHAT I DO</p><h2>Crafting with<br/><em>intention.</em></h2></div><p className="muted heading-note">Setiap detail punya peran. Dari konsep hingga final render, saya fokus pada visual yang menyampaikan pesan.</p></div>
      <div className="craft-grid">{skills.map((s, i) => <Glass key={s.title} wrapClassName="craft-cell" className="craft-card">
        <div className="craft-top mono"><span>#{i + 1}</span><span className="craft-date">{s.tag}</span></div>
        <p className="craft-org mono">{s.label}</p>
        <h3>{s.title}</h3>
        <p className="craft-text">{s.text}</p>
        <div className="chips">{s.chips.map(c => <span key={c}>{c}</span>)}</div>
      </Glass>)}</div>
    </section>
  );
}
