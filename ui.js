const KELAS_SAH = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];
/* Menu, bahasa, tema, dan jam */
const simpanLokal = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const bacaLokal = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };

const TEKS = {
  id: {
    judul: 'ABSENSI SISWA', contoh: 'MODE CONTOH: nama siswa rekaan, data belum masuk Spreadsheet. Sandi: contoh · Kode orang tua: CONTOH01. Untuk uji scan, buka Cetak kartu QR.',
    guru: 'Guru', ortu: 'Orang Tua', pilihKelas: 'Pilih kelas', kelas: 'Kelas', namaGuru: 'Nama guru', sandi: 'Kata sandi', tanggal: 'Tanggal', buka: 'Buka daftar siswa',
    mulaiScan: 'Mulai scan QR', cetakQR: 'Cetak kartu QR', arahkan: 'Arahkan kartu QR ke kamera', ganti: 'Ganti kamera', selesai: 'Selesai scan',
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
    judul: 'STUDENT ATTENDANCE', contoh: 'DEMO MODE: made-up student names, nothing is saved to the Spreadsheet. Password: contoh · Parent code: CONTOH01. To test scanning, open Print QR cards.',
    guru: 'Teacher', ortu: 'Parent', pilihKelas: 'Choose class', kelas: 'Class', namaGuru: 'Teacher name', sandi: 'Password', tanggal: 'Date', buka: 'Open student list',
    mulaiScan: 'Start QR scan', cetakQR: 'Print QR cards', arahkan: 'Point the QR card at the camera', ganti: 'Switch camera', selesai: 'Finish scanning',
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
  loginMenu: 'Login', masuk: 'Masuk', keluar: 'Keluar', selamat: 'Selamat datang', tamuInfo: 'Silakan masuk lewat menu ☰ untuk mengisi atau melihat absensi.',
  masukGuru: 'Masuk sebagai guru: {0}', masukOrtu: 'Masuk sebagai orang tua: {0}', keluarUbah: 'Perubahan belum disimpan. Keluar?', pilihKelasDD: 'Kelas {0}',
  login: ['Buka menu ☰ lalu isi bagian Login.', 'Guru: pilih tab Guru, isi nama dan kata sandi, lalu tekan Masuk.', 'Pilih kelas (1A sampai 6B) dan tanggal di halaman utama; daftar siswa muncul otomatis.', 'Orang tua: pilih tab Orang Tua, isi kode anak dari wali kelas, lalu tekan Masuk.'],
  qr: ['Masuk sebagai guru dan pilih kelasnya.', 'Tekan Cetak kartu QR.', 'Tekan Cetak, lalu pilih printer atau Simpan sebagai PDF.', 'Gunting dan laminating, satu kartu untuk tiap siswa.']
});
Object.assign(TEKS.en, {
  loginMenu: 'Login', masuk: 'Log in', keluar: 'Log out', selamat: 'Welcome', tamuInfo: 'Please log in from the ☰ menu to take or view attendance.',
  masukGuru: 'Logged in as teacher: {0}', masukOrtu: 'Logged in as parent: {0}', keluarUbah: 'Changes are not saved. Log out?', pilihKelasDD: 'Class {0}',
  login: ['Open the ☰ menu and fill in the Login section.', 'Teacher: choose the Teacher tab, enter your name and password, then tap Log in.', 'Choose the class (1A to 6B) and date on the main page; the student list appears automatically.', 'Parent: choose the Parent tab, enter the child code from the homeroom teacher, then tap Log in.'],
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
