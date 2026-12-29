/**
 * ABSENSI SISWA KELAS 1-6 - SD NEGERI 024 GALANG
 * Tempel di Google Spreadsheet: Ekstensi > Apps Script.
 */
const TZ = 'Asia/Jakarta';
const KELAS = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];
const STATUS = ['Hadir', 'Sakit', 'Izin', 'Alpa'];
const HEADER = {
  Siswa:   ['NIS', 'Nama Siswa', 'Nama Orang Tua', 'No HP Orang Tua', 'Email Orang Tua', 'Kode Orang Tua', 'Kelas', 'Kode QR'],
  Absensi: ['Tanggal', 'NIS', 'Nama Siswa', 'Status', 'Keterangan', 'Waktu Simpan', 'Guru', 'Kelas'],
  Musik:   ['ID', 'Judul', 'File ID', 'Ukuran KB', 'Diunggah', 'Pengunggah'],
  Jurnal:  ['ID', 'Tanggal', 'Kelas', 'Judul', 'Nama File', 'File ID', 'Ukuran KB', 'Diunggah', 'Guru'],
  Rekap:   ['Bulan', 'NIS', 'Nama Siswa', 'Hadir', 'Sakit', 'Izin', 'Alpa', '% Kehadiran', 'Kelas']
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Absensi')
    .addItem('1. Siapkan lembar', 'setup')
    .addItem('2. Atur kata sandi guru (semua kelas)', 'aturSandi')
    .addItem('3. Buat kode orang tua dan QR', 'buatKode')
    .addItem('4. Atur kata sandi admin (musik)', 'aturSandiAdmin')
    .addItem('Perbarui rekap bulan ini', 'rekapBulanIni')
    .addToUi();
}

function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEADER).forEach(function (nama) {
    const sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
    // Format teks agar angka 0 di depan nomor HP / NIS tidak hilang
    sh.getRange(1, 1, sh.getMaxRows(), HEADER[nama].length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADER[nama].length).setValues([HEADER[nama]])
      .setFontWeight('bold').setBackground('#b91c1c').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  });
}

function aturSandi() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Kata sandi guru', 'Minimal 8 karakter:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const s = r.getResponseText().trim();
  if (s.length < 8) return ui.alert('Terlalu pendek, minimal 8 karakter.');
  PropertiesService.getScriptProperties().setProperty('SANDI', s);
  ui.alert('Kata sandi disimpan.');
}

function aturSandiAdmin() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Kata sandi admin (untuk unggah musik)', 'Minimal 8 karakter, berbeda dari sandi guru:', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const s = r.getResponseText().trim();
  if (s.length < 8) return ui.alert('Terlalu pendek, minimal 8 karakter.');
  if (s === PropertiesService.getScriptProperties().getProperty('SANDI')) return ui.alert('Harus berbeda dari sandi guru.');
  PropertiesService.getScriptProperties().setProperty('SANDI_ADMIN', s);
  ui.alert('Kata sandi admin disimpan.');
}

function buatKode() {
  const sh = lembar_('Siswa');
  baca_('Siswa').forEach(function (r, i) {
    if (!r[0]) return;
    if (!r[5]) sh.getRange(i + 2, 6).setValue(acak_());
    if (!r[7]) sh.getRange(i + 2, 8).setValue('SDN024-' + acak_());
  });
}

function acak_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
}
function kelasSah_(k) {
  const s = String(k || '').replace(/\s/g, '').toUpperCase();
  if (KELAS.indexOf(s) < 0) throw new Error('Kelas harus 1A sampai 6B');
  return s;
}
function rapikan_(k) { return String(k || '').replace(/\s/g, '').toUpperCase(); }

