const $ = id => document.getElementById(id);
const STATUS = ['Hadir', 'Sakit', 'Izin', 'Alpa'];
let siswa = [], sesi = null, berubah = false;

const esc = t => String(t ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pesan(t) {
  $('pesan').textContent = t;
  $('pesan').style.display = 'block';
  clearTimeout(pesan.t);
  pesan.t = setTimeout(() => $('pesan').style.display = 'none', 3500);
}

async function api(data) {
  // Login contoh tetap aktif untuk latihan dan untuk peninjau Play Store
  if (!API_URL || data.sandi === 'contoh' || String(data.kode).startsWith('CONTOH')) return contoh(data);
  // text/plain supaya Apps Script tidak menolak permintaan (CORS)
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.pesan);
  return j;
}

/* ---------- Mode contoh ---------- */
const memori = {};
const contohSiswa = KELAS_SAH.flatMap(k => [1, 2, 3, 4].map(i => ({
  kelas: k, nis: k + i, nama: `Siswa Contoh ${k}-${i}`, ortu: 'Orang Tua', hp: '',
  kode: k === '5A' ? `CONTOH0${i}` : `CONTOH${k}${i}`, qr: `DEMO-${k}-${i}`
})));
function contoh(q) {
  if (q.aksi === 'ortu') {
    const s = contohSiswa.find(x => x.kode === q.kode);
    if (!s) throw new Error('Kode tidak ditemukan');
    const riwayat = Object.keys(memori).sort().reverse()
      .filter(t => memori[t][s.nis]).map(t => ({ tanggal: t, ...memori[t][s.nis] }));
    return { nama: s.nama, kelas: s.kelas, riwayat };
  }
  if (q.sandi !== 'contoh') throw new Error('Kata sandi salah');
  if (q.aksi === 'gantisandi') throw new Error('Mode contoh: kata sandi tidak bisa diubah');
  if (q.aksi === 'tambah') {
    const baru = q.siswa.filter(s => !contohSiswa.some(x => x.nis === s.nis));
    baru.forEach(s => contohSiswa.push({ ...s, hp: '', kode: 'CONTOHX' + contohSiswa.length, qr: 'DEMO-' + s.nis }));
    return { tambah: baru.length, lewati: q.siswa.length - baru.length };
  }
  if (q.aksi === 'simpan') {
    const hari = memori[q.tanggal] ||= {};
    q.data.forEach(d => hari[d.nis] = { status: d.status, ket: d.ket });
    return { jumlah: q.data.length, email: 0 };
  }
  if (q.aksi === 'scan') {
    const s = contohSiswa.find(x => x.qr === q.qr);
    if (!s) throw new Error('Kartu tidak dikenal');
    if (s.kelas !== q.kelas) throw new Error(`${s.nama} bukan siswa kelas ${q.kelas}`);
    const hari = memori[hariIni()] ||= {};
    if (hari[s.nis]?.status === 'Hadir') return { nama: s.nama, sudah: true };
    const jam = new Date().toTimeString().slice(0, 5);
    hari[s.nis] = { status: 'Hadir', ket: 'Scan QR ' + jam };
    return { nama: s.nama, jam };
  }
  return { siswa: contohSiswa.filter(s => s.kelas === q.kelas)
    .map(s => ({ ...s, status: '', ket: '', ...(memori[q.tanggal] || {})[s.nis] })) };
}

/* ---------- Guru ---------- */
function nomorWA(hp) {
  const n = String(hp).replace(/\D/g, '');
  return n.startsWith('0') ? '62' + n.slice(1) : n.startsWith('8') ? '62' + n : n;
}

function tautanWA(s, tanggal) {
  const teks = `Yth. Bapak/Ibu ${s.ortu || 'Orang Tua/Wali'}, ananda ${s.nama} tercatat ${s.status.toUpperCase()} ` +
    `pada ${tanggal}.${s.ket ? ' Keterangan: ' + s.ket + '.' : ''}\nKode pantau kehadiran: ${s.kode}\n- SD Negeri 024 Galang`;
  return `https://wa.me/${nomorWA(s.hp)}?text=${encodeURIComponent(teks)}`;
}

