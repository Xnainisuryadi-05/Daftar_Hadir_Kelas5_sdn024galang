/* Jurnal Harian (unggah file per kelas) dan tombol Hadir Semua */
Object.assign(TEKS.id, {
  jurnal: 'Jurnal Harian', jurnalSub: 'Upload file', jurnalJudul: 'Judul / catatan (boleh kosong)', jurnalJudulPh: 'Contoh: Matematika - Pecahan',
  jurnalFile: 'Pilih file jurnal', jurnalBatas: 'PDF, Word, Excel, atau foto (JPG/PNG). Maksimal 5 MB.', jurnalUnggah: 'Unggah jurnal',
  jurnalDaftar: 'Jurnal yang sudah diunggah', jurnalKosong: 'Belum ada jurnal untuk kelas ini.', jurnalLogin: 'Masuk sebagai guru dulu di menu Login Guru.',
  jurnalInfo: 'Kelas {0}. Jurnal tersimpan di Google Drive sekolah.', jurnalOk: 'Jurnal berhasil diunggah.', jurnalBesar: 'Ukuran file maksimal 5 MB.',
  jurnalJenis: 'Jenis file harus PDF, Word, Excel, atau gambar.', jurnalHapusTanya: 'Hapus jurnal ini?', jurnalHapusOk: 'Jurnal dihapus.', unduhJurnal: 'Unduh', hapus: 'Hapus',
  hadirSemua: '✔ Hadir Semua', hadirSemuaOk: '{0} siswa ditandai Hadir. Ubah yang tidak hadir lalu tekan Simpan absensi.', hadirSemuaKosong: 'Semua siswa sudah punya status.'
});
Object.assign(TEKS.en, {
  jurnal: 'Daily Journal', jurnalSub: 'Upload file', jurnalJudul: 'Title / note (optional)', jurnalJudulPh: 'e.g. Math - Fractions',
  jurnalFile: 'Choose journal file', jurnalBatas: 'PDF, Word, Excel, or photo (JPG/PNG). Max 5 MB.', jurnalUnggah: 'Upload journal',
  jurnalDaftar: 'Uploaded journals', jurnalKosong: 'No journals for this class yet.', jurnalLogin: 'Log in as a teacher first in the Teacher Login menu.',
  jurnalInfo: 'Class {0}. Journals are stored in the school Google Drive.', jurnalOk: 'Journal uploaded.', jurnalBesar: 'File size must be 5 MB or less.',
  jurnalJenis: 'File must be PDF, Word, Excel, or an image.', jurnalHapusTanya: 'Delete this journal?', jurnalHapusOk: 'Journal deleted.', unduhJurnal: 'Download', hapus: 'Delete',
  hadirSemua: '✔ All Present', hadirSemuaOk: '{0} students marked Present. Change absentees, then tap Save attendance.', hadirSemuaKosong: 'All students already have a status.'
});

/* ---------- Hadir Semua: mempermudah absensi manual ---------- */
$('bHadirSemua').onclick = () => {
  let n = 0;
  siswa.forEach(s => { if (!s.status) { s.status = 'Hadir'; s.tersimpan = false; n++; } }); // status yang sudah diisi (Sakit/Izin/Alpa) tidak ditimpa
  if (n) { berubah = true; gambar(); pesan(t('hadirSemuaOk', n)); } else pesan(t('hadirSemuaKosong'));
};

/* ---------- Jurnal Harian ---------- */
let jurnalDaftar = [];
const JENIS_OK = /\.(pdf|docx?|xlsx?|jpe?g|png)$/i;
function gambarJurnal() {
  $('jurnalIsi').innerHTML = jurnalDaftar.map(j => `<div class="hRow"><span style="flex:1;min-width:0"><b>${esc(j.judul)}</b><br><span class="kecil">${esc(j.tanggal)} · ${j.kb} KB</span></span>
    <button type="button" class="abu" data-jd="${esc(j.id)}" style="padding:8px 10px;font-size:13px">${t('unduhJurnal')}</button>
    <button type="button" class="abu" data-jh="${esc(j.id)}" style="padding:8px 10px;font-size:13px">${t('hapus')}</button></div>`).join('')
    || `<p class="kecil">${t('jurnalKosong')}</p>`;
}
async function muatJurnal() {
  try { jurnalDaftar = (await api({ aksi: 'jurnal_daftar', sandi: masuk.sandi, kelas })).jurnal; gambarJurnal(); }
  catch (err) { pesan(terjemah(err.message)); }
}
addEventListener('bahasa', () => { if (!$('panelJurnal').hidden) { $('jurnalInfo').textContent = t('jurnalInfo', kelas); gambarJurnal(); } });
$('bJurnal').onclick = () => {
  if (!masuk || masuk.peran !== 'guru') { pesan(t('jurnalLogin')); return; }
  bukaMenu(false); $('fJurnal').reset();
  $('jurnalTanggal').value = hariIni(); $('jurnalInfo').textContent = t('jurnalInfo', kelas);
  $('panelJurnal').hidden = false; muatJurnal();
};
$('bTutupJurnal').onclick = () => { $('panelJurnal').hidden = true; };
$('fJurnal').onsubmit = async e => {
  e.preventDefault();
  const f = $('jurnalFile').files[0];
  if (!f) return;
  if (!JENIS_OK.test(f.name)) return pesan(t('jurnalJenis'));
  if (f.size > 5 * 1024 * 1024) return pesan(t('jurnalBesar'));
  const tombol = $('bJurnalUnggah'); tombol.disabled = true;
  try {
    const data = await new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = gagal; r.readAsDataURL(f); });
    await api({ aksi: 'jurnal_unggah', sandi: masuk.sandi, kelas, tanggal: $('jurnalTanggal').value, judul: $('jurnalJudul').value.trim(), nama: f.name, data, guru: masuk.guru });
    $('fJurnal').reset(); $('jurnalTanggal').value = hariIni();
    pesan(t('jurnalOk')); await muatJurnal();
  } catch (err) { pesan(terjemah(err.message)); }
  tombol.disabled = false;
};
$('jurnalIsi').onclick = async e => {
  const d = e.target.closest('[data-jd]'), h = e.target.closest('[data-jh]');
  try {
    if (d) {
      d.disabled = true;
      const r = await api({ aksi: 'jurnal_ambil', sandi: masuk.sandi, kelas, id: d.dataset.jd });
      const url = URL.createObjectURL(new Blob([bacaBase64(r.data)], { type: r.jenis || 'application/octet-stream' }));
      const a = document.createElement('a'); a.href = url; a.download = r.nama; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000); d.disabled = false;
    } else if (h) {
      if (!confirm(t('jurnalHapusTanya'))) return;
      await api({ aksi: 'jurnal_hapus', sandi: masuk.sandi, kelas, id: h.dataset.jh });
      pesan(t('jurnalHapusOk')); await muatJurnal();
    }
  } catch (err) { pesan(terjemah(err.message)); }
};
terapkan();
