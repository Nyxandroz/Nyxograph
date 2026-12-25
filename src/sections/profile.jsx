import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import BlurText from '../components/BlurText';
import ShinyText from '../components/ShinyText';
import CipherText from '../shared/CipherText';

const PHOTO = '/assets/images/profile/nyx.png';

/* Ikon software di BELAKANG foto (x, y dalam %, s = ukuran px). Ganti posisi/ukuran di sini. */
const SOFTWARE_DIR = '/assets/images/software/';
const TOOLS = [
  { f: 'davinci-resolve', n: 'DaVinci Resolve', x: 6,  y: 12, s: 92 },
  { f: 'alight-motion',   n: 'Alight Motion',   x: 26, y: -2, s: 80 },
  { f: 'photoshop',       n: 'Photoshop',       x: 66, y: 2,  s: 78 },
  { f: 'premiere-pro',    n: 'Premiere Pro',    x: 68, y: 22, s: 94 },
  { f: 'after-effects',   n: 'After Effects',   x: 80, y: 40, s: 84 },
  { f: 'illustrator',     n: 'Illustrator',     x: 76, y: 56, s: 78 },
  { f: 'capcut',          n: 'CapCut',          x: -2, y: 42, s: 82 }
];

function ProfileVisual() {
  return <div className="nyx-visual">
    <div className="nyx-circle" aria-hidden="true"/>
    {TOOLS.map((k, i) => <motion.span key={k.f} className="nyx-tool" title={k.n}
      style={{ left: k.x + '%', top: k.y + '%', width: k.s, height: k.s, '--s': k.s }}
      initial={{ opacity: 0, scale: 0.2 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.5 + i * 0.14 }}>
      <i style={{ animationDelay: -i * 0.7 + 's' }}>
        <img src={`${SOFTWARE_DIR}${k.f}.png`} alt={k.n} draggable="false" onError={e => { e.currentTarget.style.visibility = 'hidden'; }}/>
      </i>
    </motion.span>)}
    <motion.img className="nyx-photo" src={PHOTO} alt="Nyxograph" draggable="false"
      onError={e => { e.currentTarget.style.visibility = 'hidden'; }}
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}/>
  </div>;
}

export default function Profile() {
  return (
    <section className="profile section-shell section-pad" id="profile">
      <div className="section-kicker"><span>01 — PROFILE</span><span>GET TO KNOW ME <ArrowDown size={13}/></span></div>
      <div className="profile-grid">
        <ProfileVisual/>
        <div className="profile-copy">
          <p className="eyebrow">HELLO, I AM</p>
          <h2><BlurText text="Nyxograph" animateBy="letters" direction="top" delay={70} stepDuration={0.3} className="bt-line"/><em><ShinyText text="Morph Nautilos." speed={3} color="#c5f36b" shineColor="#ffffff"/></em></h2>
          <p className="role-line">MULTIMEDIA CREATOR <i/> VIDEO EDITOR <i/> VISUAL STORYTELLER</p>
          <div className="copy-rule"/>
          <h3>Tentang Saya</h3>
          <CipherText as="p" text="Saya multimedia creator yang tumbuh dari kebiasaan menggambar dan mencoret ide di atas kertas. Dari sketsa-sketsa itu, saya menemukan minat pada seni visual, videografi, desain grafis, dan storytelling."/>
          <CipherText as="p" duration={1.8} text="Bagi saya visual bukan sekadar estetika, tapi cara menyampaikan ide, pesan, dan cerita yang bermakna. Setiap karya dimulai dari satu garis pertama: ide yang digambar, lalu dihidupkan."/>
          <a href="#experience" className="inline-link">EXPLORE MY JOURNEY <ArrowUpRight size={15}/></a>
        </div>
      </div>
    </section>
  );
}
