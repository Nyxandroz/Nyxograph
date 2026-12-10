# Aset gambar

Taruh file gambar di sini (nama dan folder harus persis sama dengan di kode):

```
public/assets/images/
├── brand/
│   ├── nyx-mark.png          logo kecil: favicon tab + header + footer
│   └── nyx-logo.png          logo besar di layar loading
├── lanyard/
│   ├── front-image.png       sisi depan kartu lanyard
│   ├── back-image.png        sisi belakang kartu
│   └── band-image.png        motif tali (diulang memanjang)
├── profile/
│   └── nyx.png               foto di bagian Profile (tetap berwarna)
├── software/                 ikon software (di belakang foto profil & di kartu skills)
│   ├── illustrator.png
│   ├── after-effects.png
│   ├── premiere-pro.png
│   ├── photoshop.png
│   ├── alight-motion.png
│   ├── davinci-resolve.png
│   ├── capcut.png
│   ├── instagram.png         logo sosmed (modal project & FIND ME)
│   ├── tiktok.png
│   └── youtube.png
├── cover/                    cover lagu bagian musik (nama file persis seperti di soundtrack.jsx)
│   └── Koi nante Shinai - YUI.jpg, Stan - Eminem.jpg, ... (10 file)
├── projects/                 media Selected Works (video otomatis main saat dihover / di HP)
│   ├── 01-video1.mp4   04-video2.mp4   07-video3.mp4
│   ├── 02-motion2.mp4  03-motion3.mp4  08-motion1.mp4
│   ├── 05-photo2.jpg   06-photo1.jpg
│   └── 09-design1.jpg  10-design2.jpg
└── exsperience/              logo kartu "Learning by Experience" (nama folder memang "exsperience")
    ├── support.png           Ketua Suku
    ├── Clapperboard.png      Head of Videography Division
    ├── desain.png            Founder & Multimedia Creator
    └── project dadakan.png   Short Video Project Lead
```

Di kode, path ditulis tanpa `public`, misalnya `/assets/images/brand/nyx-mark.png`.