/* ---------- API ---------- */
function doGet() {
  return json_({ ok: true, pesan: 'API Absensi SDN 024 Galang aktif' });
}

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.aksi === 'ortu') return json_(ortu_(q));
    if (q.aksi === 'lagu_daftar') return json_(laguDaftar_());
    if (q.aksi === 'lagu_ambil') return json_(laguAmbil_(q));
    // Hanya admin: edit data siswa, atur sandi tiap guru kelas, kelola musik
    if (['lagu_unggah', 'lagu_hapus', 'admin_cek', 'tambah', 'hapus_siswa', 'siswa_daftar', 'sandi_kelas'].indexOf(q.aksi) >= 0) {
      cekAdmin_(q.sandiAdmin);
      if (q.aksi === 'admin_cek') return json_({ ok: true });
      if (q.aksi === 'tambah') return json_(tambah_(q));
      if (q.aksi === 'hapus_siswa') return json_(hapusSiswa_(q));
      if (q.aksi === 'siswa_daftar') return json_(siswaDaftar_(q));
      if (q.aksi === 'sandi_kelas') return json_(sandiKelas_(q));
      return json_(q.aksi === 'lagu_unggah' ? laguUnggah_(q) : laguHapus_(q));
    }
    // Guru kelas: sandi milik kelasnya sendiri
    cekSandi_(q.sandi, q.kelas);
    if (q.aksi === 'jurnal_daftar') return json_(jurnalDaftar_(q));
    if (q.aksi === 'jurnal_unggah') return json_(jurnalUnggah_(q));
    if (q.aksi === 'jurnal_ambil') return json_(jurnalAmbil_(q));
    if (q.aksi === 'jurnal_hapus') return json_(jurnalHapus_(q));
    if (q.aksi === 'laporan') return json_(laporan_(q));
    if (q.aksi === 'kelas') return json_(kelas_(q));
    if (q.aksi === 'simpan') return json_(simpan_(q));
    if (q.aksi === 'scan') return json_(scan_(q));
    throw new Error('Aksi tidak dikenal');
  } catch (err) {
    return json_({ ok: false, pesan: err.message });
  }
}

// Sandi guru = sandi khusus kelas (SANDI_5A); jika belum diatur, memakai sandi guru umum (SANDI).
// Sandi admin juga diterima agar admin bisa membuka kelas mana pun.
function cekSandi_(sandi, kelas) {
  const k = kelasSah_(kelas);
  const cache = CacheService.getScriptCache();
  const kunciGagal = 'gagal' + k;
  const gagal = Number(cache.get(kunciGagal) || 0);
  if (gagal >= 10) throw new Error('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  const prop = PropertiesService.getScriptProperties();
  const benar = prop.getProperty('SANDI_' + k) || prop.getProperty('SANDI');
  const admin = prop.getProperty('SANDI_ADMIN');
  if (!benar && !admin) throw new Error('Kata sandi guru belum diatur di Spreadsheet.');
  const s = String(sandi);
  if (!((benar && s === benar) || (admin && s === admin))) {
    cache.put(kunciGagal, String(gagal + 1), 900);
    throw new Error('Kata sandi salah');
  }
}

function cekAdmin_(sandi) {
  const cache = CacheService.getScriptCache();
  const gagal = Number(cache.get('gagalAdmin') || 0);
  if (gagal >= 10) throw new Error('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  const benar = PropertiesService.getScriptProperties().getProperty('SANDI_ADMIN');
  if (!benar) throw new Error('Kata sandi admin belum diatur di Spreadsheet.');
  if (String(sandi) !== benar) {
    cache.put('gagalAdmin', String(gagal + 1), 900);
    throw new Error('Kata sandi admin salah');
  }
}

/* ---------- Laporan bulanan ---------- */
function laporan_(q) {
  const kelas = kelasSah_(q.kelas);
  const bulan = String(q.bulan || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) throw new Error('Bulan tidak sah');
  const siswa = baca_('Siswa').filter(function (r) { return r[0] && rapikan_(r[6]) === kelas; })
    .map(function (r) { return { nis: String(r[0]), nama: r[1] }; });
  const ada = {};
  siswa.forEach(function (x) { ada[x.nis] = true; });
  const catatan = baca_('Absensi').filter(function (r) { return ada[String(r[1])] && tgl_(r[0]).slice(0, 7) === bulan; })
    .map(function (r) { return { nis: String(r[1]), tanggal: tgl_(r[0]), status: r[3] }; });
  return { ok: true, kelas: kelas, bulan: bulan, siswa: siswa, catatan: catatan };
}

/* ---------- Pemutar MP3 ---------- */
const MAKS_MP3 = 8 * 1024 * 1024;
function folderMusik_() {
  const it = DriveApp.getFoldersByName('Musik Absensi SDN024');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Musik Absensi SDN024');
}
function laguDaftar_() {
  return { ok: true, lagu: baca_('Musik').filter(function (r) { return r[0]; })
    .map(function (r) { return { id: String(r[0]), judul: r[1], kb: Number(r[3]) || 0 }; }) };
}
function laguAmbil_(q) {
  const baris = baca_('Musik').filter(function (r) { return String(r[0]) === String(q.id); })[0];
  if (!baris) throw new Error('Lagu tidak ditemukan');
  const blob = DriveApp.getFileById(baris[2]).getBlob();
  return { ok: true, judul: baris[1], data: Utilities.base64Encode(blob.getBytes()) };
}
function laguUnggah_(q) {
  const judul = aman_(String(q.judul || '').trim()).slice(0, 80);
  if (!judul) throw new Error('Judul lagu kosong');
  const bytes = Utilities.base64Decode(String(q.data || ''));
  if (!bytes.length || bytes.length > MAKS_MP3) throw new Error('Ukuran file maksimal 8 MB');
  const b = bytes.map(function (x) { return x & 255; });
  const mp3 = (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0);
  if (!mp3) throw new Error('File bukan MP3');
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const id = 'L' + new Date().getTime();
    const berkas = folderMusik_().createFile(Utilities.newBlob(bytes, 'audio/mpeg', id + '.mp3'));
    const sh = lembar_('Musik');
    const baris = Math.max(sh.getLastRow(), 1) + 1;
    sh.getRange(baris, 1, 1, 6).setNumberFormat('@').setValues([[id, judul, berkas.getId(),
      String(Math.round(bytes.length / 1024)), Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), 'Admin']]);
    return { ok: true, id: id };
  } finally {
    kunci.releaseLock();
  }
}
function laguHapus_(q) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const data = baca_('Musik');
    for (let i = 0; i < data.length; i++) {
      if (String(data[i][0]) === String(q.id)) {
        try { DriveApp.getFileById(data[i][2]).setTrashed(true); } catch (err) { console.warn(err.message); }
        lembar_('Musik').deleteRow(i + 2);
        return { ok: true };
      }
    }
    throw new Error('Lagu tidak ditemukan');
  } finally {
    kunci.releaseLock();
  }
}

