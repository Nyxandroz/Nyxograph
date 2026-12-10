import React, { useEffect, useState } from 'react';

const LOGO = '/assets/images/brand/nyx-logo.png';
const LOAD_MS = 3200;   // lama fase loading
const OPEN_MS = 1200;   // lama efek lensa membuka

const pad = (n, l = 2) => String(n).padStart(l, '0');

/* Layar loading bergaya viewfinder kamera: logo di dalam bingkai fokus yang berubah hijau saat "locked",
   timecode REC, baterai, level audio putih, progress bar, lalu lensa membuka menuju halaman. */
export default function Loader({ onDone }) {
  const [ms, setMs] = useState(0);
  const [open, setOpen] = useState(false);
  const [logoOk, setLogoOk] = useState(true);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const t0 = performance.now();
    let raf;
    const tick = now => {
      const e = Math.min(LOAD_MS, now - t0);
      setMs(e);
      if (e < LOAD_MS) raf = requestAnimationFrame(tick); else setOpen(true);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(onDone, OPEN_MS);
    return () => clearTimeout(t);
  }, [open]);

  const p = ms / LOAD_MS;
  const pct = Math.round((1 - Math.pow(1 - p, 2.2)) * 100);
  const sec = Math.floor(ms / 1000), ff = Math.floor(((ms % 1000) / 1000) * 24);
  const tc = `00:00:${pad(sec)}:${pad(ff)}`;
  const locked = pct >= 35;
  // rack focus: logo mulai buram lalu perlahan fokus tajam saat bingkai "locked"
  const focus = Math.min(1, pct / 35);
  const logoStyle = { filter: `blur(${((1 - focus) * 20).toFixed(1)}px)`, opacity: 0.3 + 0.7 * focus, transform: `scale(${(1.08 - 0.08 * focus).toFixed(3)})` };

  return <>
    <div className={`loader ${open ? 'open' : ''}`} role="status" aria-label="Loading">
      <div className="loader-ui">
        <div className="loader-top mono">
          <span className="ld-rec"><b className="rec-dot"/> REC</span>
          <span className="ld-tc">{tc}</span>
          <span className="ld-batt"><span className="batt" aria-hidden="true"><i/></span>100%</span>
        </div>

        <div className="loader-stage">
          <div className={`focus-frame ${locked ? 'locked' : ''}`}>
            <i/><i/><i/><i/>
            {logoOk ? <img src={LOGO} alt="Nyxograph" style={logoStyle} onError={() => setLogoOk(false)}/> : <b className="ld-fallback" style={logoStyle}>NYXOGRAPH</b>}
          </div>
        </div>

        <div className="loader-bottom mono">
          <div className="ld-meter-row">
            <span className={`ld-meter ${pct >= 20 ? 'on' : ''}`} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--d': i }}/>)}</span>
          </div>
          <div className="ld-bar"><i style={{ width: pct + '%' }}/></div>
          <div className="ld-hud">
            <span>ISO 400</span><span>F2.8</span><span>1/50</span><span>AWB 5600K</span>
            <span className="ld-pct">{pad(pct, 3)}%</span>
          </div>
        </div>
      </div>
    </div>
    {open && <div className="lens-ring" aria-hidden="true"/>}
  </>;
}
