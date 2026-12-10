# Nyxograph — Portfolio

Website portfolio React + Vite (dark cinematic, GlassSurface, Lanyard 3D, loader viewfinder).

## Menjalankan
Prasyarat: Node.js LTS. Jalankan di folder yang berisi `package.json`:
```bash
npm install
npm run components   # unduh Lanyard, GlassSurface, TargetCursor, GooeyNav, PatternWaves dari React Bits (tanpa git/shadcn)
npm install          # lagi, agar dependensi komponen (three, gsap) terpasang
npm run dev
```
Jika PowerShell memblokir `npm`, pakai `npm.cmd`, atau jalankan sekali:
`Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

Build produksi: `npm run build` lalu `npm run preview`.

## Struktur
```
index.html                  judul tab "Nyxograph" + favicon
vite.config.js
scripts/get-components.mjs  pengunduh komponen React Bits -> src/components/
public/assets/images/       gambar (lihat public/assets/README.md)
src/
├── main.jsx                entry
├── App.jsx                 menyusun semua bagian
├── style.css
├── components/             (hasil unduhan) Lanyard, GlassSurface, TargetCursor, GooeyNav, PatternWaves, BlurText, ShinyText
├── data/lyrics.js          lirik manual per lagu (opsional)
├── shared/
│   ├── ui.jsx              Glass, GlassButton, GlassSubmit, Guard
│   └── navigation.jsx      Brand, TargetCursor, PillNav, Footer
└── sections/
    ├── loader.jsx          layar loading viewfinder
    ├── ideas.jsx           hero "Ideas into Visual Stories" + Lanyard
    ├── profile.jsx         profil + foto & lencana software
    ├── journey.jsx         Learning by Experience (4 kartu 3D: depan logo, klik = berputar)
    ├── capabilities.jsx    Crafting with intention (4 kartu deskripsi)
    ├── selected.jsx        Selected Works: papan kartu bisa digeser + Rapikan/Acak + detail
    ├── toolkit.jsx         My creative toolkit: editor timeline + logo software
    ├── soundtrack.jsx      A little music: grid cover + lirik + pemutar mini
    ├── soundtrack.jsx      A little music
    └── contact.jsx         hubungi, find me, komentar
```

## Personalisasi
- Gambar: lihat `public/assets/README.md`.
- Lanyard (`sections/ideas.jsx`): `FACES` (jarak & `fit` gambar kartu: 0 = mepet tepi, `cover`/`contain`), `LANYARD_SIZE` (PC) dan `LANYARD_SIZE_MOBILE` (HP).
- Lagu: array `TRACKS` di `sections/soundtrack.jsx`. Audio = `public/assets/audio/<nama cover>.mp3` (ekstrak `audio-lagu.zip`). Lirik, berurutan: (1) `public/assets/lyrics/<nama audio>.lrc` milik sendiri (format `[mm:ss.xx] baris`), (2) LRCLIB (dicocokkan dengan judul, artis, dan durasi), (3) lyrics.ovh (tanpa waktu, sinkron diperkirakan). `data/lyrics.js` untuk teks manual. Opsional per lagu: `q`, `titleMatch`, `artistMatch`, `duration`.
- Suara: `shared/sound.js` memakai `public/assets/sound/click.mp3` dan `ketik.mp3`.
- Teks: BlurText & ShinyText (React Bits) di hero/profil; `shared/CipherText.jsx` = efek decode buatan sendiri untuk paragraf profil.
- Animasi scroll (masuk/keluar mengikuti posisi scroll): daftar selector di `shared/useReveal.js`.
- Efek kartu (CSS ringan, tanpa WebGL): Border Glow (`.xface::before/::after`, Learning by Experience), Glare Hover (`.craft-card::before`, Crafting), tepi specular (`SpecularButton` di `shared/ui.jsx`).
- Lagu ke-11 `bye x circus` belum punya cover/artis/link: isi di array `TRACKS`.
- Latar belakang: props `PatternWaves` di `App.jsx`.
- Kursor (`shared/navigation.jsx`): props `spinDuration`, `size`, `hoverDuration`, `thickness`.
- Ikon software di profil: array `TOOLS` di `sections/profile.jsx`.
- Kartu pengalaman: array `experience` di `sections/journey.jsx`; kartu skill: array `skills` di `sections/capabilities.jsx`.
- Selected Works: array `projects` di `sections/selected.jsx` (nama file media, warna `accent`, deskripsi). Link sosial di `shared/socials.js`.
- Toolkit: array `CLIPS` (teks, butir, software) dan `SOFT` (deskripsi popup) di `sections/toolkit.jsx`.
- Loader (`sections/loader.jsx`): `LOAD_MS` lama loading, `OPEN_MS` lama efek lensa.

## Catatan teknis
- Warna dasar halaman dipegang `:root`; `body` sengaja `transparent` supaya lapisan `.site-bg` (Pattern Waves) tidak tertutup.
- GooeyNav memakai filter SVG `#goo-thr` (didefinisikan di `App.jsx`) sebagai pengganti kotak hitam + blend-mode bawaannya, agar kaca di belakangnya tidak tertutup.
