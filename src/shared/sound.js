/* Efek suara: klik (/assets/sound/click.mp3) dan mengetik per huruf (/assets/sound/ketik.mp3).
   File suara ditaruh di public/assets/sound/. Bila file tidak ada, tidak terjadi apa-apa. */
const SRC = { click: '/assets/sound/click.mp3', type: '/assets/sound/ketik.mp3' };
const VOLUME = { click: 0.5, type: 0.35 };
const MIN_GAP = { click: 45, type: 30 };   // ms, mencegah suara menumpuk berlebihan
const base = {};
const last = {};

const get = name => base[name] || (base[name] = Object.assign(new Audio(SRC[name]), { preload: 'auto' }));

function playSound(name) {
  const now = performance.now();
  if (now - (last[name] || 0) < MIN_GAP[name]) return;
  last[name] = now;
  try {
    const a = get(name).cloneNode();   // clone agar bisa tumpang tindih
    a.volume = VOLUME[name];
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  } catch { /* browser menolak: abaikan */ }
}

const TYPING = 'input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, [contenteditable=true]';

export function initSounds() {
  const onClick = e => { if (e.isTrusted) playSound('click'); };   // klik buatan (programatik) tidak berbunyi
  const onKey = e => {
    const t = e.target;
    if (!(t instanceof Element) || !t.matches(TYPING) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') playSound('type');
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKey, true);
  get('click'); get('type');   // prapemuatan
  return () => { document.removeEventListener('click', onClick, true); document.removeEventListener('keydown', onKey, true); };
}
