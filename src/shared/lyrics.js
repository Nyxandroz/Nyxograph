/* Sumber lirik (diambil saat runtime; tidak ada lirik yang ditulis di kode ini), berurutan:
   1. file milik sendiri  /assets/lyrics/<nama audio>.lrc   (format "[mm:ss.xx] baris"; paling akurat, cocok untuk lagu karya sendiri)
   2. LRCLIB (lirik tersinkron komunitas) dengan beberapa kata kunci
   3. lyrics.ovh (lirik polos tanpa waktu; sinkronisasinya diperkirakan)
   Hasil di-cache per lagu. */
const LRCLIB = 'https://lrclib.net/api/search';
const OVH = 'https://api.lyrics.ovh/v1';
const cache = new Map();
const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

/* "[01:23.45] teks" -> [{ t: ms, line }] */
export function parseLRC(text) {
  const out = [];
  for (const raw of String(text).split('\n')) {
    const m = raw.match(/^\s*((?:\[\d+:\d+(?:[.:]\d+)?\])+)\s*(.*)$/);
    if (!m) continue;
    const line = m[2].trim();
    for (const t of m[1].matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g)) {
      const ms = Number(t[1]) * 60000 + Number(t[2]) * 1000 + (t[3] ? Math.round(parseFloat('0.' + t[3]) * 1000) : 0);
      out.push({ t: ms, line });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

/* Pilih hasil yang paling cocok. Judul harus cocok. Artis harus cocok untuk judul pendek/umum,
   kecuali durasinya nyaris sama dengan file kita (±5 dtk): itu pertanda rekaman yang sama. */
export function pickHit(list, track) {
  const title = norm(track.titleMatch || track.title);
  const artist = track.artistMatch === null ? '' : norm(track.artistMatch || track.artist);
  const strictArtist = !!artist && title.length < 12;
  const dur = Number(track.duration) || 0;
  let best = null, bestScore = -1;
  for (const h of Array.isArray(list) ? list : []) {
    if (!h.syncedLyrics && !h.plainLyrics) continue;
    const ht = norm(h.trackName), ha = norm(h.artistName);
    if (!ht || !(ht.includes(title) || title.includes(ht))) continue;
    const artistOk = !!artist && !!ha && (ha.includes(artist) || artist.includes(ha));
    const durOk = !!dur && !!h.duration && Math.abs(h.duration - dur) <= 5;
    if (strictArtist && !artistOk && !durOk) continue;
    const durScore = dur && h.duration ? Math.max(0, 3 - Math.abs(h.duration - dur) / 5) : 0;
    const score = (artistOk ? 4 : 0) + (h.syncedLyrics ? 2 : 0) + (ht === title ? 1 : 0) + durScore;
    if (score > bestScore) { best = h; bestScore = score; }
  }
  return best;
}

const cleanPlain = t => String(t).replace(/\r/g, '').split('\n').map(x => x.trim()).filter(x => x && !/^\[.*\]$/.test(x));

async function fromLocal(track) {
  if (!track.lrc) return null;
  try {
    const r = await fetch(`/assets/lyrics/${encodeURI(track.lrc)}.lrc`);
    if (!r.ok || /html/i.test(r.headers.get('content-type') || '')) return null;   // server dev mengembalikan HTML untuk file yang tidak ada
    const synced = parseLRC(await r.text());
    return synced.length ? { synced, plain: synced.map(x => x.line), source: 'FILE LRC' } : null;
  } catch { return null; }
}

async function fromLrclib(track) {
  const qs = [...new Set(track.q ? [track.q] : [`${track.title} ${track.artist}`.trim(), track.title, `${track.artist} ${track.title}`.trim()])].filter(Boolean);
  for (const q of qs) {
    try {
      const r = await fetch(`${LRCLIB}?q=${encodeURIComponent(q)}`);
      if (!r.ok) continue;
      const hit = pickHit(await r.json(), track);
      if (hit) {
        const synced = hit.syncedLyrics ? parseLRC(hit.syncedLyrics) : null;
        const plain = (hit.plainLyrics ? cleanPlain(hit.plainLyrics) : (synced || []).map(x => x.line));
        return { synced: synced && synced.length ? synced : null, plain, source: 'LRCLIB', durDiff: hit.duration && track.duration ? Math.abs(hit.duration - track.duration) : null };
      }
    } catch { /* jaringan gagal: coba kata kunci berikutnya */ }
  }
  return null;
}

async function fromOvh(track) {
  if (!track.artist) return null;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000);
    const r = await fetch(`${OVH}/${encodeURIComponent(track.artist)}/${encodeURIComponent(track.title)}`, { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const plain = cleanPlain((await r.json()).lyrics || '');
    return plain.length > 3 ? { synced: null, plain, source: 'LYRICS.OVH' } : null;
  } catch { return null; }
}

export async function fetchLyrics(track) {
  if (cache.has(track.id)) return cache.get(track.id);
  const result = (await fromLocal(track)) || (await fromLrclib(track)) || (await fromOvh(track));
  cache.set(track.id, result);
  return result;
}