function gambar() {
  const hit = x => siswa.filter(s => s.status === x).length;
  const ringkas = siswa.length ? `<div class="ringkas">${STATUS.map(x => `<div><b>${hit(x)}</b>${t(x)}</div>`).join('')}</div>` : '';
  $('daftar').innerHTML = ringkas + siswa.map((s, i) => `
    <div class="kartu">
      <div class="sbaris"><span class="avatar">${esc((s.nama || '?')[0])}</span><div><b>${esc(s.nama)}</b><br><span class="kecil">${i + 1} · NIS ${esc(s.nis)}</span></div></div>
      <div class="pilih">${STATUS.map(x => `<button type="button" data-i="${i}" data-s="${x}" class="${x}${s.status === x ? ' on' : ''}">${t(x)}</button>`).join('')}</div>
      <input data-k="${i}" placeholder="${t('ket')}" maxlength="150" value="${esc(s.ket)}">
      ${s.tersimpan && s.status !== 'Hadir' ? `<a class="tombol wa" target="_blank" rel="noopener" href="${esc(tautanWA(s, sesi.tanggal))}">${t('wa')}</a>` : ''}
    </div>`).join('') || `<div class="kartu">${t('kosong')}</div>`;
  tampil();
}

function tulisJudul() {
  if (sesi) $('judul').textContent = `${t('kelas')} ${sesi.kelas} · ${sesi.tanggal}`;
}
addEventListener('bahasa', () => {
  tulisJudul();
  if (sesi) gambar();
  gambarAnak();
});

let kelas = KELAS_SAH.includes(bacaLokal('kelas')) ? bacaLokal('kelas') : '5A';
let masuk = null; // { peran: 'guru'|'ortu', sandi, guru } — hanya di memori

