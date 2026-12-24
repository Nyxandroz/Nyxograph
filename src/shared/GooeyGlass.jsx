import React from 'react';
import GooeyNav from '../components/GooeyNav';
import { GlassBox } from './ui';

/* GooeyNav dengan latar GlassSurface.
   Kaca ditaruh SEBAGAI LAPISAN DI BELAKANG (bukan membungkus): GooeyNav memakai blend-mode + kotak hitam untuk efek goo,
   dan jika berada di dalam kaca, kotak hitam itu terlihat dan menutupi efek kacanya. */
export default function GooeyGlass({ items, wrapRef, onClickCapture, onClick, className = '', initialActiveIndex = 0 }) {
  return <div className={`gooey-shell ${className}`}>
      <GlassBox className="gooey-glass" width="100%" height="100%" radius={99} glass={{ displace: 0, backgroundOpacity: 0 }}><span/></GlassBox>
    <div className="gooey-wrap" ref={wrapRef} onClickCapture={onClickCapture} onClick={onClick}>
      <GooeyNav items={items} initialActiveIndex={initialActiveIndex} animationTime={600} particleCount={15} particleDistances={[90, 10]} particleR={100} timeVariance={300}/>
    </div>
  </div>;
}
