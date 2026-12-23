import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { FluidButton } from '../shared/ui';
import { LYRICS } from '../data/lyrics';
import { fetchLyrics } from '../shared/lyrics';

/* Cover: /assets/images/cover/<nama file>. Audio penuh: /assets/audio/<nama cover>.mp3 (atau field `audio`).
   duration (detik) dipakai untuk memilih lirik versi rekaman yang sama.
   Opsional untuk pencarian lirik: q (kata kunci), titleMatch, artistMatch (null = abaikan artis). */
const COVER_DIR = '/assets/images/cover/';
const AUDIO_DIR = '/assets/audio/';
const TRACKS = [
  { id: 'koi-nante-shinai', title: 'Koi nante Shinai', artist: 'YUI', cover: 'Koi nante Shinai - YUI.jpg', url: 'https://open.spotify.com/intl-id/track/2GU85vhIa7EGUt5mDNLHK6', duration: 273.4 },
  { id: 'chiisana-koi-no-uta', title: 'Chiisana Koi no Uta', artist: 'MONGOL800', cover: 'Chiisana Koi no Uta - MONGOL800.jpg', url: 'https://open.spotify.com/intl-id/track/3SXfZZa7CZnhKwd6vJyW3Q', duration: 283.9 },
  { id: 'memories', title: 'Memories', artist: 'Maki Otsuki', cover: 'Memories - Maki Otsuki.jpg', url: 'https://open.spotify.com/intl-id/track/12MSmLSGPWulxOPvYBy5Ss', duration: 265.8 },
  { id: 'coffee', title: 'Coffee', artist: 'Beabadoobee', cover: 'Coffee - Beabadoobee.jpg', url: 'https://open.spotify.com/intl-id/track/429NtPmr12aypzFH3FkN9l', duration: 126.9 },
  { id: 'stan', title: 'Stan', artist: 'Eminem', cover: 'Stan - Eminem.jpg', url: 'https://open.spotify.com/intl-id/track/3yUcJwYu7fXAfqMj9krY6l', duration: 218.4 },
  { id: 'about-you', title: 'About You', artist: 'The 1975', cover: 'About You - The 1975.jpg', url: 'https://open.spotify.com/intl-id/track/3hEfpBHxgieRLz4t3kLNEg', duration: 326.0 },
  { id: 'take-it', title: 'Take It', artist: 'KANA-BOON', cover: 'Take It - KANA-BOON.jpg', url: 'https://open.spotify.com/intl-id/track/4K9fCsfAZmLogvDKKIRgCa', duration: 193.1 },
  { id: 'blue-bird', title: 'Blue Bird', artist: 'IKU', cover: 'Blue Bird - IKU.jpg', url: 'https://open.spotify.com/intl-id/track/1bEnIDpwKsyhDauHVoMz6t', q: 'Blue Bird Ikimonogakari', artistMatch: 'ikimono', duration: 100.3 },
  { id: 'suzume', title: 'Suzume', artist: 'Radwimps', cover: 'suzume - Radwimps.jpg', url: 'https://open.spotify.com/intl-id/track/1n1y2kFPISpF9WGD3JaFo5', duration: 236.4 },
  { id: '365-nichi', title: '365 Nichi no Kamihikouki ryuu hikaru', artist: 'SUPER BEAVER', cover: '365 Nichi no Kamihikouki ryuu hikaru - SUPER BEAVER.jpg', url: 'https://open.spotify.com/intl-id/track/0JncJnMiDjLpeYURyhFgch', q: '365 Nichi no Kamihikouki', titleMatch: 'kamihikouki', artistMatch: null, duration: 283.4 },
  /* Lagu sendiri: belum ada link Spotify. Jika file cover belum ada, cover otomatis dibuat dari kode. Lirik: taruh public/assets/lyrics/bye x circus.lrc */
  { id: 'bye-x-circus', title: 'bye x circus', artist: 'NYX', cover: 'bye x circus.jpg', audio: 'bye x circus', url: null, q: 'bye x circus', artistMatch: null, duration: 200.1 }
];
const PLAYLIST = 'https://open.spotify.com/playlist/3XXwLc91K6JYhtotQO98S4';