// ---- Jurnal Harian: guru mengunggah file jurnal per kelas dan tanggal ----
const MAKS_JURNAL = 5 * 1024 * 1024;
const JENIS_JURNAL = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};
function folderJurnal_() {
  const it = DriveApp.getFoldersByName('Jurnal Harian SDN024');
  return it.hasNext() ? it.next() : DriveApp.createFolder('Jurnal Harian SDN024');
}
function lembarJurnal_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('Jurnal');
  if (!sh) { // spreadsheet lama belum punya lembar ini: dibuat otomatis
    sh = ss.insertSheet('Jurnal');
    sh.getRange(1, 1, sh.getMaxRows(), HEADER.Jurnal.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADER.Jurnal.length).setValues([HEADER.Jurnal])
      .setFontWeight('bold').setBackground('#b91c1c').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function jurnalCocok_(ext, b) {
  const pdf = b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;
  const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47;
  const jpg = b[0] === 0xFF && b[1] === 0xD8;
  const zip = b[0] === 0x50 && b[1] === 0x4B;
  const ole = b[0] === 0xD0 && b[1] === 0xCF && b[2] === 0x11 && b[3] === 0xE0;
  return { pdf: pdf, png: png, jpg: jpg, jpeg: jpg, docx: zip, xlsx: zip, doc: ole, xls: ole }[ext] === true;
}
function jurnalDaftar_(q) {
  const k = kelasSah_(q.kelas);
  lembarJurnal_();
  const hasil = baca_('Jurnal').filter(function (r) { return r[0] && rapikan_(r[2]) === k; }).map(function (r) {
    return { id: String(r[0]), tanggal: tgl_(r[1]), judul: r[3], nama: r[4], kb: Number(r[6]) || 0, guru: r[8] };
  }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; });
  return { ok: true, jurnal: hasil.slice(0, 60) };
}
function jurnalUnggah_(q) {
  const k = kelasSah_(q.kelas);
  const tanggal = cekTanggal_(q.tanggal);
  const judul = aman_(String(q.judul || '').trim()).slice(0, 100);
  const nama = String(q.nama || '').replace(/[^\w .-]/g, '_').slice(-80);
  const ext = (nama.split('.').pop() || '').toLowerCase();
  if (!JENIS_JURNAL[ext]) throw new Error('Jenis file harus PDF, Word, Excel, atau gambar (JPG/PNG)');
  const bytes = Utilities.base64Decode(String(q.data || ''));
  if (!bytes.length || bytes.length > MAKS_JURNAL) throw new Error('Ukuran file maksimal 5 MB');
  const b = bytes.map(function (x) { return x & 255; });
  if (!jurnalCocok_(ext, b)) throw new Error('Isi file tidak sesuai jenisnya');
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const sh = lembarJurnal_();
    const id = 'J' + new Date().getTime();
    const berkas = folderJurnal_().createFile(Utilities.newBlob(bytes, JENIS_JURNAL[ext], 'Jurnal_' + k + '_' + tanggal + '_' + id + '.' + ext));
    const baris = Math.max(sh.getLastRow(), 1) + 1;
    sh.getRange(baris, 1, 1, 9).setNumberFormat('@').setValues([[id, tanggal, k, judul || nama, aman_(nama), berkas.getId(),
      String(Math.round(bytes.length / 1024)), Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), aman_(String(q.guru || 'Guru kelas ' + k).slice(0, 50))]]);
    return { ok: true, id: id };
  } finally {
    kunci.releaseLock();
  }
}
function jurnalCari_(q) {
  const k = kelasSah_(q.kelas);
  lembarJurnal_();
  const data = baca_('Jurnal');
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][0]) === String(q.id) && rapikan_(data[i][2]) === k) return { baris: data[i], nomor: i + 2 };
  }
  throw new Error('Jurnal tidak ditemukan');
}
function jurnalAmbil_(q) {
  const c = jurnalCari_(q);
  const blob = DriveApp.getFileById(c.baris[5]).getBlob();
  return { ok: true, nama: c.baris[4], jenis: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}
function jurnalHapus_(q) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const c = jurnalCari_(q);
    try { DriveApp.getFileById(c.baris[5]).setTrashed(true); } catch (err) { console.warn(err.message); }
    lembarJurnal_().deleteRow(c.nomor);
    return { ok: true };
  } finally {
    kunci.releaseLock();
  }
}

