/* Menu Tambah Siswa: unggah file Excel (.xlsx) atau CSV */
Object.assign(TEKS.id, {
  tambah: 'Tambah Siswa', unduh: 'Unduh format Excel', pilihFile: 'Pilih file (.xlsx atau .csv)', unggah: 'Simpan ke Spreadsheet',
  petunjuk: 'Isi format Excel, satu baris per siswa. Kolom wajib: NIS, Nama Siswa, Kelas (1A-6B).',
  siap: '{0} siswa siap disimpan, {1} baris bermasalah', baris: 'Baris {0}: {1}', eWajib: 'NIS atau nama kosong', eKelas: 'kelas harus 1A sampai 6B', eDobel: 'NIS dobel di file',
  eFile: 'File tidak bisa dibaca. Pakai format .xlsx atau .csv.', eJudul: 'Judul kolom NIS, Nama Siswa, dan Kelas tidak ditemukan.', eBanyak: 'Maksimal 200 siswa per file.',
  hasilTambah: '{0} siswa ditambahkan. {1} dilewati karena NIS sudah ada.', versiLama: 'Perbarui Code.gs di Apps Script, lalu terbitkan New version.'
});
Object.assign(TEKS.en, {
  tambah: 'Add Students', unduh: 'Download the Excel template', pilihFile: 'Choose a file (.xlsx or .csv)', unggah: 'Save to Spreadsheet',
  petunjuk: 'Fill in the Excel template, one row per student. Required columns: NIS, Nama Siswa, Kelas (1A-6B).',
  siap: '{0} students ready to save, {1} rows with problems', baris: 'Row {0}: {1}', eWajib: 'NIS or name is empty', eKelas: 'class must be 1A to 6B', eDobel: 'duplicate NIS in the file',
  eFile: 'Cannot read the file. Use .xlsx or .csv.', eJudul: 'Column headings NIS, Nama Siswa, and Kelas were not found.', eBanyak: 'At most 200 students per file.',
  hasilTambah: '{0} students added. {1} skipped because the NIS already exists.', versiLama: 'Update Code.gs in Apps Script, then deploy a New version.'
});

Object.assign(TEKS.id, { gantiSandi: 'Atur Sandi Guru', sandiLama: 'Kata sandi admin', sandiBaru: 'Kata sandi baru (minimal 8 karakter)', sandiUlang: 'Ulangi kata sandi baru',
  sandiCatatan: 'Hanya admin yang dapat mengatur sandi guru. Beritahu wali kelas yang bersangkutan setelah diganti.', simpanSandi: 'Simpan kata sandi baru', beda: 'Kata sandi baru tidak sama', sandiOk: 'Kata sandi guru kelas {0} berhasil disimpan.', sandiPendek: 'Kata sandi baru minimal 8 karakter' });
Object.assign(TEKS.en, { gantiSandi: 'Set Teacher Password', sandiLama: 'Admin password', sandiBaru: 'New password (at least 8 characters)', sandiUlang: 'Repeat new password',
  sandiCatatan: 'Only the admin can set teacher passwords. Tell the class teacher after changing it.', simpanSandi: 'Save new password', beda: 'New passwords do not match', sandiOk: 'Password for class {0} teacher saved.', sandiPendek: 'New password must be at least 8 characters' });

function isiPilihKelas() {
  const v = $('sandiKelasPilih').value || kelas;
  $('sandiKelasPilih').innerHTML = $('loginKelas').innerHTML; $('sandiKelasPilih').value = v;
}
addEventListener('bahasa', isiPilihKelas);
$('bSandi').onclick = () => { bukaMenu(false); $('fSandi').reset(); isiPilihKelas(); $('panelSandi').hidden = false; };
$('bTutupSandi').onclick = () => $('panelSandi').hidden = true;
$('fSandi').onsubmit = async e => {
  e.preventDefault();
  const baru = $('sandiBaru').value;
  if (baru.length < 8) return pesan(t('sandiPendek'));
  if (baru !== $('sandiUlang').value) return pesan(t('beda'));
  const tombol = e.submitter; tombol.disabled = true;
  try {
    const k = $('sandiKelasPilih').value;
    await api({ aksi: 'sandi_kelas', sandiAdmin: $('sandiLama').value, kelas: k, baru });
    $('fSandi').reset(); $('panelSandi').hidden = true;
    pesan(t('sandiOk', k));
  } catch (err) { pesan(terjemah(err.message)); }
  tombol.disabled = false;
};

let calon = [];

function bacaCSV(teks) {
  teks = teks.replace(/^\uFEFF/, '');
  const awal = teks.split(/\r?\n/)[0];
  const p = awal.split(';').length > awal.split(',').length ? ';' : awal.includes('\t') ? '\t' : ',';
  const hasil = [[]]; let sel = '', kutip = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (kutip) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') kutip = false; else sel += c;
    } else if (c === '"' && !sel) kutip = true;
    else if (c === p) { hasil.at(-1).push(sel); sel = ''; }
    else if (c === '\n') { hasil.at(-1).push(sel); sel = ''; hasil.push([]); }
    else if (c !== '\r') sel += c;
  }
  hasil.at(-1).push(sel);
  return hasil;
}

