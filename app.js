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
  if (!API_URL) throw new Error('NO_API');
  // text/plain supaya Apps Script tidak menolak permintaan (CORS)
  const r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
  const j = await r.json();
  if (!j.ok) throw new Error(j.pesan);
  return j;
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
  try { tutupKamera(); await muat({ sandi: masuk.sandi, tanggal: $('tanggal').value, guru: masuk.guru, kelas }); mulaiOtomatis(); }
  catch (err) { pesan(terjemah(err.message)); }
}
// Kamera langsung menyala untuk hari ini: kartu QR terbaca otomatis tanpa menekan tombol
function mulaiOtomatis() {
  if (masuk && sesi && !berubah && !aliran && sesi.tanggal === hariIni() && !document.hidden) bukaKamera();
}
$('tanggal').onchange = () => {
  if (berubah && !confirm(t('muatUlang'))) { $('tanggal').value = sesi ? sesi.tanggal : hariIni(); return; }
  bukaDaftar();
};

// Menu login: dropdown guru per kelas (1A-6B)
$('loginKelas').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<optgroup label="${t('kelas')} ${n}">` +
  ['A', 'B'].map(h => `<option value="${n}${h}">${t('guruKelas')} ${n}${h}</option>`).join('') + '</optgroup>').join('');
$('loginKelas').value = kelas;
addEventListener('bahasa', () => {
  const v = $('loginKelas').value;
  $('loginKelas').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<optgroup label="${t('kelas')} ${n}">` +
    ['A', 'B'].map(h => `<option value="${n}${h}">${t('guruKelas')} ${n}${h}</option>`).join('') + '</optgroup>').join('');
  $('loginKelas').value = v;
});

$('fGuru').onsubmit = async e => {
  e.preventDefault();
  const tombol = e.submitter; tombol.disabled = true;
  const sebelum = kelas, k = $('loginKelas').value;
  try {
    kelas = k;
    const q = { sandi: $('sandi').value, tanggal: $('tanggal').value, guru: `${t('guruKelas')} ${k}`, kelas: k };
    tutupKamera();
    await muat(q);
    masuk = { peran: 'guru', sandi: q.sandi, guru: q.guru };
    simpanLokal('kelas', k); $('sandi').value = '';
    bangunDD(); tampil(); bukaMenu(false);
    siapkanAudio(); dimatikan = false; mulaiOtomatis();
  } catch (err) { kelas = sebelum; pesan(terjemah(err.message)); }
  tombol.disabled = false;
};

/* ---------- Nada BEEP ---------- */
let nadaCtx = null;
function siapkanAudio() {
  try {
    nadaCtx = nadaCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (nadaCtx.state === 'suspended') nadaCtx.resume();
  } catch (e) { nadaCtx = null; }
}
function beep(ok = true) {
  if (!nadaCtx) return;
  try {
    const nada = ok ? [[1400, 0, .16]] : [[330, 0, .18], [220, .22, .28]];
    nada.forEach(([f, mulai, lama]) => {
      const o = nadaCtx.createOscillator(), g = nadaCtx.createGain(), w = nadaCtx.currentTime + mulai;
      o.type = ok ? 'square' : 'sawtooth'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, w); g.gain.exponentialRampToValueAtTime(.35, w + .01);
      g.gain.exponentialRampToValueAtTime(.0001, w + lama);
      o.connect(g); g.connect(nadaCtx.destination); o.start(w); o.stop(w + lama + .02);
    });
  } catch (e) { /* tanpa suara */ }
}

/* ---------- Scan QR ---------- */
let aliran = null, arah = 'environment', sibuk = false, terakhir = '', waktuTerakhir = 0, giliran = 0;
const kanvas = document.createElement('canvas');

