# Absensi Siswa Kelas 1-6 - SD Negeri 024 Galang

Isi paket:
- `backend/Code.gs` : kode untuk Google Spreadsheet (penyimpanan dan laporan)
- `aplikasi/`       : aplikasi HP untuk guru dan orang tua

Aplikasi tidak lagi memiliki data contoh. Semua data berasal dari Spreadsheet Anda, jadi sambungkan dulu `config.js` (Bagian A langkah 7).

## A. Spreadsheet (database)
1. Unggah `Database_Absensi_SDN024_Galang.xlsx` ke Google Drive (akun Google sekolah), buka dengan Google Sheets, lalu **File > Simpan sebagai Google Spreadsheet**. Lembar Siswa, Absensi, dan Rekap sudah siap. (Atau buat Spreadsheet kosong, lalu jalankan menu Siapkan lembar.)
2. Ekstensi > Apps Script. Hapus isi Code.gs, tempel isi `backend/Code.gs`, simpan.
3. Muat ulang Spreadsheet. Muncul menu **Absensi**. Jalankan urut:
   - 1. Siapkan lembar (izinkan akses saat diminta, lalu jalankan lagi bila perlu)
   - 2. Atur kata sandi guru
4. Isi lembar **Siswa**: NIS (tidak boleh kembar, termasuk antar kelas), kelas (**1A** sampai **6B**, kolom G), nama, nama orang tua, No HP, email (boleh kosong). Kolom Kode Orang Tua dan Kode QR dibiarkan kosong.
5. Menu Absensi > 3. Buat kode orang tua dan QR.
6. Di Apps Script: Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**. Salin URL yang berakhiran `/exec`.
7. Tempel URL itu di `aplikasi/config.js`:  `const API_URL = 'https://script.google.com/macros/s/..../exec';`

Jika Code.gs diubah: Deploy > Manage deployments > Edit > Version: New version.

## B. Hosting gratis (GitHub Pages)
1. Buat akun GitHub, lalu repositori bernama persis `NAMAAKUN.github.io` (public).
2. Unggah semua file di dalam folder `aplikasi` ke halaman utama repositori (bukan foldernya).
3. File tersembunyi sering terlewat. Buat lewat Add file > Create new file: `.nojekyll` (kosong) dan `.well-known/assetlinks.json` (salin isinya).
4. Buka `https://NAMAAKUN.github.io`. Di Chrome HP, menu > Instal aplikasi. Sampai di sini aplikasi sudah bisa dipakai tanpa Play Store.

Repositori ini publik: jangan pernah mengunggah data siswa atau kata sandi ke sana. URL `/exec` akan terlihat, tetapi data tetap butuh sandi guru atau kode anak.

## C. Terbit di Play Store
1. Daftar Google Play Console (biaya sekali bayar US$25, perlu verifikasi identitas).
2. Buka https://www.pwabuilder.com, masukkan alamat aplikasi, pilih Package for stores > Android.
   - Package ID: `id.sch.sdn024galang.absen`
   - Pastikan target API 36 atau lebih tinggi.
   - Unduh paket. **Simpan file kunci (keystore) dan sandinya**, jangan sampai hilang.
3. Di Play Console buat aplikasi, unggah file `.aab` ke Closed testing.
4. Salin sidik jari SHA-256 (App integrity > App signing) ke `.well-known/assetlinks.json` di GitHub. Jika tidak, bilah alamat browser tampil di dalam aplikasi.
5. Lengkapi:
   - Kebijakan privasi: `https://NAMAAKUN.github.io/privasi.html` (isi dulu email sekolah)
   - Data safety: nama, email, nomor HP, ID siswa, informasi kehadiran/sakit
   - Target audiens: 18 tahun ke atas (penggunanya guru dan orang tua)
   - App access: siapkan siswa uji di Spreadsheet (mis. "Siswa Uji"), lalu beri peninjau Play Store kata sandi guru khusus uji dan kode anak uji itu. Ganti kata sandi guru setelah peninjauan selesai.
   - Izin kamera dipakai untuk scan QR
   - Screenshot minimal 2, ikon 512x512 (`icon-512.png`), feature graphic 1024x500
6. Akun **pribadi** baru: wajib uji tertutup dengan minimal 12 penguji selama 14 hari berturut-turut (orang tua dan guru bisa diajak), baru bisa mengajukan rilis produksi. Akun **organisasi** tidak terkena aturan ini, tetapi perlu nomor D-U-N-S.

## D. Kartu QR (sekali saja)
1. Buka aplikasi di komputer (Chrome), pilih kelas, masuk, tekan **Cetak kartu QR** > Cetak.
2. Gunting dan laminating. Bagikan satu kartu untuk tiap anak.

