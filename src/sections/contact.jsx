import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ImagePlus, Mail, MessageSquare, Send, User } from 'lucide-react';
import { GlassButton, GlassSubmit } from '../shared/ui';
import { SOCIALS, SOCIAL_LOGO } from '../shared/socials';
import { supabase } from '../supabase';

const FIND_ME = [
  { key: 'instagram', name: 'Instagram', handle: '@nyxograph' },
  { key: 'tiktok', name: 'TikTok', handle: '@whatsartc' },
  { key: 'youtube', name: 'YouTube', handle: 'Channel YouTube' }
];

const ago = ts => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'baru saja';
  const m = Math.floor(s / 60); if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60); if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
};

const shrink = file => new Promise(resolve => {
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 96;
      const s = Math.max(96 / img.width, 96 / img.height);
      c.getContext('2d').drawImage(img, (96 - img.width * s) / 2, (96 - img.height * s) / 2, img.width * s, img.height * s);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(null);
    img.src = r.result;
  };
  r.onerror = () => resolve(null);
  r.readAsDataURL(file);
});

function Field({ label, icon: Icon, children }) {
  return <label className="fi"><span className="mono">{label}</span><div className="fi-box">{Icon && <Icon size={14}/>}{children}</div></label>;
}

function ContactForm() {
  const [f, setF] = useState({ nama: '', email: '', pesan: '' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = e => {
    e.preventDefault();
    const body = `Nama: ${f.nama}\nEmail: ${f.email}\n\n${f.pesan}`;
    window.location.href = `mailto:dikimiswanto@gmail.com?subject=${encodeURIComponent('Pesan dari ' + f.nama)}&body=${encodeURIComponent(body)}`;
  };
  return <form className="cc-card cc-plain" onSubmit={submit}>
    <h3 className="cc-title">Hubungi</h3>
    <p className="muted cc-sub">Ada yang mau didiskusikan? Langsung kirim pesan aja ya...</p>
    <Field label="Nama" icon={User}><input required value={f.nama} onChange={set('nama')} placeholder="Nama Anda"/></Field>
    <Field label="Email" icon={Mail}><input required type="email" value={f.email} onChange={set('email')} placeholder="Email Anda"/></Field>
    <Field label="Pesan" icon={MessageSquare}><textarea required rows="4" value={f.pesan} onChange={set('pesan')} placeholder="Pesan Anda"/></Field>
    <GlassSubmit type="submit" block><Send size={14}/> Kirim Pesan</GlassSubmit>
  </form>;
}

function FindMe() {
  return <div className="findme">
    <h4 className="mono">FIND ME</h4>
    {FIND_ME.map(s => <a key={s.key} className="soc-card cc-plain interactive-target" href={SOCIALS[s.key]} target="_blank" rel="noreferrer">
      <img src={SOCIAL_LOGO[s.key]} alt="" draggable="false" onError={e => { e.currentTarget.style.visibility = 'hidden'; }}/>
      <span><b>{s.name}</b><small>{s.handle}</small></span>
      <ArrowUpRight size={14}/>
    </a>)}
  </div>;
}

function Comments() {
  const [list, setList] = useState([]);
  const [nama, setNama] = useState(''); const [teks, setTeks] = useState('');
  const [foto, setFoto] = useState(null); const [err, setErr] = useState('');

  useEffect(() => {
    supabase.from('comments').select('*').order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setList(data.map(c => ({ id: c.id, nama: c.name, teks: c.comment, foto: c.avatar_url, ts: new Date(c.created_at).getTime() })));
      });
  }, []);

  const pick = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setErr('Ukuran file maksimal 5 MB'); e.target.value = ''; return; }
    setErr(''); setFoto(await shrink(file));
  };

  const submit = async e => {
    e.preventDefault();
    const { data, error } = await supabase.from('comments').insert({ name: nama, comment: teks, avatar_url: foto }).select().single();
    if (error) { setErr('Gagal kirim, coba lagi'); return; }
    setList([{ id: data.id, nama: data.name, teks: data.comment, foto: data.avatar_url, ts: new Date(data.created_at).getTime() }, ...list]);
    setNama(''); setTeks(''); setFoto(null); setErr('');
  };

  return <div className="cc-card cc-comments cc-plain">
    <h3 className="cc-head"><MessageSquare size={16}/> Komentar <span>({list.length})</span></h3>
    <form className="cc-form" onSubmit={submit}>
      <Field label="Nama"><input required value={nama} onChange={e => setNama(e.target.value)} placeholder="Masukkan nama kamu"/></Field>
      <Field label="Komentar"><textarea required rows="3" value={teks} onChange={e => setTeks(e.target.value)} placeholder="Tulis komentar kamu di sini..."/></Field>
      <div className="fi"><span className="mono">Foto Profil (opsional)</span>
        <label className="file-pick interactive-target"><ImagePlus size={15}/> Pilih Foto Profil<input type="file" accept="image/*" hidden onChange={pick}/></label>
        <div className="file-note">{foto && <img className="avatar" src={foto} alt="Pratinjau"/>}<small className="mono">{err || 'Ukuran file maksimal 5 MB'}</small></div>
      </div>
      <GlassSubmit type="submit" block><Send size={14}/> Kirim Komentar</GlassSubmit>
    </form>
    <ul className="comment-list">{list.map(c => <li key={c.id} className="comment-item">
      {c.foto ? <img className="avatar" src={c.foto} alt=""/> : <span className="avatar ph">{c.nama[0]?.toUpperCase()}</span>}
      <div><div className="ci-top"><b>{c.nama}</b><span className="mono">{ago(c.ts)}</span></div><p>{c.teks}</p></div>
    </li>)}</ul>
  </div>;
}

export default function Contact() {
  return (
    <section className="contact-section section-shell" id="contact">
      <div className="contact-orbit orbit-one"/><div className="contact-orbit orbit-two"/>
      <div className="section-kicker"><span>07 — CONTACT</span><span>LET'S MAKE SOMETHING MATTER</span></div>
      <div className="contact-content">
        <p className="eyebrow"><span className="pulse-dot"/> OPEN FOR COLLABORATION</p>
        <h2>Have a project<br/>in <em>mind?</em></h2>
        <p className="contact-desc">Punya ide, project, atau sekadar ingin ngobrol soal kolaborasi? Mari kita wujudkan sesuatu yang menarik bersama.</p>
        <GlassButton className="contact-cta" href={SOCIALS.instagram} target="_blank" rel="noreferrer">Hubungi Saya <ArrowUpRight size={16}/></GlassButton>
      </div>
      <div className="cc-grid">
        <div className="cc-left"><ContactForm/><FindMe/></div>
        <Comments/>
      </div>
      <div className="contact-bottom">
        <div><span className="mono">DIRECT CONTACT</span><a href="mailto:dikimiswanto@gmail.com">NYXOGRAPH <ArrowUpRight size={14}/></a></div>
        <span className="mono copyright">© 2026 NYX CREATIVE STUDIO</span>
      </div>
    </section>
  );
}