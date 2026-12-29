/* Menu Hapus Siswa (khusus admin) */
Object.assign(TEKS.id, {
  hapusSiswa: 'Hapus Siswa', tampilSiswa: 'Tampilkan daftar siswa', hapusInfo: 'Pilih kelas dan masukkan sandi admin. Riwayat absensi lama tetap tersimpan, tetapi siswa yang dihapus tidak bisa discan lagi.',
  hapusTerpilih: 'Hapus terpilih ({0})', hapusKosong: 'Belum ada siswa yang dipilih.', hapusTanya: 'Hapus {0} siswa dari kelas {1}? Tindakan ini tidak bisa dibatalkan.',
  hapusOk: '{0} siswa dihapus.', serverLama: 'Kode Apps Script belum diperbarui. Tempel Code.gs terbaru lalu Terapkan > Kelola penerapan > Edit > Versi baru.', hapusTidakAda: 'Kelas ini belum punya siswa.'
});
Object.assign(TEKS.en, {
  hapusSiswa: 'Delete Students', tampilSiswa: 'Show student list', hapusInfo: 'Choose a class and enter the admin password. Past attendance history is kept, but deleted students can no longer be scanned.',
  hapusTerpilih: 'Delete selected ({0})', hapusKosong: 'No student selected.', hapusTanya: 'Delete {0} students from class {1}? This cannot be undone.',
  hapusOk: '{0} students deleted.', serverLama: 'The Apps Script code is outdated. Paste the latest Code.gs, then Deploy > Manage deployments > Edit > New version.', hapusTidakAda: 'This class has no students yet.'
});

// Server yang sudah diperbarui selalu menjawab "Kata sandi admin ..." untuk aksi admin.
// Jawaban "Kata sandi salah" polos berarti kode Apps Script di Spreadsheet masih versi lama.
function galatAdmin(err) {
  return err.message === TEKS.id.salahSandi ? t('serverLama') : terjemah(err.message);
}
let hapusData = { kelas: '', sandi: '', siswa: [] };
function isiHapusKelas() {
  const v = $('hapusKelas').value || kelas;
  $('hapusKelas').innerHTML = $('loginKelas').innerHTML; $('hapusKelas').value = v;
}
addEventListener('bahasa', isiHapusKelas);
function hitungPilih() {
  const n = document.querySelectorAll('#hapusIsi input:checked').length;
  $('bHapusPilih').textContent = t('hapusTerpilih', n); $('bHapusPilih').disabled = !n;
}
function gambarHapus() {
  $('hapusDaftar').hidden = false;
  $('hapusIsi').innerHTML = hapusData.siswa.map(s =>
    `<label class="hRow"><input type="checkbox" value="${esc(s.nis)}"><span><b>${esc(s.nama)}</b><br><span class="kecil">NIS ${esc(s.nis)}</span></span></label>`).join('')
    || `<p class="kecil">${t('hapusTidakAda')}</p>`;
  $('hapusIsi').querySelectorAll('input').forEach(c => c.onchange = hitungPilih);
  $('bHapusPilih').hidden = !hapusData.siswa.length;
  hitungPilih();
}
$('bHapusSiswa').onclick = () => { bukaMenu(false); $('fHapus').reset(); $('hapusDaftar').hidden = true; isiHapusKelas(); $('panelHapus').hidden = false; };
$('bTutupHapus').onclick = () => { $('panelHapus').hidden = true; $('sandiHapus').value = ''; hapusData = { kelas: '', sandi: '', siswa: [] }; };
$('fHapus').onsubmit = async e => {
  e.preventDefault();
  const tombol = $('bTampilHapus'); tombol.disabled = true;
  try {
    const r = await api({ aksi: 'siswa_daftar', sandiAdmin: $('sandiHapus').value, kelas: $('hapusKelas').value });
    hapusData = { kelas: $('hapusKelas').value, sandi: $('sandiHapus').value, siswa: r.siswa };
    gambarHapus();
  } catch (err) { pesan(galatAdmin(err)); }
  tombol.disabled = false;
};
$('bHapusPilih').onclick = async () => {
  const nis = [...document.querySelectorAll('#hapusIsi input:checked')].map(c => c.value);
  if (!nis.length) return pesan(t('hapusKosong'));
  if (!confirm(t('hapusTanya', nis.length, hapusData.kelas))) return;
  $('bHapusPilih').disabled = true;
  try {
    const r = await api({ aksi: 'hapus_siswa', sandiAdmin: hapusData.sandi, kelas: hapusData.kelas, nis });
    hapusData.siswa = hapusData.siswa.filter(s => !nis.includes(s.nis));
    gambarHapus(); pesan(t('hapusOk', r.hapus));
    if (sesi && sesi.kelas === hapusData.kelas) { siswa = siswa.filter(s => !nis.includes(s.nis)); gambar(); }
  } catch (err) { pesan(galatAdmin(err)); $('bHapusPilih').disabled = false; }
};
terapkan();
