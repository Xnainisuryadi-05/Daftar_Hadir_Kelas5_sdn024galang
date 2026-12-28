/* Menu Hapus Siswa (khusus admin) */
Object.assign(TEKS.id, {
  hapusSiswa: 'Hapus Siswa', tampilSiswa: 'Tampilkan daftar siswa', hapusInfo: 'Pilih kelas dan masukkan sandi admin. Riwayat absensi lama tetap tersimpan, tetapi siswa yang dihapus tidak bisa discan lagi.',
  hapusTerpilih: 'Hapus terpilih ({0})', hapusKosong: 'Belum ada siswa yang dipilih.', hapusTanya: 'Hapus {0} siswa dari kelas {1}? Tindakan ini tidak bisa dibatalkan.',
  hapusOk: '{0} siswa dihapus.', hapusTidakAda: 'Kelas ini belum punya siswa.'
});
Object.assign(TEKS.en, {
  hapusSiswa: 'Delete Students', tampilSiswa: 'Show student list', hapusInfo: 'Choose a class and enter the admin password. Past attendance history is kept, but deleted students can no longer be scanned.',
  hapusTerpilih: 'Delete selected ({0})', hapusKosong: 'No student selected.', hapusTanya: 'Delete {0} students from class {1}? This cannot be undone.',
  hapusOk: '{0} students deleted.', hapusTidakAda: 'This class has no students yet.'
});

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
    // sandi admin juga diterima sebagai sandi guru untuk membaca daftar kelas
    const r = await api({ aksi: 'kelas', sandi: $('sandiHapus').value, tanggal: hariIni(), kelas: $('hapusKelas').value });
    hapusData = { kelas: $('hapusKelas').value, sandi: $('sandiHapus').value, siswa: r.siswa };
    gambarHapus();
  } catch (err) { pesan(terjemah(err.message)); }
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
  } catch (err) { pesan(terjemah(err.message)); $('bHapusPilih').disabled = false; }
};
terapkan();
