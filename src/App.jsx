import React, { useEffect, useState } from 'react';
import { TargetCursor, PillNav, Footer } from './shared/navigation';
import { Guard } from './shared/ui';
import { initSounds } from './shared/sound';
import { initFluid } from './shared/fluid';
import { useReveal } from './shared/useReveal';
import PatternWaves from './components/PatternWaves';
import Loader from './sections/loader';
import Ideas from './sections/ideas';
import Profile from './sections/profile';
import Journey from './sections/journey';
import Capabilities from './sections/capabilities';
import Selected from './sections/selected';
import Toolkit from './sections/toolkit';
import Soundtrack from './sections/soundtrack';
import Contact from './sections/contact';

export default function App() {
  const [loading, setLoading] = useState(true);
  useEffect(() => initFluid(), []);
  useEffect(() => initSounds(), []);
  useReveal(!loading);
  return <>
    {loading && <Loader onDone={() => setLoading(false)}/>}
    {/* Latar belakang semua section: React Bits Pattern Waves (preset lines) */}
    {/* filter ambang alpha: dipakai GooeyNav agar efek goo tidak butuh kotak hitam + blend-mode (yang tampak abu-abu di atas kaca) */}
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><filter id="goo-thr"><feColorMatrix in="SourceGraphic" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/></filter></defs></svg>
    <div className="site-bg" aria-hidden="true">
      <Guard silent label="Pattern Waves"><PatternWaves preset="lines" pattern="line" spacing={12} markSize={0.45} depth={0.9} shine={0.6} speed={0.3} color="#83f2ff" scale={1.05} fade="none"/></Guard>
    </div>
    <Guard silent><TargetCursor/></Guard>
    <PillNav/>
    <main>
      <Ideas/>
      <Profile/>
      <Journey/>
      <Capabilities/>
      <Selected/>
      <Toolkit/>
      <Soundtrack/>
      <Contact/>
    </main>
    <Footer/>
  </>;
}