// .xlsx adalah berkas zip berisi XML
async function bacaXLSX(buf) {
  const v = new DataView(buf), isi = {};
  let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n > 0; n--) {
    const metode = v.getUint16(p + 10, true), ukuran = v.getUint32(p + 20, true), pn = v.getUint16(p + 28, true), lokal = v.getUint32(p + 42, true);
    const nama = new TextDecoder().decode(new Uint8Array(buf, p + 46, pn));
    const mulai = lokal + 30 + v.getUint16(lokal + 26, true) + v.getUint16(lokal + 28, true);
    isi[nama] = { metode, data: new Uint8Array(buf, mulai, ukuran) };
    p += 46 + pn + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const xml = async nama => {
    const f = isi[nama];
    if (!f) return null;
    const aliran = new Blob([f.data]).stream();
    const teks = await new Response(f.metode ? aliran.pipeThrough(new DecompressionStream('deflate-raw')) : aliran).text();
    return new DOMParser().parseFromString(teks, 'application/xml');
  };
  const tag = (x, n) => [...x.getElementsByTagNameNS('*', n)];
  const bersama = await xml('xl/sharedStrings.xml');
  const teksBersama = bersama ? tag(bersama, 'si').map(si => tag(si, 't').map(x => x.textContent).join('')) : [];
  // lembar pertama sesuai urutan di workbook
  const buku = await xml('xl/workbook.xml'), rel = await xml('xl/_rels/workbook.xml.rels');
  const rid = tag(buku, 'sheet')[0].getAttribute('r:id');
  const tujuan = tag(rel, 'Relationship').find(r => r.getAttribute('Id') === rid).getAttribute('Target');
  const lembar = await xml(tujuan.startsWith('/') ? tujuan.slice(1) : 'xl/' + tujuan);
  return tag(lembar, 'row').reduce((semua, row) => {
    const baris = [];
    tag(row, 'c').forEach(c => {
      const kol = [...c.getAttribute('r').replace(/\d/g, '')].reduce((a, h) => a * 26 + h.charCodeAt(0) - 64, 0) - 1;
      const jenis = c.getAttribute('t');
      let nilai = tag(c, jenis === 'inlineStr' ? 't' : 'v').map(x => x.textContent).join('');
      if (jenis === 's') nilai = teksBersama[nilai];
      else if (!jenis && /e/i.test(nilai)) nilai = Number(nilai).toFixed(0);
      baris[kol] = nilai;
    });
    semua[row.getAttribute('r') - 1] = baris;
    return semua;
  }, []);
}

function susun(tabel) {
  const bersih = x => String(x ?? '').trim();
  const judul = (tabel[0] || []).map(x => bersih(x).toLowerCase());
  const cari = (...pola) => judul.findIndex(j => pola.some(p => p.test(j || '')));
  const k = { nis: cari(/^nis/), nama: cari(/^nama siswa/, /^nama$/), ortu: cari(/^nama (orang|ortu|wali)/), hp: cari(/(^|\s)(hp|wa)(\s|$)/, /telepon|telp|whatsapp/), email: cari(/e-?mail/), kelas: cari(/^kelas/) };
  if (k.nis < 0 || k.nama < 0 || k.kelas < 0) throw new Error(t('eJudul'));
  const sah = [], salah = [], ada = new Set();
  tabel.forEach((r, i) => {
    if (!i || !r || !r.some(x => bersih(x))) return;
    const s = Object.fromEntries(Object.entries(k).map(([n, j]) => [n, bersih(r[j])]));
    s.kelas = s.kelas.replace(/\s/g, '').toUpperCase();
    if (s.hp.startsWith('8')) s.hp = '0' + s.hp; // Excel sering menghapus angka 0 di depan
    const e = !s.nis || !s.nama ? 'eWajib' : !KELAS_SAH.includes(s.kelas) ? 'eKelas' : ada.has(s.nis) ? 'eDobel' : '';
    if (e) salah.push({ nomor: i + 1, e }); else { ada.add(s.nis); sah.push(s); }
  });
  if (sah.length > 200) throw new Error(t('eBanyak'));
  return { sah, salah };
}

let terbaca = null;
function gambarCalon() {
  $('pratinjau').innerHTML = !terbaca ? '' : `<p><b>${t('siap', terbaca.sah.length, terbaca.salah.length)}</b></p>` +
    terbaca.salah.map(x => `<div class="baris kecil">${t('baris', x.nomor, t(x.e))}</div>`).join('') +
    terbaca.sah.map(s => `<div class="baris"><span>${esc(s.nama)}</span><span class="kecil">${esc(s.kelas)} · ${esc(s.nis)}</span></div>`).join('');
  calon = terbaca ? terbaca.sah : [];
  $('bUnggah').disabled = !calon.length;
}

$('fileSiswa').onchange = async e => {
  const f = e.target.files[0];
  terbaca = null; gambarCalon();
  if (!f) return;
  try {
    if (f.size > 2e6) throw new Error(t('eFile'));
    let tabel;
    try { tabel = /\.xlsx$/i.test(f.name) ? await bacaXLSX(await f.arrayBuffer()) : bacaCSV(await f.text()); }
    catch (err) { throw new Error(t('eFile')); }
    terbaca = susun(tabel); gambarCalon();
  } catch (err) { pesan(err.message); }
};

$('fTambah').onsubmit = async e => {
  e.preventDefault();
  if (!calon.length) return;
  $('bUnggah').disabled = true;
  try {
    const r = await api({ aksi: 'tambah', sandiAdmin: $('sandiTambah').value, siswa: calon });
    terbaca = null; $('fileSiswa').value = ''; gambarCalon();
    $('pratinjau').innerHTML = `<p><b>${t('hasilTambah', r.tambah, r.lewati)}</b></p>`;
    if (sesi && !berubah) await muat(sesi);
  } catch (err) {
    pesan(err.message === 'Aksi tidak dikenal' ? t('versiLama') : terjemah(err.message));
    $('bUnggah').disabled = false;
  }
};

$('bTambah').onclick = () => { bukaMenu(false); $('sandiTambah').value = ''; $('panelTambah').hidden = false; };
$('bTutupTambah').onclick = () => $('panelTambah').hidden = true;
addEventListener('bahasa', gambarCalon);
terapkan();