// Admin mengatur sandi guru satu kelas
function sandiKelas_(q) {
  const k = kelasSah_(q.kelas);
  const baru = String(q.baru || '');
  if (baru.length < 8) throw new Error('Kata sandi baru minimal 8 karakter');
  const prop = PropertiesService.getScriptProperties();
  if (baru === prop.getProperty('SANDI_ADMIN')) throw new Error('Harus berbeda dari sandi admin');
  prop.setProperty('SANDI_' + k, baru);
  return { ok: true };
}

function kelas_(q) {
  const tanggal = cekTanggal_(q.tanggal);
  const kelas = kelasSah_(q.kelas);
  const ada = {};
  baca_('Absensi').forEach(function (r) {
    if (tgl_(r[0]) === tanggal) ada[r[1]] = { status: r[3], ket: r[4] };
  });
  const siswa = baca_('Siswa').filter(function (r) { return r[0] && rapikan_(r[6]) === kelas; }).map(function (r) {
    const a = ada[r[0]] || {};
    return { nis: String(r[0]), nama: r[1], ortu: r[2], hp: String(r[3]), kode: r[5], qr: r[7],
             status: a.status || '', ket: a.ket || '' };
  });
  return { ok: true, siswa: siswa };
}

function simpan_(q) {
  const tanggal = cekTanggal_(q.tanggal);
  const kelas = kelasSah_(q.kelas);
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const siswa = {};
    baca_('Siswa').forEach(function (r) { if (r[0] && rapikan_(r[6]) === kelas) siswa[r[0]] = { nama: r[1], email: r[4] }; });
    const baris = baca_('Absensi').map(function (r) { r[0] = tgl_(r[0]); return r; });
    const posisi = {};
    baris.forEach(function (r, i) { posisi[r[0] + '|' + r[1]] = i; });
    const waktu = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');
    const kabari = [];
    let jumlah = 0;
    (q.data || []).forEach(function (d) {
      const s = siswa[d.nis];
      if (!s || STATUS.indexOf(d.status) < 0) return;
      const k = tanggal + '|' + d.nis;
      const lama = k in posisi ? baris[posisi[k]][3] : '';
      const baru = [tanggal, String(d.nis), s.nama, d.status, aman_(d.ket), waktu, aman_(q.guru), kelas];
      if (k in posisi) baris[posisi[k]] = baru;
      else { posisi[k] = baris.length; baris.push(baru); }
      jumlah++;
      if (s.email && lama !== d.status && (d.status !== 'Hadir' || lama)) {
        kabari.push({ email: s.email, nama: s.nama, status: d.status });
      }
    });
    if (baris.length) {
      lembar_('Absensi').getRange(2, 1, baris.length, 8).setNumberFormat('@').setValues(baris);
    }
    rekap_(tanggal.slice(0, 7));
    return { ok: true, jumlah: jumlah, email: kirimEmail_(kabari, tanggal) };
  } finally {
    kunci.releaseLock();
  }
}