## E. Pemakaian harian
1. Guru: buka ☰ > Login Guru > pilih **Guru kelas** (1A–6B) > isi sandi kelas > Masuk. Daftar siswa kelasnya terbuka otomatis > **Mulai scan QR**. Setiap kartu yang terbaca berbunyi **BEEP** (nada tinggi = berhasil, nada rendah = gagal).
2. Anak menunjukkan kartunya ke kamera satu per satu. Tunggu tanda hijau sebelum giliran berikutnya.
3. Tekan **Selesai scan**. Anak yang sakit, izin, atau alpa ditandai manual, lalu **Simpan**.
4. Kabari orang tua lewat tombol WhatsApp. Jika email diisi, email hadir terkirim otomatis saat anak scan.
5. Orang tua: tidak perlu login. Masukkan kode anak dari wali kelas satu kali saja; setelah itu kehadiran anak langsung tampil setiap aplikasi dibuka. Satu HP bisa menyimpan beberapa anak.
6. Laporan ada di lembar **Absensi** dan **Rekap** (saring kolom Kelas).

Guru sebaiknya tetap mengawasi saat scan, supaya anak tidak memindai kartu temannya.

## F. Tambah siswa lewat file
1. Menu ☰ > **Tambah Siswa** > Unduh format Excel.
2. Isi satu baris per siswa, simpan sebagai .xlsx atau .csv.
3. Masukkan **sandi admin** (guru tidak bisa), pilih file, periksa daftarnya, lalu **Simpan ke Spreadsheet**.
NIS yang sudah ada dilewati; untuk memperbaiki data lama, ubah langsung di lembar Siswa.
Fitur ini memerlukan Code.gs terbaru yang diterbitkan sebagai **New version**.

## G. Laporan bulanan (Excel)
Menu ☰ > **Laporan**: pilih kelas dan bulan, isi nama dan NIP kepala sekolah serta wali kelas (tersimpan di HP untuk bulan berikutnya), lalu **Unduh Excel**. Isinya tabel hadir/sakit/izin/alpa per tanggal beserta jumlahnya, lalu tanda tangan Kepala Sekolah di kiri dan Wali Kelas di kanan dengan NIP di bawah nama. File siap dicetak (A4 landscape).

## H. Pemutar MP3 (khusus admin untuk unggah)
1. Di Spreadsheet: menu Absensi > **4. Atur kata sandi admin (musik)**. Sandi admin harus berbeda dari sandi guru.
2. Pertama kali tempel Code.gs baru, Apps Script meminta izin tambahan **Google Drive** (lagu disimpan di folder "Musik Absensi SDN024" di Drive Anda). Izinkan, lalu terbitkan **New version**.
3. Semua orang bisa memutar lagu lewat ☰ > Pemutar MP3. Hanya yang tahu sandi admin yang bisa membuka bagian "Khusus Admin" untuk mengunggah (MP3 maksimal 8 MB) atau menghapus.
4. Unggah hanya musik yang Anda punya hak memakainya.

## I. Hanya admin yang boleh edit
- Edit data (Tambah Siswa), mengatur sandi guru tiap kelas, dan kelola musik: **wajib sandi admin** (menu Absensi > 4. Atur kata sandi admin).
- Guru kelas hanya bisa membuka **kelasnya sendiri**, mengisi absensi, dan mengunduh laporan kelasnya.
- Atur sandi tiap guru kelas: ☰ > **Atur Sandi Guru (Admin)** > pilih kelas, isi sandi admin dan sandi baru (minimal 8 karakter). Kelas yang belum diberi sandi sendiri memakai sandi guru umum (menu Absensi > 2). Sandi admin juga bisa membuka kelas mana pun.
Lupa sandi guru: admin mengaturnya lagi lewat menu di atas.

## Batasan
- Kode anak adalah satu-satunya "kunci" untuk orang tua. Siapa pun yang mengetahui kodenya dapat melihat kehadiran anak itu; jangan membagikannya di grup umum.
- WhatsApp tidak terkirim otomatis; guru menekan tombol kirim. Otomatis penuh butuh layanan berbayar.
- Email otomatis terkirim bila email orang tua diisi (akun Gmail gratis dibatasi sekitar 100 penerima per hari).
- Scan dan simpan absensi perlu internet.
- Email dibatasi sekitar 100 penerima per hari; 5A dan 5B dengan email hadir bisa mendekati batas itu.
- Kode anak bersifat rahasia; siapa pun yang tahu kodenya bisa melihat kehadiran anak itu.
- Minta persetujuan orang tua dan kepala sekolah sebelum memasukkan data siswa.

## J. Jurnal Harian dan Hadir Semua
- **Jurnal Harian**: guru login > ☰ > Jurnal Harian > pilih tanggal, isi judul (boleh kosong), pilih file (PDF, Word, Excel, JPG/PNG, maksimal 5 MB) > Unggah. File tersimpan di Google Drive folder "Jurnal Harian SDN024", daftarnya di tab **Jurnal** Spreadsheet. Guru hanya melihat jurnal kelasnya sendiri dan bisa mengunduh atau menghapusnya.
- **Hadir Semua**: di halaman absensi, tombol hijau menandai semua siswa yang masih kosong menjadi Hadir (status Sakit/Izin/Alpa yang sudah diisi tidak ditimpa). Ubah yang tidak hadir, lalu tekan Simpan absensi.