async function bukaKamera() {
  siapkanAudio();
  tutupKamera();
  const ini = giliran;
  try {
    const a = await navigator.mediaDevices.getUserMedia({ video: { facingMode: arah, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false });
    try { await a.getVideoTracks()[0].applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) { /* tidak semua kamera mendukung */ }
    if (ini !== giliran) return a.getTracks().forEach(t => t.stop());
    aliran = a;
    $('video').srcObject = a;
    await $('video').play();
    $('pemindai').hidden = false;
    document.body.classList.add('memindai');
    $('bScan').hidden = true;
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
  $('bScan').hidden = !sesi || sesi.tanggal !== hariIni();
}

// Pembaca cepat: BarcodeDetector bawaan browser bila ada, jsQR sebagai cadangan; ~15 kali per detik
const pembaca = 'BarcodeDetector' in window ? new BarcodeDetector({ formats: ['qr_code'] }) : null;
let bacaan = 0;
async function baca(ini) {
  if (ini !== giliran) return;
  const v = $('video');
  if (!sibuk && v.videoWidth && v.readyState >= 2) {
    let teks = '';
    try {
      if (pembaca) {
        const h = await pembaca.detect(v);
        if (h.length) teks = h[0].rawValue;
      }
      // jsQR juga dicoba bila bawaan browser tidak menemukan apa-apa (tiap 2 putaran)
      if (!teks && (!pembaca || ++bacaan % 2 === 0)) {
        const skala = Math.min(1, 800 / v.videoWidth);
        kanvas.width = Math.round(v.videoWidth * skala); kanvas.height = Math.round(v.videoHeight * skala);
        const c = kanvas.getContext('2d', { willReadFrequently: true });
        c.drawImage(v, 0, 0, kanvas.width, kanvas.height);
        const hasil = jsQR(c.getImageData(0, 0, kanvas.width, kanvas.height).data, kanvas.width, kanvas.height, { inversionAttempts: 'attemptBoth' });
        if (hasil && hasil.data) teks = hasil.data;
      }
    } catch (e) { /* bingkai gagal dibaca, coba lagi */ }
    if (ini !== giliran) return;
    if (teks && (teks !== terakhir || Date.now() - waktuTerakhir > 5000)) catat(teks);
  }
  setTimeout(() => baca(ini), 60);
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
    // daftar di bawah kamera langsung ikut berubah, tanpa perlu menekan tombol apa pun
    const s = siswa.find(x => x.qr === qr);
    if (s) { s.status = 'Hadir'; s.tersimpan = true; if (!r.sudah && !s.ket) s.ket = 'Scan QR ' + r.jam; gambar(); }
    beep(true); navigator.vibrate?.(150);
  } catch (err) {
    tulisHasil(terjemah(err.message), 'salah'); beep(false);
    terakhir = ''; // boleh dicoba lagi
    await new Promise(ok => setTimeout(ok, 2000));
  }
  waktuTerakhir = Date.now(); sibuk = false;
}

function selesaiScan() {
  tutupKamera();
  tulisHasil(t('arahkan'));
}

let dimatikan = false;
$('bScan').onclick = () => { dimatikan = false; bukaKamera(); };
$('bBalik').onclick = () => { arah = arah === 'user' ? 'environment' : 'user'; bukaKamera(); };
$('bSelesai').onclick = () => { dimatikan = true; selesaiScan(); };
// Kamera mati saat aplikasi di latar belakang, menyala lagi sendiri saat kembali
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (aliran) selesaiScan(); } else if (!dimatikan) mulaiOtomatis();
});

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

/* ---------- Orang tua (tanpa login) ---------- */
let anak = [], muatTerakhir = 0;
function bacaKode() {
  let a = [];
  try { a = JSON.parse(bacaLokal('kodeAnak') || '[]'); } catch (e) {}
  if (!Array.isArray(a)) a = [];
  const lama = bacaLokal('kode'); // versi lama menyimpan satu kode
  if (lama && !a.includes(lama)) a.push(lama);
  return [...new Set(a.filter(x => typeof x === 'string' && x))].slice(0, 8);
}
function simpanKode(a) { simpanLokal('kodeAnak', JSON.stringify(a)); simpanLokal('kode', ''); }