function bangunDD() {
  $('ddPanel').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<div class="barisK"><span class="no">${n}</span><span class="nm">${t('kelas')} ${n}</span>` +
    ['A', 'B'].map(h => `<button type="button" class="chip${kelas === n + h ? ' aktif' : ''}" data-kelas="${n}${h}" aria-pressed="${kelas === n + h}">${n}${h}</button>`).join('') + '</div>').join('');
  $('ddLen').textContent = $('ddTeks').textContent = kelas;
}
function tutupDD() { $('ddPanel').hidden = true; $('ddBtn').setAttribute('aria-expanded', 'false'); }
$('ddBtn').onclick = () => {
  const buka = $('ddPanel').hidden;
  $('ddPanel').hidden = !buka; $('ddBtn').setAttribute('aria-expanded', buka);
};
$('ddPanel').onclick = e => { const b = e.target.closest('[data-kelas]'); if (b) pilihKelas(b.dataset.kelas); };
document.addEventListener('click', e => { if (!e.target.closest('.dd')) tutupDD(); });
addEventListener('keydown', e => { if (e.key === 'Escape') tutupDD(); });
addEventListener('bahasa', bangunDD);

function pilihKelas(k) {
  tutupDD();
  if (k === kelas) return;
  if (berubah && !confirm(t('gantiKelas'))) return;
  siswa = []; sesi = null; berubah = false; tutupKamera();
  $('daftar').innerHTML = ''; $('menu').hidden = true;
  kelas = k; simpanLokal('kelas', k); bangunDD(); tampil();
  bukaDaftar();
}

async function muat(q) {
  const r = await api({ aksi: 'kelas', ...q });
  if (q.kelas !== kelas) return;
  sesi = q;
  siswa = r.siswa.map(s => ({ ...s, tersimpan: !!s.status }));
  berubah = false;
  tulisJudul();
  $('menu').hidden = false;
  $('bScan').hidden = q.tanggal !== hariIni(); // scan hanya untuk hari ini
  gambar();
}

// Muat daftar kelas terpilih (otomatis saat ganti kelas atau tanggal)
async function bukaDaftar() {
  if (!masuk || masuk.peran !== 'guru') return;
  try { tutupKamera(); await muat({ sandi: masuk.sandi, tanggal: $('tanggal').value, guru: masuk.guru, kelas }); }
  catch (err) { pesan(terjemah(err.message)); }
}
$('tanggal').onchange = () => {
  if (berubah && !confirm(t('muatUlang'))) { $('tanggal').value = sesi ? sesi.tanggal : hariIni(); return; }
  bukaDaftar();
};

$('fGuru').onsubmit = async e => {
  e.preventDefault();
  const tombol = e.submitter; tombol.disabled = true;
  try {
    const q = { sandi: $('sandi').value, tanggal: $('tanggal').value, guru: $('nama').value.trim(), kelas };
    tutupKamera();
    await muat(q);
    masuk = { peran: 'guru', sandi: q.sandi, guru: q.guru };
    simpanLokal('guru', q.guru); $('sandi').value = '';
    tampil(); bukaMenu(false);
  } catch (err) { pesan(terjemah(err.message)); }
  tombol.disabled = false;
};

/* ---------- Scan QR ---------- */
let aliran = null, arah = 'environment', sibuk = false, terakhir = '', waktuTerakhir = 0, giliran = 0;
const kanvas = document.createElement('canvas');

async function bukaKamera() {
  tutupKamera();
  const ini = giliran;
  try {
    const a = await navigator.mediaDevices.getUserMedia({ video: { facingMode: arah }, audio: false });
    if (ini !== giliran) return a.getTracks().forEach(t => t.stop());
    aliran = a;
    $('video').srcObject = a;
    await $('video').play();
    $('pemindai').hidden = false;
    document.body.classList.add('memindai');
    scrollTo(0, 0);
    $('menu').hidden = $('daftar').hidden = $('bawah').hidden = true;
    baca(ini);
  } catch (err) {
    selesaiScan();
    pesan(t('kamera'));
  }
}

function tutupKamera() {
  giliran++;
  if (aliran) aliran.getTracks().forEach(t => t.stop());
  aliran = null;
  $('pemindai').hidden = true;
  document.body.classList.remove('memindai');
  $('daftar').hidden = false;
}

function baca(ini) {
  if (ini !== giliran) return;
  const v = $('video');
  if (!sibuk && v.videoWidth) {
    const skala = Math.min(1, 640 / v.videoWidth);
    kanvas.width = v.videoWidth * skala; kanvas.height = v.videoHeight * skala;
    const c = kanvas.getContext('2d', { willReadFrequently: true });
    c.drawImage(v, 0, 0, kanvas.width, kanvas.height);
    const hasil = jsQR(c.getImageData(0, 0, kanvas.width, kanvas.height).data, kanvas.width, kanvas.height);
    if (hasil && hasil.data && (hasil.data !== terakhir || Date.now() - waktuTerakhir > 8000)) catat(hasil.data);
  }
  setTimeout(() => baca(ini), 200);
}

function tulisHasil(teks, jenis) {
  $('hasilScan').textContent = teks;
  $('hasilScan').className = jenis || '';
}

async function catat(qr) {
  sibuk = true; terakhir = qr;
  tulisHasil(t('menyimpan'));
  try {
    const r = await api({ aksi: 'scan', ...sesi, qr });
    tulisHasil(r.sudah ? t('sudah', r.nama) : t('berhasil', r.nama, r.jam), 'ok');
    navigator.vibrate?.(150);
  } catch (err) {
    tulisHasil(terjemah(err.message), 'salah');
    terakhir = ''; // boleh dicoba lagi
    await new Promise(ok => setTimeout(ok, 2000));
  }
  waktuTerakhir = Date.now(); sibuk = false;
}

async function selesaiScan() {
  tutupKamera();
  tulisHasil(t('arahkan'));
  if (!sesi) return;
  $('menu').hidden = false;
  try { await muat(sesi); } catch (err) { pesan(terjemah(err.message)); }
}

$('bScan').onclick = () => {
  if (berubah) return pesan(t('simpanDulu'));
  bukaKamera();
};
$('bBalik').onclick = () => { arah = arah === 'user' ? 'environment' : 'user'; bukaKamera(); };
$('bSelesai').onclick = selesaiScan;
document.addEventListener('visibilitychange', () => { if (document.hidden && aliran) selesaiScan(); });

/* ---------- Kartu QR ---------- */
$('bKartu').onclick = () => {
  $('kartuQR').innerHTML = siswa.map(s => {
    if (!s.qr) return `<div class="qr">${esc(s.nama)}<br>${t('tanpaQR')}</div>`;
    const q = qrcode(0, 'M'); q.addData(s.qr); q.make();
    return `<div class="qr"><img src="logo.png" alt=""><br>${q.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}<b>${esc(s.nama)}</b><br>${t('kelas')} ${esc(sesi.kelas)} · NIS ${esc(s.nis)}<br>SDN 024 Galang</div>`;
  }).join('');
  $('cetak').hidden = false; document.body.classList.add('mencetak');
};
$('bPrint').onclick = () => print();
$('bTutup').onclick = () => { $('cetak').hidden = true; document.body.classList.remove('mencetak'); };

$('daftar').onclick = e => {
  const b = e.target.closest('button[data-s]');
  if (!b) return;
  const s = siswa[b.dataset.i];
  s.status = b.dataset.s; s.tersimpan = false; berubah = true; gambar();
};
$('daftar').oninput = e => {
  if (e.target.dataset.k !== undefined) { siswa[e.target.dataset.k].ket = e.target.value; siswa[e.target.dataset.k].tersimpan = false; berubah = true; }
};

$('simpan').onclick = async () => {
  const ubah = siswa.filter(s => s.status && !s.tersimpan);
  const belum = siswa.filter(s => !s.status).length;
  if (!ubah.length) return pesan(t('nihil'));
  $('simpan').disabled = true;
  try {
    const r = await api({ aksi: 'simpan', ...sesi, data: ubah.map(({ nis, status, ket }) => ({ nis, status, ket })) });
    ubah.forEach(s => s.tersimpan = true);
    berubah = false; gambar();
    pesan(t('tersimpan', r.jumlah, belum, r.email));
  } catch (err) { pesan(t('gagal', terjemah(err.message))); }
  $('simpan').disabled = false;
};
addEventListener('beforeunload', e => { if (berubah) e.preventDefault(); });

/* ---------- Orang tua ---------- */
let dataAnak = null;
function gambarAnak() {
  const r = dataAnak;
  if (!r) return;
  const bulan = hariIni().slice(0, 7);
  const hitung = s => r.riwayat.filter(x => x.tanggal.startsWith(bulan) && x.status === s).length;
  $('hasil').innerHTML = `<div class="kartu"><b>${esc(r.nama)}</b> <span class="kecil">${t('kelas')} ${esc(r.kelas)}</span><p class="kecil">${t('bulanIni')}</p>
    <div class="angka">${STATUS.map(s => `<div><b>${hitung(s)}</b>${t(s)}</div>`).join('')}</div></div>
    <div class="kartu">${r.riwayat.slice(0, 40).map(x => `<div class="baris"><span>${esc(x.tanggal)}</span><span><b>${esc(t(x.status))}</b> <span class="kecil">${esc(x.ket)}</span></span></div>`).join('') || t('belumAda')}</div>`;
}
$('fOrtu').onsubmit = async e => {
  e.preventDefault();
  const kode = $('kode').value.trim().toUpperCase();
  try {
    const r = await api({ aksi: 'ortu', kode });
    simpanLokal('kode', kode);
    dataAnak = r; masuk = { peran: 'ortu', nama: r.nama };
    gambarAnak(); tampil(); bukaMenu(false);
  } catch (err) { pesan(terjemah(err.message)); }
};

/* ---------- Umum ---------- */
function tabLogin(guru) {
  $('fGuru').hidden = !guru; $('fOrtu').hidden = guru;
  $('tGuru').classList.toggle('aktif', guru); $('tOrtu').classList.toggle('aktif', !guru);
  simpanLokal('tab', guru ? 'guru' : 'ortu');
}
$('tGuru').onclick = () => tabLogin(true);
$('tOrtu').onclick = () => tabLogin(false);

// Atur tampilan sesuai status login
function tampil() {
  const peran = masuk ? masuk.peran : '';
  $('tamu').hidden = !!peran; $('guru').hidden = peran !== 'guru'; $('ortu').hidden = peran !== 'ortu';
  $('formLogin').hidden = !!peran; $('statusLogin').hidden = !peran;
  if (peran) $('siapa').textContent = peran === 'guru' ? t('masukGuru', masuk.guru) : t('masukOrtu', masuk.nama);
  $('bawah').hidden = peran !== 'guru' || !siswa.length || !!aliran;
}

function keluar() {
  tutupKamera(); masuk = null; siswa = []; sesi = null; berubah = false; dataAnak = null;
  $('daftar').innerHTML = ''; $('hasil').innerHTML = ''; $('menu').hidden = true;
  tampil();
}
$('bKeluar').onclick = () => {
  if (berubah && !confirm(t('keluarUbah'))) return;
  keluar(); bukaMenu(false);
};
$('bMasuk').onclick = () => bukaMenu(true);
addEventListener('bahasa', tampil);

function hariIni() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
$('tanggal').value = hariIni();
$('nama').value = bacaLokal('guru');
$('kode').value = bacaLokal('kode');
bangunDD();
tabLogin(bacaLokal('tab') !== 'ortu');
tampil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
