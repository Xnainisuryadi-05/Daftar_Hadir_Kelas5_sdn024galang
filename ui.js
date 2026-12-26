const KELAS_SAH = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];
/* Menu, bahasa, tema, dan jam */
const simpanLokal = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const bacaLokal = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };

const TEKS = {
  id: {
    judul: 'ABSENSI SISWA',
    guru: 'Guru', ortu: 'Orang Tua', pilihKelas: 'Pilih kelas', kelas: 'Kelas', namaGuru: 'Nama guru', guruKelas: 'Guru kelas', sandiAdmin: 'Kata sandi admin', sandi: 'Kata sandi', tanggal: 'Tanggal', buka: 'Buka daftar siswa',
    mulaiScan: 'Mulai scan QR', cetakQR: 'Cetak kartu QR', arahkan: 'Arahkan kartu QR ke kamera, otomatis terbaca', ganti: 'Ganti kamera', selesai: 'Selesai scan', matikanKamera: 'Matikan kamera',
    kodeAnak: 'Kode anak (dari wali kelas)', lihat: 'Lihat kehadiran', simpan: 'Simpan absensi', cetak: 'Cetak', kembali: 'Kembali',
    Hadir: 'Hadir', Sakit: 'Sakit', Izin: 'Izin', Alpa: 'Alpa', ket: 'Keterangan (boleh kosong)', wa: 'Kabari orang tua via WhatsApp',
    kosong: 'Belum ada siswa kelas ini di lembar Siswa.', tanpaQR: 'Belum ada kode QR', bulanIni: 'Bulan ini', belumAda: 'Belum ada data.',
    gantiKelas: 'Perubahan belum disimpan. Ganti kelas?', muatUlang: 'Perubahan belum disimpan. Tetap muat ulang?', simpanDulu: 'Simpan dulu perubahan sebelum scan',
    kamera: 'Kamera tidak bisa dibuka. Izinkan akses kamera.', menyimpan: 'Menyimpan... tunggu', sudah: '{0} sudah absen', berhasil: '✓ {0} HADIR {1}',
    nihil: 'Tidak ada perubahan untuk disimpan', tersimpan: 'Tersimpan: {0} siswa. Belum diabsen: {1}. Email: {2}', gagal: 'Gagal menyimpan: {0}',
    salahSandi: 'Kata sandi salah', salahKode: 'Kode tidak ditemukan', salahKartu: 'Kartu tidak dikenal', bukanKelas: '{0} bukan siswa kelas {1}',
    menu: 'Menu', tutup: 'Tutup', setting: 'Pengaturan', bahasa: 'Bahasa', tema: 'Tema / tampilan', jam: 'Jam di bilah atas',
    merah: 'Merah', biru: 'Biru', hijau: 'Hijau', ungu: 'Ungu', gelap: 'Gelap', digital: 'Digital', analog: 'Analog', keduanya: 'Keduanya',
    bantuan: 'Bantuan', loginJudul: 'Cara login', qrJudul: 'Cara cetak kode QR siswa', tentang: 'Tentang', dibuat: 'Dibuat oleh Mr. Xnaini',
    login: ['Guru: pilih tab Guru, lalu kelasnya (1A sampai 6B).', 'Isi nama guru, kata sandi, dan tanggal.', 'Tekan Buka daftar siswa.', 'Orang tua: pilih tab Orang Tua, isi kode anak dari wali kelas, lalu tekan Lihat kehadiran.'],
    qr: ['Login sebagai guru dan pilih kelasnya.', 'Tekan Buka daftar siswa.', 'Tekan Cetak kartu QR.', 'Tekan Cetak, lalu pilih printer atau Simpan sebagai PDF.', 'Gunting dan laminating, satu kartu untuk tiap siswa.']
  },
  en: {
    judul: 'STUDENT ATTENDANCE',
    guru: 'Teacher', ortu: 'Parent', pilihKelas: 'Choose class', kelas: 'Class', namaGuru: 'Teacher name', guruKelas: 'Class teacher', sandiAdmin: 'Admin password', sandi: 'Password', tanggal: 'Date', buka: 'Open student list',
    mulaiScan: 'Start QR scan', cetakQR: 'Print QR cards', arahkan: 'Point the QR card at the camera', ganti: 'Switch camera', selesai: 'Finish scanning', matikanKamera: 'Turn off camera',
    kodeAnak: 'Child code (from homeroom teacher)', lihat: 'View attendance', simpan: 'Save attendance', cetak: 'Print', kembali: 'Back',
    Hadir: 'Present', Sakit: 'Sick', Izin: 'Excused', Alpa: 'Absent', ket: 'Note (optional)', wa: 'Notify parent via WhatsApp',
    kosong: 'No students of this class in the Siswa sheet yet.', tanpaQR: 'No QR code yet', bulanIni: 'This month', belumAda: 'No data yet.',
    gantiKelas: 'Changes are not saved. Switch class?', muatUlang: 'Changes are not saved. Reload anyway?', simpanDulu: 'Save your changes before scanning',
    kamera: 'Cannot open the camera. Please allow camera access.', menyimpan: 'Saving... please wait', sudah: '{0} already checked in', berhasil: '✓ {0} PRESENT {1}',
    nihil: 'No changes to save', tersimpan: 'Saved: {0} students. Not marked: {1}. Emails: {2}', gagal: 'Could not save: {0}',
    salahSandi: 'Wrong password', salahKode: 'Code not found', salahKartu: 'Unknown card', bukanKelas: '{0} is not in class {1}',
    menu: 'Menu', tutup: 'Close', setting: 'Settings', bahasa: 'Language', tema: 'Theme / appearance', jam: 'Clock in the top bar',
    merah: 'Red', biru: 'Blue', hijau: 'Green', ungu: 'Purple', gelap: 'Dark', digital: 'Digital', analog: 'Analog', keduanya: 'Both',
    bantuan: 'Help', loginJudul: 'How to log in', qrJudul: 'How to print student QR codes', tentang: 'About', dibuat: 'Made by Mr. Xnaini',
    login: ['Teacher: choose the Teacher tab, then the class (1A to 6B).', 'Enter your name, password, and the date.', 'Tap Open student list.', 'Parent: choose the Parent tab, enter the child code from the homeroom teacher, then tap View attendance.'],
    qr: ['Log in as a teacher and choose the class.', 'Tap Open student list.', 'Tap Print QR cards.', 'Tap Print, then choose a printer or Save as PDF.', 'Cut and laminate, one card per student.']
  }
};
Object.assign(TEKS.id, {
  sudahAda: 'Kode ini sudah ditambahkan.', loginGuru: 'Login Guru', tambahAnak: 'Tambah', segarkan: 'Segarkan', hapusAnak: 'Hapus', riwayat: 'Riwayat', belumTersambung: 'Aplikasi belum disambungkan ke Spreadsheet. Isi API_URL di config.js.', hapusTanya: 'Hapus anak ini dari perangkat?', gagalMuat: 'Tidak bisa memuat {0}: {1}',
  laporan: 'Laporan', laporanInfo: 'Unduh laporan kehadiran bulanan (Excel) lengkap dengan kolom tanda tangan.', bulan: 'Bulan', kepsek: 'Kepala Sekolah', wali: 'Wali Kelas', namaLengkap: 'Nama lengkap beserta gelar', unduhExcel: 'Unduh Excel', laporanSiap: 'Laporan {0} siap diunduh.',
  musik: 'Pemutar MP3', daftarLagu: 'Daftar lagu', adminMusik: 'Khusus Admin: unggah dan hapus lagu', sandiAdmin: 'Kata sandi admin', bukaAdmin: 'Buka', adminAktif: 'Mode admin aktif. Maksimal 8 MB per file MP3.', judulLagu: 'Judul lagu', berkasMp3: 'File MP3', unggahLagu: 'Unggah', belumLagu: 'Belum ada lagu.', memuatLagu: 'Memuat...', laguOk: 'Lagu berhasil diunggah.', laguHapusOk: 'Lagu dihapus.', hapusLaguTanya: 'Hapus lagu ini?', bukanMp3: 'Pilih file .mp3 maksimal 8 MB.', adminDibuka: 'Mode admin dibuka.',
  laporanJudul: 'Cara mengunduh laporan', musikJudul: 'Cara memakai pemutar MP3',
  laporanBantu: ['Masuk sebagai guru lewat menu ☰.', 'Buka ☰ > Laporan.', 'Pilih kelas dan bulan, isi nama dan NIP kepala sekolah serta wali kelas.', 'Tekan Unduh Excel. File siap dicetak dengan tanda tangan kepala sekolah di kiri dan wali kelas di kanan.'],
  musikBantu: ['Buka ☰ > Pemutar MP3, lalu ketuk judul lagu untuk memutar.', 'Hanya admin yang bisa menambah atau menghapus lagu: buka bagian Khusus Admin dan isi kata sandi admin.'],
  loginMenu: 'Login', masuk: 'Masuk', keluar: 'Keluar', selamat: 'Selamat datang', tamuInfo: 'Masukkan kode anak dari wali kelas satu kali saja. Setelah itu kehadiran anak langsung tampil setiap aplikasi dibuka.',
  masukGuru: 'Masuk sebagai guru: {0}', masukOrtu: 'Masuk sebagai orang tua: {0}', keluarUbah: 'Perubahan belum disimpan. Keluar?', pilihKelasDD: 'Kelas {0}',
  login: ['Guru: buka menu ☰, pilih "Guru kelas" (1A sampai 6B) pada Login Guru, isi kata sandi kelas Anda, lalu tekan Masuk.', 'Daftar siswa kelas Anda muncul otomatis. Pilih tanggal bila perlu.', 'Orang tua: tidak perlu login. Isi kode anak dari wali kelas satu kali saja, lalu kehadiran anak langsung tampil.'],
  qr: ['Masuk sebagai guru dan pilih kelasnya.', 'Tekan Cetak kartu QR.', 'Tekan Cetak, lalu pilih printer atau Simpan sebagai PDF.', 'Gunting dan laminating, satu kartu untuk tiap siswa.']
});
Object.assign(TEKS.en, {
  sudahAda: 'This code is already added.', loginGuru: 'Teacher Login', tambahAnak: 'Add', segarkan: 'Refresh', hapusAnak: 'Remove', riwayat: 'History', belumTersambung: 'The app is not connected to the Spreadsheet yet. Set API_URL in config.js.', hapusTanya: 'Remove this child from this device?', gagalMuat: 'Cannot load {0}: {1}',
  laporan: 'Report', laporanInfo: 'Download the monthly attendance report (Excel) with signature blocks.', bulan: 'Month', kepsek: 'Principal', wali: 'Homeroom teacher', namaLengkap: 'Full name with titles', unduhExcel: 'Download Excel', laporanSiap: 'Report {0} is ready.',
  musik: 'MP3 Player', daftarLagu: 'Song list', adminMusik: 'Admin only: upload and delete songs', sandiAdmin: 'Admin password', bukaAdmin: 'Unlock', adminAktif: 'Admin mode is on. Maximum 8 MB per MP3 file.', judulLagu: 'Song title', berkasMp3: 'MP3 file', unggahLagu: 'Upload', belumLagu: 'No songs yet.', memuatLagu: 'Loading...', laguOk: 'Song uploaded.', laguHapusOk: 'Song deleted.', hapusLaguTanya: 'Delete this song?', bukanMp3: 'Choose an .mp3 file up to 8 MB.', adminDibuka: 'Admin mode unlocked.',
  laporanJudul: 'How to download the report', musikJudul: 'How to use the MP3 player',
  laporanBantu: ['Log in as a teacher from the ☰ menu.', 'Open ☰ > Report.', 'Choose the class and month, enter the principal and homeroom teacher names and NIP.', 'Tap Download Excel. The file is print-ready with the principal on the left and the homeroom teacher on the right.'],
  musikBantu: ['Open ☰ > MP3 Player, then tap a song title to play.', 'Only the admin can add or delete songs: open the Admin only section and enter the admin password.'],
  loginMenu: 'Login', masuk: 'Log in', keluar: 'Log out', selamat: 'Welcome', tamuInfo: "Enter the child code from the homeroom teacher just once. After that, your child's attendance shows every time you open the app.",
  masukGuru: 'Logged in as teacher: {0}', masukOrtu: 'Logged in as parent: {0}', keluarUbah: 'Changes are not saved. Log out?', pilihKelasDD: 'Class {0}',
  login: ['Teacher: open the ☰ menu, choose your class teacher entry (1A to 6B) under Teacher Login, enter your class password, then tap Log in.', 'Your class list appears automatically. Pick a date if needed.', 'Parent: no login needed. Enter the child code from the homeroom teacher once, then attendance shows right away.'],
  qr: ['Log in as a teacher and choose the class.', 'Tap Print QR cards.', 'Tap Print, then choose a printer or Save as PDF.', 'Cut and laminate, one card per student.']
});
const TEMA = { biru: '#0b4f9c', merah: '#b91c1c', hijau: '#047857', ungu: '#6d28d9', gelap: '#111827' };
const atur = {
  bahasa: bacaLokal('bahasa') === 'en' ? 'en' : 'id',
  tema: TEMA[bacaLokal('tema')] ? bacaLokal('tema') : 'biru',
  jam: ['digital', 'analog', 'keduanya'].includes(bacaLokal('jam')) ? bacaLokal('jam') : 'keduanya'
};
const t = (k, ...v) => String(TEKS[atur.bahasa][k] ?? k).replace(/\{(\d)\}/g, (_, i) => v[i]);
// Pesan dari server berbahasa Indonesia; terjemahkan yang umum
function terjemah(p) {
  if (p === 'NO_API') return t('belumTersambung');
  const k = ['salahSandi', 'salahKode', 'salahKartu'].find(x => TEKS.id[x] === p);
  if (k) return t(k);
  const m = String(p).match(/^(.*) bukan siswa kelas ([1-6][AB])$/);
  return m ? t('bukanKelas', m[1], m[2]) : p;
}

