/* Laporan bulanan (Excel) */
const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

// Murni: membangun isi lembar dari data server
function lembarLaporan(d) {
  const G = (typeof XLSX_GAYA !== 'undefined') ? XLSX_GAYA : require('./xlsx.js').XLSX_GAYA;
  const kol = (typeof xlsxKolom !== 'undefined') ? xlsxKolom : require('./xlsx.js').xlsxKolom;
  const [th, bl] = d.bulan.split('-').map(Number);
  const hari = new Date(th, bl, 0).getDate();
  const akhir = 3 + hari + 5 - 1;           // indeks kolom terakhir
  const kolH = 3 + hari;                    // kolom H, S, I, A, %
  const lebar = [5, 30, 12, ...Array(hari).fill(3.6), 5, 5, 5, 5, 8];
  const baris = [], gabung = [], tinggi = { 1: 26 };
  const sel = (v, s) => ({ v, s });
  const barisKosong = () => Array(akhir + 1).fill(null);
  const teks = (v, s, ...mergeKe) => { const b = barisKosong(); b[0] = sel(v, s); baris.push(b); gabung.push(`A${baris.length}:${kol(akhir)}${baris.length}`); };
  teks('DAFTAR HADIR SISWA', G.judul);
  teks('SD NEGERI 024 GALANG', G.subjudul);
  teks(`KELAS ${d.kelas} - BULAN ${BULAN_ID[bl - 1].toUpperCase()} ${th}`, G.subjudul);
  baris.push(barisKosong());

  // kepala tabel dua baris
  const k1 = barisKosong(), k2 = barisKosong(), r1 = baris.length + 1, r2 = r1 + 1;
  ['No', 'Nama Siswa', 'NIS'].forEach((x, i) => { k1[i] = sel(x, G.kepala); k2[i] = sel('', G.kepala); gabung.push(`${kol(i)}${r1}:${kol(i)}${r2}`); });
  for (let c = 3; c < kolH; c++) k1[c] = sel('', G.kepala);
  k1[3] = sel('Tanggal', G.kepala); gabung.push(`${kol(3)}${r1}:${kol(kolH - 1)}${r1}`);
  for (let c = kolH; c <= akhir; c++) k1[c] = sel('', G.kepala);
  k1[kolH] = sel('Jumlah', G.kepala); gabung.push(`${kol(kolH)}${r1}:${kol(akhir)}${r1}`);
  const akhirPekan = [];
  for (let h = 1; h <= hari; h++) {
    const w = new Date(th, bl - 1, h).getDay(); akhirPekan[h] = w === 0 || w === 6;
    k2[2 + h] = sel(h, akhirPekan[h] ? G.libur : G.kepala);
  }
  ['H', 'S', 'I', 'A', '%'].forEach((x, i) => k2[kolH + i] = sel(x, G.kepala));
  baris.push(k1, k2);

  // isi
  const peta = {};
  d.catatan.forEach(c => { peta[c.nis + '|' + Number(c.tanggal.slice(8, 10))] = c.status; });
  const TANDA = { Hadir: 'H', Sakit: 'S', Izin: 'I', Alpa: 'A' };
  const urut = [...d.siswa].sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'));
  urut.forEach((s, i) => {
    const b = barisKosong(), n = { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 };
    b[0] = sel(i + 1, G.tengah); b[1] = sel(s.nama, G.teksKiri); b[2] = sel(s.nis, G.tengah);
    for (let h = 1; h <= hari; h++) {
      const st = peta[s.nis + '|' + h];
      if (st && TANDA[st]) { n[st]++; b[2 + h] = sel(TANDA[st], G[TANDA[st]]); }
      else b[2 + h] = sel('', akhirPekan[h] ? G.libur : G.tengah);
    }
    const tot = n.Hadir + n.Sakit + n.Izin + n.Alpa;
    [n.Hadir, n.Sakit, n.Izin, n.Alpa].forEach((x, j) => b[kolH + j] = sel(x, G.jumlah));
    b[kolH + 4] = tot ? sel(n.Hadir / tot, G.persen) : sel('-', G.tengah);
    baris.push(b);
  });
  if (!urut.length) { const b = barisKosong(); b[0] = sel('Belum ada siswa di kelas ini', G.polos); baris.push(b); gabung.push(`A${baris.length}:${kol(akhir)}${baris.length}`); }

  baris.push(barisKosong());
  { const b = barisKosong(); b[0] = sel('Keterangan:  H = Hadir   S = Sakit   I = Izin   A = Alpa (tanpa keterangan)   % = persentase hadir dari hari yang tercatat   Kolom abu-abu = Sabtu/Minggu', G.polos); baris.push(b); gabung.push(`A${baris.length}:${kol(akhir)}${baris.length}`); }
  baris.push(barisKosong(), barisKosong());

  // tanda tangan: kiri kepala sekolah, kanan wali kelas
  const kiriA = 0, kiriZ = Math.min(7, akhir), kananA = Math.max(kiriZ + 1, akhir - 13);
  const titik = '...............................';
  const ttd = (kiri, kanan, gayaK, gayaR, tinggiBaris) => {
    const b = barisKosong(); b[kiriA] = sel(kiri, gayaK); b[kananA] = sel(kanan, gayaR); baris.push(b);
    const n = baris.length; gabung.push(`${kol(kiriA)}${n}:${kol(kiriZ)}${n}`, `${kol(kananA)}${n}:${kol(akhir)}${n}`);
    if (tinggiBaris) tinggi[n] = tinggiBaris;
  };
  ttd('Mengetahui,', `Galang, ${d.tanggalCetak}`, G.polosTengah, G.polosTengah);
  ttd('Kepala Sekolah', `Wali Kelas ${d.kelas}`, G.tebalTengah, G.tebalTengah);
  ttd('', '', G.polosTengah, G.polosTengah, 62);
  ttd(d.kepsek.nama || titik, d.wali.nama || titik, G.nama, G.nama);
  ttd('NIP. ' + (d.kepsek.nip || titik), 'NIP. ' + (d.wali.nip || titik), G.polosTengah, G.polosTengah);
  return { nama: `Kelas ${d.kelas} ${BULAN_ID[bl - 1]} ${th}`, lebar, baris, gabung, tinggi };
}
if (typeof module !== 'undefined') module.exports = { lembarLaporan };