function gambarAnak() {
  $('anakKosong').hidden = anak.length > 0;
  $('bSegarkan').hidden = !anak.length;
  const bulan = hariIni().slice(0, 7);
  $('hasil').innerHTML = anak.map((a, i) => {
    if (!a.data) return `<div class="kartu"><b>${esc(a.kode)}</b><p class="kecil">${esc(t('gagalMuat', a.kode, terjemah(a.galat)))}</p><button type="button" class="abu" data-hapus="${i}">${t('hapusAnak')}</button></div>`;
    const r = a.data, hitung = s => r.riwayat.filter(x => x.tanggal.startsWith(bulan) && x.status === s).length;
    return `<div class="kartu"><div class="sbaris"><span class="avatar">${esc((r.nama || '?')[0])}</span><div><b>${esc(r.nama)}</b><br><span class="kecil">${t('kelas')} ${esc(r.kelas)} · ${t('bulanIni')}</span></div></div>
      <div class="angka" style="margin-top:10px">${STATUS.map(s => `<div><b>${hitung(s)}</b>${t(s)}</div>`).join('')}</div>
      <details><summary class="kecil" style="margin-top:8px">${t('riwayat')}</summary>${r.riwayat.slice(0, 30).map(x => `<div class="baris"><span>${esc(x.tanggal)}</span><span><b>${esc(t(x.status))}</b> <span class="kecil">${esc(x.ket)}</span></span></div>`).join('') || `<p class="kecil">${t('belumAda')}</p>`}</details>
      <button type="button" class="abu" style="margin-top:8px;padding:8px 12px;font-size:13px" data-hapus="${i}">${t('hapusAnak')}</button></div>`;
  }).join('');
}
async function muatAnak() {
  const kode = bacaKode();
  muatTerakhir = Date.now();
  anak = await Promise.all(kode.map(async k => {
    try { return { kode: k, data: await api({ aksi: 'ortu', kode: k }) }; }
    catch (err) { return { kode: k, galat: err.message }; }
  }));
  gambarAnak();
}
$('fOrtu').onsubmit = async e => {
  e.preventDefault();
  const kode = $('kode').value.trim().toUpperCase();
  if (anak.some(a => a.kode === kode)) return pesan(t('sudahAda'));
  const tombol = e.submitter; tombol.disabled = true;
  try {
    const data = await api({ aksi: 'ortu', kode });
    anak.push({ kode, data }); simpanKode(anak.map(a => a.kode));
    $('kode').value = ''; gambarAnak();
  } catch (err) { pesan(terjemah(err.message)); }
  tombol.disabled = false;
};
$('hasil').onclick = e => {
  const b = e.target.closest('[data-hapus]');
  if (!b || !confirm(t('hapusTanya'))) return;
  anak.splice(Number(b.dataset.hapus), 1); simpanKode(anak.map(a => a.kode)); gambarAnak();
};
$('bSegarkan').onclick = muatAnak;
document.addEventListener('visibilitychange', () => { if (!document.hidden && anak.length && Date.now() - muatTerakhir > 60000) muatAnak(); });

/* ---------- Umum ---------- */
// Atur tampilan: orang tua (tanpa login) atau guru (setelah login)
function tampil() {
  const guru = !!masuk;
  $('guru').hidden = !guru; $('ortu').hidden = guru;
  $('formLogin').hidden = guru; $('statusLogin').hidden = !guru;
  $('ddBtn').disabled = guru; // guru hanya bisa membuka kelasnya sendiri
  if (guru) $('siapa').textContent = t('masukGuru', masuk.guru);
  $('bawah').hidden = !guru || !siswa.length;
}

function keluar() {
  tutupKamera(); masuk = null; siswa = []; sesi = null; berubah = false;
  $('daftar').innerHTML = ''; $('menu').hidden = true;
  tampil();
}
$('bKeluar').onclick = () => {
  if (berubah && !confirm(t('keluarUbah'))) return;
  keluar(); bukaMenu(false);
};
addEventListener('bahasa', tampil);

function hariIni() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
$('tanggal').value = hariIni();
bangunDD();
tampil();
if (bacaKode().length) muatAnak(); else gambarAnak();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