function detak() {
  const d = new Date(), j = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
  document.getElementById('jamDigital').textContent = [j, m, s].map(x => String(x).padStart(2, '0')).join(':');
  document.getElementById('hariTanggal').textContent = d.toLocaleDateString(atur.bahasa === 'en' ? 'en-GB' : 'id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  [['jJam', (j % 12) * 30 + m / 2], ['jMenit', m * 6], ['jDetik', s * 6]].forEach(([id, a]) =>
    document.getElementById(id).setAttribute('transform', `rotate(${a} 20 20)`));
}

function terapkan() {
  document.documentElement.lang = atur.bahasa;
  document.documentElement.dataset.tema = atur.tema;
  document.querySelector('meta[name=theme-color]').content = TEMA[atur.tema];
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll('[data-daftar]').forEach(e => e.innerHTML = TEKS[atur.bahasa][e.dataset.daftar].map(x => `<li>${x}</li>`).join(''));
  document.querySelectorAll('[data-atur]').forEach(b => b.classList.toggle('aktif', atur[b.dataset.atur] === b.dataset.nilai));
  document.querySelectorAll('[data-t-ph]').forEach(e => e.placeholder = t(e.dataset.tPh));
  document.getElementById('bMenu').setAttribute('aria-label', t('menu'));
  document.getElementById('jamDigital').hidden = atur.jam === 'analog';
  document.getElementById('jamAnalog').style.display = atur.jam === 'digital' ? 'none' : '';
  detak();
}

function bukaMenu(buka) {
  document.getElementById('laci').hidden = document.getElementById('tirai').hidden = !buka;
  document.getElementById('bMenu').setAttribute('aria-expanded', buka);
}
document.getElementById('bMenu').onclick = () => bukaMenu(true);
document.getElementById('bTutupMenu').onclick = document.getElementById('tirai').onclick = () => bukaMenu(false);
addEventListener('keydown', e => { if (e.key === 'Escape') bukaMenu(false); });
document.querySelectorAll('[data-atur]').forEach(b => b.onclick = () => {
  atur[b.dataset.atur] = b.dataset.nilai;
  simpanLokal(b.dataset.atur, b.dataset.nilai);
  terapkan();
  if (b.dataset.atur === 'bahasa') dispatchEvent(new Event('bahasa'));
});
terapkan();
setInterval(detak, 1000);