/* ---------- Panel Laporan (hanya di browser) ---------- */
if (typeof document !== 'undefined') {
  Object.assign(TEKS.id, { galatLaporan: 'Gagal membuat laporan: {0}' });
  Object.assign(TEKS.en, { galatLaporan: 'Could not create the report: {0}' });
  const simpanJSON = (k, v) => simpanLokal(k, JSON.stringify(v));
  const bacaJSON = k => { try { return JSON.parse(bacaLokal(k)) || {}; } catch (e) { return {}; } };
  $('lapKelas').innerHTML = KELAS_SAH.map(k => `<option value="${k}">${k}</option>`).join('');

  function isiWali() {
    const w = bacaJSON('wali_' + $('lapKelas').value);
    $('lapWali').value = w.nama || ''; $('lapWaliNip').value = w.nip || '';
  }
  $('lapKelas').onchange = isiWali;
  $('bLaporan').onclick = () => {
    bukaMenu(false);
    $('lapKelas').value = kelas; $('lapKelas').disabled = !!masuk; $('lapBulan').value = hariIni().slice(0, 7);
    const k = bacaJSON('kepsek'); $('lapKepsek').value = k.nama || ''; $('lapKepsekNip').value = k.nip || '';
    isiWali();
    $('sandiLaporan').value = (masuk && masuk.sandi) || '';
    $('panelLaporan').hidden = false;
  };
  $('bTutupLaporan').onclick = () => $('panelLaporan').hidden = true;

  function unduhBerkas(blob, nama) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
  }
  function tanggalPanjang(d) { return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`; }

  $('fLaporan').onsubmit = async e => {
    e.preventDefault();
    const tombol = e.submitter; tombol.disabled = true;
    try {
      const kls = $('lapKelas').value, bulan = $('lapBulan').value;
      const kepsek = { nama: $('lapKepsek').value.trim(), nip: $('lapKepsekNip').value.trim() };
      const wali = { nama: $('lapWali').value.trim(), nip: $('lapWaliNip').value.trim() };
      const r = await api({ aksi: 'laporan', sandi: $('sandiLaporan').value, kelas: kls, bulan });
      simpanJSON('kepsek', kepsek); simpanJSON('wali_' + kls, wali);
      const nama = `Laporan_Absensi_Kelas${kls}_${bulan}.xlsx`;
      unduhBerkas(buatXLSX(lembarLaporan({ ...r, kepsek, wali, tanggalCetak: tanggalPanjang(new Date()) })), nama);
      pesan(t('laporanSiap', nama));
    } catch (err) { pesan(t('galatLaporan', terjemah(err.message))); }
    tombol.disabled = false;
  };
  terapkan();
}