function kirimEmail_(daftar, tanggal) {
  let terkirim = 0;
  daftar.forEach(function (x) {
    try {
      MailApp.sendEmail(x.email, 'Absensi ' + x.nama + ' - ' + tanggal,
        'Yth. Orang Tua/Wali,\n\n' + x.nama + ' tercatat ' + x.status.toUpperCase() +
        ' pada tanggal ' + tanggal + '.\nJika keliru, mohon hubungi wali kelas.\n\nSD Negeri 024 Galang');
      terkirim++;
    } catch (err) { console.warn('Email gagal: ' + err.message); }
  });
  return terkirim;
}

// Satu kartu dipindai = satu siswa Hadir hari ini
function scan_(q) {
  const kelas = kelasSah_(q.kelas);
  const qr = String(q.qr || '').trim();
  const s = qr && baca_('Siswa').filter(function (r) { return r[7] === qr; })[0];
  if (!s) throw new Error('Kartu tidak dikenal');
  if (rapikan_(s[6]) !== kelas) throw new Error(s[1] + ' bukan siswa kelas ' + kelas);
  const sekarang = new Date();
  const tanggal = Utilities.formatDate(sekarang, TZ, 'yyyy-MM-dd');
  const jam = Utilities.formatDate(sekarang, TZ, 'HH:mm');
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const data = baca_('Absensi');
    let i = 0;
    while (i < data.length && !(tgl_(data[i][0]) === tanggal && String(data[i][1]) === String(s[0]))) i++;
    if (i < data.length && data[i][3] === 'Hadir') return { ok: true, nama: s[1], sudah: true };
    lembar_('Absensi').getRange(i + 2, 1, 1, 8).setNumberFormat('@').setValues([[
      tanggal, String(s[0]), s[1], 'Hadir', 'Scan QR ' + jam,
      Utilities.formatDate(sekarang, TZ, 'yyyy-MM-dd HH:mm:ss'), aman_(q.guru), kelas]]);
    rekap_(tanggal.slice(0, 7));
  } finally {
    kunci.releaseLock();
  }
  kirimEmail_(s[4] ? [{ email: s[4], nama: s[1], status: 'Hadir' }] : [], tanggal);
  return { ok: true, nama: s[1], jam: jam };
}

// Tambah siswa dari file; NIS yang sudah ada dilewati (data lama tidak ditimpa)
function tambah_(q) {
  const daftar = q.siswa || [];
  if (!daftar.length || daftar.length > 200) throw new Error('Jumlah siswa harus 1 sampai 200');
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const ada = {};
    baca_('Siswa').forEach(function (r) { ada[String(r[0])] = true; });
    const baru = [];
    daftar.forEach(function (s) {
      const nis = aman_(String(s.nis || '').trim());
      const nama = aman_(String(s.nama || '').trim());
      const kelas = kelasSah_(s.kelas);
      if (!nis || !nama || ada[nis]) return;
      ada[nis] = true;
      baru.push([nis, nama, aman_(s.ortu), aman_(s.hp), aman_(s.email), acak_(), kelas, 'SDN024-' + acak_()]);
    });
    if (baru.length) {
      const sh = lembar_('Siswa');
      const mulai = sh.getLastRow() + 1;
      const kurang = mulai + baru.length - 1 - sh.getMaxRows();
      if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
      sh.getRange(mulai, 1, baru.length, 8).setNumberFormat('@').setValues(baru);
    }
    return { ok: true, tambah: baru.length, lewati: daftar.length - baru.length };
  } finally {
    kunci.releaseLock();
  }
}

