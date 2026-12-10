import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import ReactBitsTargetCursor from '../components/TargetCursor';
import GooeyGlass from './GooeyGlass';
import { GlassBox } from './ui';

const BRAND_MARK = '/assets/images/brand/nyx-mark.png';
const nav = [['Home','#home'],['Profil','#profile'],['Project','#projects'],['Music','#music'],['Contact','#contact']];

function Brand() {
  return <a className="brand" href="#home">
    <img className="brand-img" src={BRAND_MARK} alt="" onError={e => { e.currentTarget.style.display = 'none'; }}/>
    <span>NYXOGRAPH</span>
  </a>;
}

/* Kursor React Bits Target Cursor, pengaturan sesuai demo: spin 2.8s, size 43, hover 0.25s, thickness 4. */
export function TargetCursor() {
  return <ReactBitsTargetCursor
    targetSelector="a, button, input, textarea, label, .interactive-target, .cursor-target"
    spinDuration={2.8} size={43} hoverDuration={0.25} thickness={4}/>;
}

const gooeyItems = nav.map(([label, href]) => ({ label, href }));

export function PillNav() {
  const [active,setActive] = useState('#home');
  const [open,setOpen] = useState(false);
  const wrapRef = useRef(null);
  const lockUntil = useRef(0);
  const syncing = useRef(false);
  const idx = Math.max(0, nav.findIndex(([,id]) => id === active));
  const idxRef = useRef(idx); idxRef.current = idx;

  /* GooeyNav memegang state aktifnya sendiri; saat scroll berpindah section kita "mengklik" item yang sesuai agar efek goo ikut berjalan. */
  const sync = () => {
    const a = wrapRef.current?.querySelectorAll('li a')[idxRef.current];
    if (!a || a.parentElement.classList.contains('active')) return;
    syncing.current = true; a.click(); syncing.current = false;
  };
  useEffect(() => {
    const wait = lockUntil.current - Date.now();
    if (wait > 0) { const t = setTimeout(sync, wait + 40); return () => clearTimeout(t); }
    sync(); return undefined;
  }, [idx]);
  useEffect(() => {
    const onScroll = () => {
      let current = '#home';
      nav.forEach(([,id]) => { const el=document.querySelector(id); if(el && window.scrollY >= el.offsetTop-180) current=id; });
      setActive(current);
    };
    window.addEventListener('scroll',onScroll,{passive:true}); return ()=>window.removeEventListener('scroll',onScroll);
  },[]);
  return <header className="nav-wrap">
    <Brand/>
    <GlassBox className="mobile-menu-gs" width={40} height={40} radius={20}>
      <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>{open?<X/>:<Menu/>}</button>
    </GlassBox>
    <GooeyGlass className="nav-gooey" items={gooeyItems} wrapRef={wrapRef}
      onClickCapture={e => { if (syncing.current) e.preventDefault(); else lockUntil.current = Date.now() + 1300; }}
      onClick={e => { const a = e.target.closest('a'); if (a && e.defaultPrevented && !syncing.current) document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); }}/>
    <GlassBox className={`mobile-nav-gs ${open?'opened':''}`} width="100%" radius={22}>
      <nav className="mobile-nav-list">
        {nav.map(([label,id])=><a key={id} href={id} className={active===id?'active':''} onClick={()=>setOpen(false)}>{label}</a>)}
      </nav>
    </GlassBox>
    <a className="nav-availability" href="#contact"><span className="pulse-dot"/> AVAILABLE FOR PROJECTS</a>
  </header>
}

export function Footer() {
  return <footer className="footer section-shell">
    <Brand/>
    <span className="mono">DESIGNED TO TELL STORIES.</span>
    <a href="#home" className="back-top">BACK TO TOP ↑</a>
  </footer>;
}
