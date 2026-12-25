/* Pemutar MP3: semua orang boleh memutar, hanya admin yang boleh mengunggah/menghapus */
Object.assign(TEKS.id, { galatMusik: 'Pemutar: {0}' });
Object.assign(TEKS.en, { galatMusik: 'Player: {0}' });
const MAKS_MP3 = 8 * 1024 * 1024;
let lagu = [], urut = -1, sandiAdmin = '', gudang = new Map();
const audio = new Audio(); audio.preload = 'none';

const waktu = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
const bacaBase64 = b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

function gambarLagu() {
  $('mDaftar').innerHTML = lagu.map((l, i) => `<div class="lagu${i === urut ? ' main' : ''}"><button type="button" class="judul" data-putar="${i}">${i === urut && !audio.paused ? '&#9654; ' : ''}${esc(l.judul)}</button><span class="kecil">${l.kb} KB</span>${sandiAdmin ? `<button type="button" class="hapus" data-hapus="${l.id}">${t('hapusAnak')}</button>` : ''}</div>`).join('') || `<p class="kecil">${t('belumLagu')}</p>`;
  $('mPlay').innerHTML = audio.paused ? '&#9654;' : '&#10074;&#10074;';
}
async function muatDaftarLagu() {
  try { lagu = (await api({ aksi: 'lagu_daftar' })).lagu; urut = Math.min(urut, lagu.length - 1); gambarLagu(); }
  catch (err) { $('mDaftar').innerHTML = `<p class="kecil">${esc(terjemah(err.message))}</p>`; }
}
async function putar(i) {
  if (i < 0 || i >= lagu.length) return;
  urut = i; const l = lagu[i];
  $('mJudul').textContent = l.judul; $('mStatus').textContent = t('memuatLagu'); gambarLagu();
  try {
    let url = gudang.get(l.id);
    if (!url) {
      const r = await api({ aksi: 'lagu_ambil', id: l.id });
      if (urut !== i) return; // pengguna sudah pindah lagu
      url = URL.createObjectURL(new Blob([bacaBase64(r.data)], { type: 'audio/mpeg' }));
      gudang.set(l.id, url);
      if (gudang.size > 4) { const [k, v] = gudang.entries().next().value; if (v !== url) { URL.revokeObjectURL(v); gudang.delete(k); } }
    }
    audio.src = url; await audio.play(); $('mStatus').textContent = '';
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: l.judul, artist: 'SD Negeri 024 Galang' });
  } catch (err) { $('mStatus').textContent = t('galatMusik', terjemah(err.message)); }
  gambarLagu();
}
audio.onended = () => putar(urut + 1 < lagu.length ? urut + 1 : 0);
audio.onplay = audio.onpause = gambarLagu;
audio.ontimeupdate = () => { $('mNow').textContent = waktu(audio.currentTime); if (audio.duration) $('mSeek').value = Math.round(audio.currentTime / audio.duration * 1000); };
audio.onloadedmetadata = () => $('mDur').textContent = waktu(audio.duration);
$('mSeek').oninput = () => { if (audio.duration) audio.currentTime = $('mSeek').value / 1000 * audio.duration; };
$('mPlay').onclick = () => { if (urut < 0) putar(0); else if (audio.paused) audio.play(); else audio.pause(); };
$('mNext').onclick = () => lagu.length && putar((urut + 1) % lagu.length);
$('mPrev').onclick = () => lagu.length && putar((urut - 1 + lagu.length) % lagu.length);
$('mDaftar').onclick = async e => {
  const p = e.target.closest('[data-putar]'), h = e.target.closest('[data-hapus]');
  if (p) return putar(Number(p.dataset.putar));
  if (!h || !confirm(t('hapusLaguTanya'))) return;
  try {
    await api({ aksi: 'lagu_hapus', sandiAdmin, id: h.dataset.hapus });
    gudang.delete(h.dataset.hapus); pesan(t('laguHapusOk')); await muatDaftarLagu();
  } catch (err) { pesan(terjemah(err.message)); }
};

$('bMusik').onclick = () => { bukaMenu(false); $('panelMusik').hidden = false; muatDaftarLagu(); };
$('bTutupMusik').onclick = () => {
  $('panelMusik').hidden = true;
  sandiAdmin = ''; $('fAdmin').hidden = false; $('fUnggahLagu').hidden = true; $('sandiAdmin').value = ''; $('mAdmin').open = false;
  gambarLagu(); // buang tombol hapus milik admin
};
$('fAdmin').onsubmit = async e => {
  e.preventDefault();
  const tombol = e.submitter; tombol.disabled = true;
  try {
    await api({ aksi: 'admin_cek', sandiAdmin: $('sandiAdmin').value });
    sandiAdmin = $('sandiAdmin').value; $('sandiAdmin').value = '';
    $('fAdmin').hidden = true; $('fUnggahLagu').hidden = false; gambarLagu(); pesan(t('adminDibuka'));
  } catch (err) { pesan(terjemah(err.message)); }
  tombol.disabled = false;
};
$('lFile').onchange = () => {
  const f = $('lFile').files[0];
  if (f && !$('lJudul').value) $('lJudul').value = f.name.replace(/\.mp3$/i, '').slice(0, 80);
};
$('fUnggahLagu').onsubmit = async e => {
  e.preventDefault();
  const f = $('lFile').files[0];
  if (!f || !/\.mp3$/i.test(f.name) || f.size > MAKS_MP3) return pesan(t('bukanMp3'));
  $('bUnggahLagu').disabled = true;
  try {
    const data = await new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = gagal; r.readAsDataURL(f); });
    await api({ aksi: 'lagu_unggah', sandiAdmin, judul: $('lJudul').value.trim(), data });
    $('fUnggahLagu').reset(); pesan(t('laguOk')); await muatDaftarLagu();
  } catch (err) { pesan(terjemah(err.message)); }
  $('bUnggahLagu').disabled = false;
};
addEventListener('bahasa', gambarLagu);
terapkan();
