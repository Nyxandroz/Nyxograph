import React, { useEffect, useRef } from 'react';
import GlassSurface from '../components/GlassSurface';

/* Satu "resep kaca" untuk semua: sama persis dengan tombol VIEW PROJECT. */
const GLASS = { blur: 12, brightness: 55, opacity: 0.9, backgroundOpacity: 0.08, displace: 0.5, distortionScale: -120 };

/* Pembungkus kaca generik (kartu, navbar, form, dll). Isinya diletakkan di dalam. */
export function GlassBox({ children, radius = 24, width = '100%', height = 'auto', className = '', style, glass }) {
  return <GlassSurface {...GLASS} {...glass} width={width} height={height} borderRadius={radius} className={`gs-card ${className}`} style={style}>
    {children}
  </GlassSurface>;
}

/* Kartu kaca: className/props diteruskan ke div isi, wrapClassName ke pembungkus kaca. */
export function Glass({ children, className = '', radius = 24, width = '100%', height = 'auto', wrapClassName = '', ...props }) {
  return <GlassBox radius={radius} width={width} height={height} className={wrapClassName}>
    <div className={`gs-body ${className}`} {...props}>{children}</div>
  </GlassBox>;
}

const buttonGlass = { ...GLASS, width: 'auto', height: 48, borderRadius: 99, className: 'gs-inner' };

export function GlassButton({ href, children, className = '', ...props }) {
  return <a className={`gs-link interactive-target ${className}`} href={href} {...props}>
    <GlassSurface {...buttonGlass}>{children}</GlassSurface>
  </a>;
}

/* block = tombol selebar kolom */
export function GlassSubmit({ children, block = false, className = '', ...props }) {
  return <button className={`gs-link gs-btn interactive-target ${block ? 'gs-block' : ''} ${className}`} {...props}>
    <GlassSurface {...buttonGlass} width={block ? '100%' : 'auto'}>{children}</GlassSurface>
  </button>;
}
/* Tombol fluid glass (CSS ringan, tanpa GlassSurface). Dengan href = <a>, tanpa href = <button>. */
export function FluidButton({ href, block = false, className = '', children, ...props }) {
  const cls = `fluid-btn interactive-target ${block ? 'block' : ''} ${className}`;
  return href ? <a className={cls} href={href} {...props}>{children}</a> : <button className={cls} {...props}>{children}</button>;
}
/* Pengaman error: silent = bagian yang bermasalah dilewati; tanpa silent = pesan error tampil di layar. */
export class Guard extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error('[Nyxograph] error:', err); }
  render() {
    if (!this.state.err) return this.props.children;
    if (this.props.silent) {
      /* mode dev: tampilkan penyebab di pojok layar agar mudah dilaporkan */
      return import.meta.env?.DEV && this.props.label
        ? <div className="dev-err">{this.props.label} gagal: {String(this.state.err?.message || this.state.err)}</div> : null;
    }
    return <pre style={{ color: '#ff8a8a', padding: 24, whiteSpace: 'pre-wrap', font: '13px monospace' }}>
      {'Terjadi error:\n\n' + String(this.state.err?.stack || this.state.err)}
    </pre>;
  }
}

/* Tombol "specular": tepi kaca yang menangkap cahaya; sorotannya meluncur ke arah kursor dan menguat saat kursor mendekat.
   Versi CSS ringan (tanpa WebGL) yang meniru efek Specular Button. as="span" untuk lencana non-klik. */
export function SpecularButton({ as: Tag = 'button', children, className = '', near = 260, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(hover: none)').matches) return undefined;
    const move = e => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const out = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
      el.style.setProperty('--sa', (Math.atan2(dy, dx) * 180 / Math.PI + 90).toFixed(1) + 'deg');
      el.style.setProperty('--si', (0.2 + 0.8 * Math.max(0, 1 - out / near)).toFixed(3));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [near]);
  return <Tag ref={ref} className={`spec interactive-target ${className}`} {...props}>{children}</Tag>;
}