/* Posisi sel di grid 5 x 3: 10 sel cincin + 1 sel panggung (tengah) = 11 lagu. */
const RING = [[2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [4, 2], [5, 2], [2, 3], [3, 3], [4, 3]];
const STAGE = [3, 2];
const audioBase = t => t.audio || t.cover.replace(/\.[^.]+$/, '');
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const placeholderCover = t => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#27475a"/><stop offset="1" stop-color="#0c1016"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="100" cy="82" r="30" fill="none" stroke="#83f2ff" stroke-opacity=".6" stroke-width="2"/><text x="100" y="147" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#e8ebed">${esc(t.title)}</text><text x="100" y="168" text-anchor="middle" font-family="monospace" font-size="8" letter-spacing="3" fill="#83f2ff">NYX</text></svg>`);
const coverOf = t => (t.cover ? COVER_DIR + encodeURI(t.cover) : placeholderCover(t));
const hide = e => { e.currentTarget.style.visibility = 'hidden'; };
/* cover gagal dimuat -> pakai cover otomatis (sekali saja) */
const coverFallback = t => e => { const el = e.currentTarget; if (el.dataset.fb) { el.style.visibility = 'hidden'; return; } el.dataset.fb = '1'; el.src = placeholderCover(t); };
const fmt = s => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
const clamp01 = x => Math.min(1, Math.max(0, x));
const wordsOf = line => String(line).split(/\s+/).filter(Boolean);

export default function Soundtrack() {
  /* slot[id] = indeks RING, atau 'stage'. Lagu pertama di panggung. */
  const [slot, setSlot] = useState(() => Object.fromEntries(TRACKS.map((t, i) => [t.id, i === 0 ? 'stage' : i - 1])));
  const stageId = Object.keys(slot).find(k => slot[k] === 'stage');
  const cur = TRACKS.find(t => t.id === stageId);
  const curIndex = TRACKS.indexOf(cur);

  /* ---------- audio: file lokal (lagu penuh) -> pratinjau iTunes -> tidak tersedia ---------- */
  const audioRef = useRef(null);
  const wantPlay = useRef(false);
  const [src, setSrc] = useState({ status: 'loading', mode: null });
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState({ t: 0, d: 0 });

  useEffect(() => {
    const a = audioRef.current;
    const on = () => setPlaying(true), off = () => setPlaying(false);
    const time = () => setProg({ t: a.currentTime, d: a.duration || 0 });
    const ended = () => { wantPlay.current = false; setPlaying(false); };
    const meta = () => {
      time();
      if (!a.getAttribute('src')) return;
      setSrc({ status: 'ready', mode: 'full' });
      if (wantPlay.current) a.play().catch(() => { wantPlay.current = false; });
    };
    const err = () => { if (a.getAttribute('src')) setSrc({ status: 'none', mode: null }); };   // file mp3 tidak ada / tidak bisa diputar
    a.addEventListener('play', on); a.addEventListener('pause', off); a.addEventListener('ended', ended);
    a.addEventListener('timeupdate', time); a.addEventListener('loadedmetadata', meta); a.addEventListener('error', err);
    return () => { a.removeEventListener('play', on); a.removeEventListener('pause', off); a.removeEventListener('ended', ended); a.removeEventListener('timeupdate', time); a.removeEventListener('loadedmetadata', meta); a.removeEventListener('error', err); };
  }, []);

  useEffect(() => {
    const a = audioRef.current;
    a.pause(); a.removeAttribute('src'); a.load();
    setProg({ t: 0, d: 0 }); setPlaying(false); setSrc({ status: 'loading', mode: null });
    a.src = AUDIO_DIR + encodeURI(audioBase(cur)) + '.mp3';
    a.load();
  }, [stageId]);

  const select = id => { if (id !== stageId) setSlot(s => ({ ...s, [id]: 'stage', [stageId]: s[id] })); };
  const step = d => select(TRACKS[(curIndex + d + TRACKS.length) % TRACKS.length].id);
  const emptySlots = RING.map((_, i) => i).filter(i => !Object.values(slot).includes(i));

  const toggle = () => {
    const a = audioRef.current;
    if (src.status === 'none') { if (cur.url) window.open(cur.url, '_blank', 'noopener'); return; }
    if (src.status !== 'ready') { wantPlay.current = true; return; }      // sumber masih dimuat: mulai otomatis begitu siap
    if (a.paused) { wantPlay.current = true; a.play().catch(() => { wantPlay.current = false; }); } else { wantPlay.current = false; a.pause(); }
  };
  const seek = e => {
    const a = audioRef.current; if (!a || !a.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = clamp01((e.clientX - r.left) / r.width) * a.duration;
  };
  const loading = src.status === 'loading';
  const showPause = playing || (loading && wantPlay.current);

  /* ---------- lirik: 3 baris, baris tengah = baris yang sedang dinyanyikan; kata menyala satu per satu (seperti subtitel lagu) ---------- */
  const [lyr, setLyr] = useState({ status: 'loading', data: null });
  useEffect(() => {
    let alive = true;
    const local = LYRICS[cur.id];
    if (local && local.length) { setLyr({ status: 'ok', data: { synced: null, plain: local, source: null } }); return undefined; }
    setLyr({ status: 'loading', data: null });
    fetchLyrics({ ...cur, lrc: audioBase(cur) }).then(d => alive && setLyr(d ? { status: 'ok', data: d } : { status: 'none', data: null }));
    return () => { alive = false; };
  }, [stageId]);

  const exact = lyr.data?.synced || null;
  const plain = lyr.data?.plain || null;
  const dur = prog.d || cur.duration;
  /* lirik tanpa waktu (lyrics.ovh / data manual): waktu per baris DIPERKIRAKAN, tersebar merata di sepanjang lagu */
  const synced = useMemo(() => {
    if (exact) return exact;
    if (plain && plain.length > 1 && dur) return plain.map((line, i) => ({ t: (0.06 + 0.86 * i / (plain.length - 1)) * dur * 1000, line }));
    return null;
  }, [exact, plain, dur]);
  const estimated = !exact && !!synced;
  const syncOn = !!synced && src.mode === 'full';
  const [idx, setIdx] = useState(-1);                       // indeks baris tengah
  const nowRef = useRef(null);
  useEffect(() => { setIdx(-1); }, [stageId, lyr.status]);

  useEffect(() => {
    if (!syncOn) return undefined;
    const find = ms => { let lo = 0, hi = synced.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (synced[m].t <= ms) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
    let raf;
    const loop = () => {
      const a = audioRef.current;
      if (a) {
        const ms = a.currentTime * 1000, i = find(ms);
        setIdx(p => (p === i ? p : i));
        const el = nowRef.current;
        if (el && i >= 0) {
          /* timing per kata: durasi baris dibagi sesuai panjang kata (LRCLIB hanya punya waktu per baris) */
          const t0 = synced[i].t, t1 = i + 1 < synced.length ? synced[i + 1].t : t0 + 5000;
          const p = (ms - t0) / Math.max(600, Math.min(t1 - t0, 9000));
          const spans = el.querySelectorAll('.w');
          let total = 0; spans.forEach(sp => { total += Number(sp.dataset.w); });
          let acc = 0;
          spans.forEach(sp => {
            const w = Number(sp.dataset.w), s0 = acc / total; acc += w;
            const f = clamp01((p - s0) / (acc / total - s0)).toFixed(2);
            if (sp._f !== f) { sp._f = f; sp.style.setProperty('--f', f); }
          });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [syncOn, synced]);

  const lines = syncOn ? synced.map(x => x.line) : (plain || []);
  const line = i => (i >= 0 && i < lines.length ? lines[i] : '\u00A0');
  const modeLabel = src.status === 'loading' ? 'MEMUAT AUDIO…'
    : src.mode === 'full' ? 'LAGU PENUH'
    : cur.url ? 'FILE AUDIO TIDAK DITEMUKAN — BUKA DI SPOTIFY' : 'FILE AUDIO TIDAK DITEMUKAN';
  const lyricNote = lyr.status !== 'ok' ? '' : !syncOn ? 'LIRIK TERSINKRON SAAT LAGU DIPUTAR'
    : estimated ? 'PERKIRAAN SINKRON (LIRIK TANPA WAKTU)'
    : ((lyr.data.durDiff ?? 0) > 12 ? 'SINKRON OTOMATIS (DURASI VERSI LIRIK BERBEDA, MUNGKIN MELESET)' : 'SINKRON OTOMATIS');

  return <section className="section-shell section-pad" id="music">
    <div className="section-kicker"><span>06 — SOUNDTRACK</span><span>NOW ON REPEAT</span></div>
    <div className="music-card">
      <div className="music-copy">
        <p className="eyebrow"><Music2 size={13} style={{ verticalAlign: '-2px' }}/> MUSIC</p>
        <h2>A little music.<br/><em>A lot of ideas.</em></h2>
        <p className="muted">Musik yang menemani proses saya mengubah ide menjadi sesuatu yang nyata. Pilih cover, tekan play, dan dengarkan langsung di sini.</p>
                <FluidButton href={PLAYLIST} target="_blank" rel="noreferrer">Daily Rotation di Spotify <ArrowUpRight size={15}/></FluidButton>
      </div>

      <div className="mz">
        <div className="mz-grid">
          {emptySlots.map(i => <div key={'e' + i} className="cv-cell" style={{ gridColumn: RING[i][0], gridRow: RING[i][1] }}><div className="cv empty"><span>♪</span></div></div>)}
          {TRACKS.map(t => {
            const stage = t.id === stageId;
            const [c, r] = stage ? STAGE : RING[slot[t.id]];
            return <motion.div layout key={t.id} className={`cv-cell ${stage ? 'is-stage' : ''}`} style={{ gridColumn: c, gridRow: r }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
              <button className="cv interactive-target" onClick={() => select(t.id)} aria-label={`${t.title}${t.artist ? ' — ' + t.artist : ''}`} aria-pressed={stage}>
                <img src={coverOf(t)} alt="" loading="lazy" decoding="async" draggable="false" onError={coverFallback(t)}/>
                <span className="cv-fallback mono">{t.artist || t.title}</span>
                {stage && <span className="cv-title"><b>{t.title}</b><small>{t.artist}</small></span>}
              </button>
            </motion.div>;
          })}
        </div>

        <div className="ly3" aria-live="polite">
          {lyr.status === 'loading' && <p className="l now dim">Memuat lirik…</p>}
          {lyr.status === 'none' && <p className="l now dim">Lirik belum ditemukan</p>}
          {lyr.status === 'ok' && (syncOn ? <>
            <p className="l prev">{idx < 0 ? '\u00A0' : line(idx - 1)}</p>
            {idx < 0
              ? <p className="l now dim">♪</p>
              : <p className="l now" key={idx + '-' + stageId} ref={nowRef}>{wordsOf(line(idx)).map((w, k) => <React.Fragment key={k}>{k > 0 && ' '}<span className="w" data-w={Math.max(2, w.length + 1)}>{w}</span></React.Fragment>)}</p>}
            <p className="l next">{idx < 0 ? line(0) : line(idx + 1)}</p>
          </> : <>
            <p className="l prev">{'\u00A0'}</p>
            <p className="l now dim">♪ Tekan play untuk lirik tersinkron</p>
            <p className="l next">{'\u00A0'}</p>
          </>)}
        </div>
        <small className="ly-note mono">{lyricNote}{lyr.data?.source && lyr.status === 'ok' ? ` · ${lyr.data.source}` : ''}</small>

        <div className="mp">
          <img src={coverOf(cur)} alt="" decoding="async" onError={coverFallback(cur)}/>
          <div className="mp-meta"><b>{cur.title}</b><small>{cur.artist || '—'}</small></div>
          <div className="mp-ctl">
            <button onClick={() => step(-1)} aria-label="Sebelumnya"><SkipBack size={15}/></button>
            <button className="mp-play" onClick={toggle} aria-label={showPause ? 'Jeda' : `Putar ${cur.title}`}>{showPause ? <Pause size={15}/> : <Play size={15}/>}</button>
            <button onClick={() => step(1)} aria-label="Berikutnya"><SkipForward size={15}/></button>
          </div>
          <div className="mp-bar" onClick={seek} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={prog.d ? Math.round((prog.t / prog.d) * 100) : 0}><i style={{ width: prog.d ? (prog.t / prog.d) * 100 + '%' : '0%' }}/></div>
          <div className="mp-time mono"><span>{fmt(prog.t)}</span><span className="mp-mode">{modeLabel}</span><span>{fmt(prog.d)}</span></div>
        </div>
        {cur.url && <a className="sp-link mono" href={cur.url} target="_blank" rel="noreferrer">BUKA LAGU PENUH DI SPOTIFY <ArrowUpRight size={11}/></a>}
        <audio ref={audioRef} preload="metadata"/>
      </div>
    </div>
  </section>;
}