// Admin melihat daftar siswa satu kelas (untuk menu Hapus Siswa)
function siswaDaftar_(q) {
  const k = kelasSah_(q.kelas);
  return { ok: true, siswa: baca_('Siswa').filter(function (r) { return r[0] && rapikan_(r[6]) === k; })
    .map(function (r) { return { nis: String(r[0]), nama: r[1] }; }) };
}
// Admin menghapus siswa dari lembar Siswa. Riwayat di lembar Absensi tetap tersimpan.
function hapusSiswa_(q) {
  const daftar = (q.nis || []).map(String);
  if (!daftar.length || daftar.length > 200) throw new Error('Pilih 1 sampai 200 siswa');
  const kelas = kelasSah_(q.kelas);
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    const sh = lembar_('Siswa');
    const data = baca_('Siswa');
    let hapus = 0;
    for (let i = data.length - 1; i >= 0; i--) { // dari bawah agar nomor baris tidak bergeser
      if (daftar.indexOf(String(data[i][0])) >= 0 && rapikan_(data[i][6]) === kelas) {
        sh.deleteRow(i + 2);
        hapus++;
      }
    }
    return { ok: true, hapus: hapus };
  } finally {
    kunci.releaseLock();
  }
}

function ortu_(q) {
  const kode = String(q.kode || '').trim().toUpperCase();
  const s = kode && baca_('Siswa').filter(function (r) { return r[5] === kode; })[0];
  if (!s) throw new Error('Kode tidak ditemukan');
  const riwayat = baca_('Absensi')
    .filter(function (r) { return String(r[1]) === String(s[0]); })
    .map(function (r) { return { tanggal: tgl_(r[0]), status: r[3], ket: r[4] }; })
    .sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  return { ok: true, nama: s[1], kelas: s[6], riwayat: riwayat };
}


function rekapBulanIni() {
  rekap_(Utilities.formatDate(new Date(), TZ, 'yyyy-MM'));
}

function rekap_(bulan) {
  const hitung = {};
  baca_('Absensi').forEach(function (r) {
    if (tgl_(r[0]).slice(0, 7) !== bulan) return;
    const h = hitung[r[1]] || (hitung[r[1]] = [0, 0, 0, 0]);
    const i = STATUS.indexOf(r[3]);
    if (i >= 0) h[i]++;
  });
  // Rekap bulan lain tetap disimpan
  const lain = baca_('Rekap').filter(function (r) { return r[0] && tgl_(r[0]).slice(0, 7) !== bulan; });
  const ini = baca_('Siswa').filter(function (r) { return r[0]; }).map(function (s) {
    const h = hitung[s[0]] || [0, 0, 0, 0];
    const total = h[0] + h[1] + h[2] + h[3];
    return [bulan, String(s[0]), s[1], h[0], h[1], h[2], h[3], total ? Math.round(h[0] / total * 100) + '%' : '-', s[6]];
  });
  const semua = lain.concat(ini);
  const sh = lembar_('Rekap');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 9).clearContent();
  if (semua.length) sh.getRange(2, 1, semua.length, 9).setValues(semua);
}

/* ---------- Bantu ---------- */
function lembar_(nama) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!sh) throw new Error('Lembar ' + nama + ' belum ada. Jalankan menu Absensi > Siapkan lembar.');
  return sh;
}
function baca_(nama) {
  const sh = lembar_(nama);
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, HEADER[nama].length).getValues() : [];
}
function tgl_(v) {
  return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v);
}
function cekTanggal_(t) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error('Tanggal tidak sah');
  return t;
}
// Cegah teks dibaca sebagai rumus di Spreadsheet
function aman_(t) {
  const s = String(t || '').slice(0, 150);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
