// Mengunduh komponen React Bits langsung dari registry-nya (tanpa git dan tanpa shadcn).
// Butuh Node 18+ dan koneksi internet. Dependensi komponen (three, gsap, dll) otomatis ditambahkan ke package.json.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const names = ['Lanyard-JS-CSS', 'GlassSurface-JS-CSS', 'TargetCursor-JS-CSS', 'GooeyNav-JS-CSS', 'PatternWaves-JS-CSS', 'BlurText-JS-CSS', 'ShinyText-JS-CSS'];
const outDir = join(process.cwd(), 'src', 'components');
const pkgPath = join(process.cwd(), 'package.json');
await mkdir(outDir, { recursive: true });

const pkg = JSON.parse(await readFile(pkgPath, 'utf8'));
let pkgChanged = false;
const failed = [];

for (const name of names) {
  const url = `https://reactbits.dev/r/${name}.json`;
  try {
    const res = await fetch(url);
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { throw new Error(`bukan JSON (status ${res.status})`); }
    if (!Array.isArray(json.files) || !json.files.length) throw new Error('daftar file kosong');
    for (const f of json.files) {
      const file = join(outDir, basename(f.path));
      await writeFile(file, f.content, 'utf8');
      console.log('ditulis  ->', file);
    }
    for (const dep of json.dependencies || []) {
      const at = dep.lastIndexOf('@');
      const [pName, pVer] = at > 0 ? [dep.slice(0, at), dep.slice(at + 1)] : [dep, 'latest'];
      if (!pkg.dependencies?.[pName]) { pkg.dependencies = { ...pkg.dependencies, [pName]: pVer }; pkgChanged = true; console.log('  dependensi baru:', pName, pVer); }
    }
  } catch (err) {
    failed.push(name);
    console.error(`GAGAL ${name}: ${err.message}  (${url})`);
  }
}
if (pkgChanged) await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
if (failed.length) {
  console.error('\nKomponen gagal diunduh: ' + failed.join(', ') + '\nCek koneksi internet lalu jalankan lagi: npm run components');
  process.exit(1);
}
console.log('\nSelesai. Jalankan: npm install  lalu  npm run dev');
