# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## CBT Sekolah — Sistem Ujian dan Evaluasi Pembelajaran SMA

**Versi:** 1.0  
**Tanggal:** 19 Desember 2026  
**Status:** Baseline rancangan — perlu validasi sekolah dan uji teknis  
**Pemilik produk:** Sekolah / Tim Pengembang  
**Target pengguna:** Administrator sekolah, operator, guru, pengawas, kepala sekolah, dan siswa SMA

---

## Kendali Dokumen

| Item | Keterangan |
|---|---|
| Nama produk | CBT Sekolah |
| Jenis dokumen | Product Requirements Document |
| Versi | 1.0 |
| Status | Draft baseline untuk validasi kebutuhan |
| Bahasa antarmuka | Bahasa Indonesia |
| Platform | Web responsif, desktop/laptop sebagai perangkat utama guru dan pengawas; desktop/laptop/ponsel untuk siswa sesuai kebijakan sekolah |
| Prioritas produk | Kemudahan guru, keandalan ujian, integritas penilaian, operasional sekolah |

## 1. Ringkasan Produk

CBT Sekolah adalah aplikasi berbasis web untuk membantu SMA mengelola seluruh siklus ujian: menyiapkan data sekolah, menyusun dan mengimpor soal, membuat jadwal, membagikan peserta, menjalankan ujian, mengawasi pelaksanaan, mengoreksi jawaban, menerbitkan nilai, dan menghasilkan laporan.

Produk dirancang terutama untuk guru dan tenaga kependidikan yang tidak memiliki latar belakang IT. Guru harus dapat menggunakan dokumen Word atau Excel yang sudah biasa mereka buat, mengunggahnya, memeriksa hasil konversi, lalu menyimpan soal ke bank soal tanpa harus mempelajari format teknis baru.

Sistem ditargetkan melayani sedikitnya 1.000 peserta aktif pada satu periode ujian. Karena prioritas awal adalah shared hosting, dukungan kapasitas tersebut **bersifat target kualifikasi**, bukan jaminan bawaan. Paket hosting, batas CPU/RAM/Entry Processes/koneksi database, pola request, serta hasil load test akan menentukan apakah ujian serentak dapat dijalankan aman. Jika target tidak lulus pengujian, sekolah harus memakai pembagian waktu masuk atau menaikkan infrastruktur ke VPS.

## 2. Masalah yang Ingin Diselesaikan

1. Guru memiliki format soal Word yang berbeda-beda dan tidak ingin mengetik ulang soal ke aplikasi.
2. Pengelolaan peserta, kelas, jadwal, token, dan pengawas sering tersebar di beberapa file.
3. Login atau mulai ujian secara bersamaan dapat menghasilkan lonjakan permintaan ke server.
4. Koneksi siswa tidak selalu stabil; jawaban harus tetap terlindungi ketika koneksi terputus.
5. Koreksi, rekap nilai, analisis soal, dan berita acara membutuhkan pekerjaan administratif berulang.
6. Banyak sistem ujian memiliki istilah dan pengaturan teknis yang menyulitkan guru.
7. Sekolah perlu mengetahui kesiapan sistem sebelum ujian, bukan baru mengetahui masalah ketika ujian sudah dimulai.

Temuan penelitian pada sistem CBT sekolah di Indonesia melaporkan kendala login serentak dan error ketika siswa sedang mengerjakan ujian [R05]. Penelitian sistem CBT berbasis TCExam juga melaporkan degradasi performa pada fase tertentu ketika jumlah peserta serentak meningkat [R06]. Karena itu, pengelolaan beban dan pengujian kapasitas menjadi kebutuhan produk, bukan pekerjaan opsional.

## 3. Visi, Prinsip, dan Nilai Produk

### 3.1 Visi

Menjadi sistem ujian sekolah yang dapat dioperasikan secara mandiri oleh guru dan operator, mudah dipelajari, menjaga jawaban siswa, dan membantu sekolah memperoleh hasil serta laporan ujian secara tertib.

### 3.2 Prinsip produk

- **Teacher-first:** bahasa, navigasi, dan alur kerja mengikuti istilah yang dikenal guru.
- **Simple by default:** pengaturan penting ditampilkan lebih dahulu; pengaturan lanjutan disembunyikan sampai dibutuhkan.
- **No data loss:** jawaban yang sudah dikonfirmasi server harus aman dan tidak terduplikasi.
- **Human review:** sistem membantu mendeteksi masalah, tetapi tidak membuat keputusan disipliner atau nilai esai secara otomatis tanpa guru.
- **Progressive disclosure:** fitur lanjutan tidak mengganggu pengguna baru.
- **Transparent status:** sistem menjelaskan apakah soal sudah tersimpan, impor perlu diperiksa, atau server sedang mengalami gangguan.
- **Portable architecture:** aplikasi dapat dimulai di shared hosting dan dipindahkan ke VPS tanpa mengubah aturan bisnis.
- **Privacy by design:** hanya data yang dibutuhkan untuk tujuan ujian yang dikumpulkan dan diproses.

Pendekatan desain berpusat pada manusia mengikuti prinsip ISO 9241-210 [R01]. Kualitas perangkat lunak dievaluasi dengan atribut yang relevan dari ISO/IEC 25010:2023 [R02], sedangkan aksesibilitas antarmuka mengacu pada WCAG 2.2 [R03].

## 4. Tujuan dan Indikator Keberhasilan

| Tujuan | Indikator keberhasilan awal |
|---|---|
| Guru dapat menyiapkan ujian tanpa bantuan teknis | Minimal 85% guru uji dapat menyelesaikan tugas inti tanpa bantuan fasilitator setelah onboarding singkat |
| Impor soal menghemat pekerjaan | Guru dapat mengimpor, meninjau, memperbaiki, dan menyimpan dokumen tanpa mengetik ulang seluruh soal |
| Jawaban terlindungi | Tidak ada jawaban yang telah dikonfirmasi server hilang atau terduplikasi dalam pengujian pemulihan |
| Operasional ujian mudah dipantau | Pengawas dapat menemukan peserta bermasalah dan mencatat insiden tanpa membuka menu teknis |
| Hasil ujian cepat direkap | Nilai objektif dihitung otomatis; rekap dapat diunduh dalam Excel/PDF |
| Sistem mampu menghadapi beban puncak | Lulus profil load test 1.000 peserta aktif pada lingkungan hosting yang ditetapkan; jika tidak, mode gelombang atau migrasi VPS wajib digunakan |
| Guru menerima produk yang mudah digunakan | Target SUS guru minimal 80 setelah dua putaran perbaikan usability; nilai ini adalah sasaran produk, bukan hasil pengujian saat ini |

## 5. Bukan Tujuan Produk (Non-Goals)

Versi awal tidak ditujukan untuk:

- Menggantikan seluruh fungsi LMS seperti materi, forum diskusi, dan pembelajaran daring.
- Menjadi sistem akademik lengkap untuk absensi harian, rapor, pembayaran, atau penerimaan siswa.
- Menjalankan pengawasan invasif melalui webcam, biometrik wajah, atau AI proctoring.
- Menjamin siswa tidak dapat melakukan kecurangan hanya melalui pembatasan tab browser.
- Menjalankan layanan video langsung atau chat real-time seluruh peserta.
- Menjamin 1.000 siswa serentak hanya berdasarkan klaim paket hosting atau pemilihan framework.
- Menggunakan AI sebagai penentu kunci jawaban atau pemberi nilai akhir tanpa persetujuan guru.

## 6. Pengguna Sasaran dan Kebutuhan Utama

### 6.1 Administrator Sekolah

Mengelola konfigurasi global, pengguna, hak akses, tahun ajaran, dan kebijakan sistem. Membutuhkan kendali penuh, tetapi tindakan berisiko harus tercatat.

### 6.2 Operator Sekolah

Mengelola data siswa, kelas, mata pelajaran, jadwal, sesi, peserta, token, dan laporan administrasi. Membutuhkan impor massal dan pemeriksaan data yang jelas.

### 6.3 Guru

Membuat dan mengelola soal, mengimpor dokumen, menyusun ujian, melihat hasil, mengoreksi esai, dan menganalisis kualitas soal. Ini adalah pengguna utama yang paling menentukan desain UX.

### 6.4 Pengawas

Memeriksa peserta, memantau status ujian, melakukan verifikasi identitas sesuai SOP, mencatat insiden, dan membantu siswa. Tidak boleh dapat mengubah soal atau nilai.

### 6.5 Kepala Sekolah / Pimpinan

Melihat ringkasan pelaksanaan, statistik nilai, ketuntasan, dan laporan. Akses bersifat baca-saja kecuali diberi kewenangan tambahan.

### 6.6 Siswa

Masuk menggunakan NIS dan kode ujian sesuai kebijakan sekolah, membaca instruksi, menjawab soal, mengetahui status penyimpanan, meminta bantuan, dan menyelesaikan ujian.

## 7. Peta Informasi dan Navigasi

### 7.1 Menu administrator/operator

1. Beranda
2. Data Sekolah
   - Tahun Ajaran dan Semester
   - Kelas dan Rombongan Belajar
   - Siswa
   - Guru dan Staf
   - Mata Pelajaran
   - Penugasan Mengajar
3. Persiapan Ujian
   - Bank Soal
   - Impor Soal
   - Ujian
   - Jadwal dan Sesi
   - Ruang / Kelompok Ujian
4. Pelaksanaan
   - Daftar Ujian Berjalan
   - Pengawasan
   - Insiden dan Permintaan Bantuan
5. Penilaian
   - Koreksi Esai
   - Rekap Nilai
   - Publikasi Hasil
   - Analisis Soal
6. Laporan
7. Pengguna dan Hak Akses
8. Pengaturan dan Bantuan

### 7.2 Menu guru

- Beranda
- Bank Soal Saya
- Buat Ujian
- Jadwal Ujian
- Koreksi Jawaban
- Hasil dan Analisis
- Bantuan

Guru tidak perlu melihat pengaturan server, konfigurasi database, atau menu administrasi teknis.

### 7.3 Menu pengawas

- Ujian yang Ditugaskan
- Peserta dan Kehadiran
- Pantauan Status
- Catat Insiden
- Bantuan Siswa

### 7.4 Antarmuka siswa

- Ujian Tersedia
- Instruksi dan Konfirmasi
- Halaman Pengerjaan
- Ringkasan Jawaban
- Konfirmasi Selesai
- Status / Bukti Penyelesaian

## 8. Perjalanan Pengguna Utama

### 8.1 Guru mengimpor soal

1. Guru membuka menu **Bank Soal**.
2. Guru memilih **Unggah Soal dari Word/Excel**.
3. Sistem menunjukkan format yang didukung dan contoh file.
4. Guru mengunggah dokumen.
5. Sistem membaca dokumen dan menampilkan ringkasan: berhasil dibaca, perlu diperiksa, dan tidak dapat dibaca.
6. Guru memeriksa soal satu per satu dalam tampilan preview.
7. Guru memperbaiki opsi, kunci, gambar, bobot, atau format yang salah.
8. Guru memilih mata pelajaran, topik, kelas sasaran, dan tingkat kesulitan bila diperlukan.
9. Guru menekan **Simpan ke Bank Soal**.
10. Sistem menyimpan versi soal dan menunjukkan hasil impor.

**Aturan penting:** impor tidak boleh langsung menerbitkan soal. Semua soal hasil parsing harus melewati preview dan konfirmasi guru. Kunci jawaban tidak boleh ditebak otomatis oleh parser.

### 8.2 Guru membuat ujian

Wizard lima langkah:

1. **Informasi ujian:** nama, mata pelajaran, kelas, semester, tahun ajaran.
2. **Pilih soal:** pilih dari bank soal atau impor dokumen baru.
3. **Atur jadwal:** tanggal, jam, durasi, batas akhir, toleransi, sesi, dan peserta.
4. **Atur pengerjaan:** acak urutan soal/opsi, navigasi, percobaan, aturan nilai, dan kapan hasil terlihat.
5. **Periksa dan terbitkan:** ringkasan konfigurasi, preview tampilan siswa, validasi kesiapan, lalu terbitkan.

Pengaturan lanjutan dikelompokkan di bagian **Pengaturan lainnya** dan tidak ditampilkan secara default.

### 8.3 Operator menyiapkan ujian

1. Memilih ujian yang telah diterbitkan guru.
2. Memeriksa peserta, jadwal, sesi, ruang, dan pengawas.
3. Menjalankan pemeriksaan kesiapan.
4. Mengunduh daftar peserta dan lembar pengawas.
5. Membuka ujian sesuai jadwal.

### 8.4 Siswa mengikuti ujian

1. Siswa memasukkan NIS dan kode ujian.
2. Sistem memvalidasi identitas dan kelayakan peserta.
3. Siswa melihat mata pelajaran, durasi, jumlah soal, dan instruksi.
4. Siswa mengonfirmasi mulai.
5. Sistem membuat atau melanjutkan satu attempt yang sah.
6. Siswa menjawab soal; perubahan dikirim secara terkontrol dan status simpan terlihat.
7. Jika koneksi putus, layar menampilkan status yang jelas dan menyimpan perubahan lokal yang belum terkirim.
8. Setelah koneksi pulih, aplikasi mengirim ulang perubahan dengan ID operasi unik.
9. Siswa meninjau soal yang belum dijawab dan mengakhiri ujian.
10. Sistem mengunci attempt dan memberi status selesai.

### 8.5 Guru mengoreksi dan menerbitkan nilai

1. Guru membuka hasil ujian.
2. Sistem menghitung soal objektif otomatis.
3. Guru membuka daftar esai yang belum dikoreksi.
4. Guru memberi nilai berdasarkan rubrik dan menambahkan catatan bila dibutuhkan.
5. Guru memeriksa ringkasan nilai.
6. Pihak berwenang menerbitkan hasil.
7. Sistem menyimpan riwayat publikasi dan perubahan nilai.

## 9. Katalog Fitur Produk

Prioritas: **P0 = wajib untuk MVP; P1 = penting setelah MVP stabil; P2 = pengembangan lanjutan.**

### 9.1 Administrasi sekolah

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Profil sekolah | P0 | Nama, identitas, logo, zona waktu, dan informasi institusi |
| Tahun ajaran/semester | P0 | Periode akademik aktif dan arsip periode lama |
| Data kelas | P0 | Tingkat, nama kelas, jurusan/program, wali kelas opsional |
| Data siswa | P0 | CRUD, status aktif, riwayat kelas, impor Excel |
| Data guru/staf | P0 | Data pengguna dan status aktif |
| Mata pelajaran | P0 | Master mata pelajaran dan kode |
| Penugasan guru | P0 | Hubungkan guru dengan kelas/mata pelajaran |
| Manajemen pengawas | P0 | Data pengawas dan penugasan sesi |
| Hak akses berbasis peran | P0 | Pembatasan akses fitur dan data |
| Arsip tahun ajaran | P1 | Memindahkan data lama ke status arsip tanpa menghapus riwayat |
| Riwayat perubahan data | P1 | Catatan perubahan penting dan pelakunya |

### 9.2 Bank soal dan impor

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Editor soal manual | P0 | Buat dan ubah soal secara langsung |
| Pilihan ganda tunggal | P0 | Satu jawaban benar |
| Pilihan ganda jamak | P1 | Lebih dari satu jawaban benar |
| Benar/salah | P0 | Pernyataan dengan dua pilihan |
| Isian singkat | P0 | Jawaban teks dengan aturan pencocokan yang dikonfigurasi |
| Numerik | P1 | Jawaban angka dengan toleransi opsional |
| Menjodohkan | P1 | Pasangan item dan jawaban |
| Esai | P0 | Jawaban bebas dan koreksi manual |
| Stimulus bersama | P1 | Satu teks/gambar/tabel untuk beberapa soal |
| Gambar dan media | P0 | Lampiran gambar pada soal/opsi |
| Rumus matematika | P1 | Render rumus berbasis LaTeX/MathJax atau KaTeX |
| Import `.docx` | P0 | Parser pola umum paragraf dan tabel Word; wajib preview |
| Import `.xlsx` | P0 | Template resmi dan pemetaan kolom |
| Import `.xls` | P1 | Dukungan file Excel lama setelah uji kompatibilitas |
| Import `.csv` | P1 | Impor tabel dengan pemetaan kolom |
| Import `.doc` | P2 | Tidak menjadi format awal; guru diarahkan menyimpan ulang sebagai `.docx` |
| Import format Aiken/GIFT/Moodle XML | P2 | Jalur impor terstruktur lanjutan berdasarkan kebutuhan sekolah |
| Template Excel unduhan | P0 | Contoh kolom soal dan pilihan yang benar |
| Preview dan validasi impor | P0 | Menandai soal valid, ambigu, dan gagal dibaca |
| Deteksi soal duplikat | P1 | Membantu menemukan soal yang mirip/duplikat |
| Kategori/topik/tag | P0 | Mengelompokkan soal berdasarkan mata pelajaran dan topik |
| Tingkat kesulitan | P1 | Label awal dari guru; statistik aktual disajikan terpisah |
| Pembahasan | P1 | Penjelasan jawaban yang dapat ditampilkan sesuai kebijakan |
| Riwayat versi soal | P1 | Perubahan tidak menimpa soal yang sudah dipakai pada ujian lama |
| Bank soal bersama | P1 | Berbagi soal antar guru dengan izin eksplisit |
| Ekspor soal | P2 | Ekspor ke format internal/Excel untuk arsip |

**Batas dukungan Word:** format awal adalah `.docx`. File `.doc` lama perlu disimpan ulang ke `.docx` karena parsing format biner lama tidak menjadi target MVP. Dokumen dengan layout sangat kompleks, kolom majalah, SmartArt, objek OLE, atau rumus khusus dapat memerlukan perbaikan manual. Parser hanya memberi saran struktur; guru tetap mengonfirmasi soal dan kunci.

**Batas dukungan Excel:** `.xlsx` menjadi format utama. Kolom yang tidak dikenali ditampilkan di halaman pemetaan, bukan dibuang diam-diam.

### 9.3 Pembuatan dan pengaturan ujian

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Wizard pembuatan ujian | P0 | Lima langkah sederhana |
| Duplikasi ujian | P0 | Salin konfigurasi tanpa menyalin hasil peserta |
| Jadwal ujian | P0 | Mulai, akhir, durasi, zona waktu |
| Sesi/gelombang | P0 | Mengatur kelompok waktu masuk bila dibutuhkan |
| Penugasan kelas/peserta | P0 | Pilih peserta berdasarkan kelas atau manual |
| Paket soal | P0 | Pilih soal dari bank soal |
| Randomisasi urutan | P0 | Variasi urutan soal per attempt |
| Randomisasi opsi | P0 | Variasi urutan pilihan jawaban bila sesuai |
| Pengaturan navigasi | P0 | Bebas berpindah atau urut sesuai aturan |
| Jumlah percobaan | P0 | Umumnya satu attempt; dapat diubah oleh admin |
| Nilai dan bobot | P0 | Skor per soal dan aturan perhitungan |
| Preview sebagai siswa | P0 | Guru mencoba tampilan tanpa membuat hasil nyata |
| Pemeriksaan kesiapan | P0 | Memeriksa soal, peserta, jadwal, pengawas, dan perangkat |
| Ujian susulan/remedial | P1 | Sesi terpisah dengan peserta dan aturan khusus |
| Paket A/B/C | P1 | Varian paket untuk ujian yang sama |
| Jadwal bentrok | P1 | Peringatan peserta, guru, ruang, atau pengawas yang bertabrakan |
| Publikasi hasil terjadwal | P1 | Nilai ditampilkan setelah waktu yang ditentukan |

### 9.4 Pelaksanaan ujian siswa

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Login NIS + kode ujian | P0 | Akses peserta sesuai daftar ujian |
| Halaman instruksi | P0 | Mata pelajaran, durasi, aturan, jumlah soal |
| Konfirmasi mulai | P0 | Menjelaskan konsekuensi timer dan percobaan |
| Timer server | P0 | Waktu resmi dihitung server; jam browser hanya tampilan |
| Navigasi soal | P0 | Sebelumnya, berikutnya, nomor soal |
| Penanda status soal | P0 | Belum dijawab, terjawab, ditandai |
| Autosave | P0 | Simpan perubahan dengan konfirmasi server |
| Retry dan sinkronisasi | P0 | Kirim ulang operasi gagal secara idempoten |
| Pemulihan sesi | P0 | Melanjutkan attempt yang sah setelah reconnect |
| Konfirmasi submit | P0 | Ringkasan soal kosong sebelum selesai |
| Auto-submit | P0 | Menutup attempt setelah waktu resmi berakhir |
| Riwayat attempt | P0 | Menyimpan awal, akhir, dan status pengerjaan |
| Help request | P1 | Siswa meminta bantuan pengawas |
| Mode aksesibilitas | P1 | Ukuran teks dan kontras yang mudah digunakan |
| Mode LAN/offline penuh | P2 | Memerlukan node lokal dan sinkronisasi tersendiri; bukan sekadar cache browser |

### 9.5 Pengawasan

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Penugasan pengawas | P0 | Pengawas ditautkan ke ujian/sesi/ruang |
| Daftar peserta | P0 | Peserta yang menjadi tanggung jawab pengawas |
| Kehadiran | P0 | Hadir, belum hadir, izin, tidak hadir |
| Status peserta | P0 | Belum mulai, mengerjakan, terputus, selesai |
| Catatan insiden | P0 | Catatan manual dengan waktu dan pelapor |
| Permintaan bantuan | P1 | Daftar permintaan bantuan siswa |
| Verifikasi identitas | P0 | Prosedur manual sesuai SOP sekolah |
| Tambah waktu | P1 | Hanya role berwenang, dengan alasan dan audit log |
| Paksa selesai/akhiri attempt | P1 | Hanya role berwenang dengan konfirmasi dan alasan |
| Indikasi keluar tab | P1 | Informasi pendukung, bukan bukti otomatis kecurangan |
| Laporan pengawas | P1 | Rekap kehadiran dan kejadian per sesi |

### 9.6 Penilaian, analisis, dan laporan

| Fitur | Prioritas | Deskripsi |
|---|---|---|
| Koreksi objektif otomatis | P0 | Menghitung nilai dari kunci yang telah dikonfirmasi |
| Koreksi esai manual | P0 | Guru memberi nilai dan catatan |
| Rubrik penilaian | P1 | Kriteria dan bobot penilaian esai |
| Peninjauan nilai | P0 | Guru memeriksa hasil sebelum publikasi |
| Perubahan nilai dengan alasan | P0 | Setiap perubahan tercatat |
| Publikasi hasil | P0 | Hanya role yang berwenang dapat menerbitkan |
| Rekap nilai kelas | P0 | Tabel siswa dan nilai |
| Ekspor Excel/PDF | P0 | Rekap hasil dan daftar peserta |
| Berita acara | P1 | Dokumen pelaksanaan otomatis |
| Analisis butir soal | P1 | Distribusi jawaban, tingkat kemudahan, daya pembeda sederhana |
| Statistik ujian | P1 | Rata-rata, median, rentang, ketuntasan |
| Riwayat nilai | P1 | Melacak koreksi dan publikasi |

### 9.7 Pengelolaan dan bantuan

- Panduan langkah pertama untuk setiap role.
- Pusat bantuan dengan artikel singkat, gambar, dan video pendek.
- Template Word/Excel yang dapat diunduh.
- Notifikasi perubahan jadwal dan tugas koreksi.
- Pemeriksaan kesiapan ujian.
- Halaman status layanan.
- Riwayat aktivitas admin/guru/pengawas.
- Backup dan pemulihan data.
- Pengaturan masa retensi data.

## 10. Rancangan UX: Sistem yang Mudah Dipelajari

### 10.1 Aturan antarmuka

- Bahasa utama adalah Bahasa Indonesia dan menghindari istilah teknis.
- Satu layar memiliki satu tugas utama.
- Gunakan tombol utama dengan kata kerja yang jelas: **Unggah Soal**, **Periksa Soal**, **Simpan**, **Buat Ujian**, **Terbitkan Ujian**, **Terbitkan Nilai**.
- Pengaturan dasar tampil terlebih dahulu; opsi lanjutan berada pada panel tertutup.
- Setiap form memiliki contoh dan teks bantuan singkat.
- Error menyebutkan masalah dan langkah perbaikan; hindari kode error mentah.
- Hapus/terbitkan/akhiri ujian membutuhkan konfirmasi.
- Simpan draft otomatis untuk proses pembuatan soal dan ujian.
- Status menggunakan kata dan ikon, bukan warna saja.
- Tabel panjang mendukung pencarian, filter, paginasi, dan ekspor.
- Hindari dashboard yang dipenuhi grafik yang tidak membantu tindakan pengguna.

### 10.2 Contoh dashboard guru

**Header:** sapaan, semester aktif, tombol bantuan.  
**Kartu ringkas:** Ujian mendatang, perlu koreksi, soal tersimpan, hasil siap ditinjau.  
**Tindakan cepat:** Unggah Soal, Buat Ujian, Lihat Jadwal, Koreksi Jawaban.  
**Bagian bawah:** daftar pekerjaan yang membutuhkan tindakan, bukan sekadar statistik.

### 10.3 Contoh halaman impor

1. Area unggah dengan format yang didukung dan tautan template.
2. Pilihan jenis file: Word / Excel.
3. Panel hasil pembacaan: berhasil / perlu diperiksa / gagal.
4. Daftar soal dengan nomor dan status.
5. Editor preview per soal.
6. Panel gambar/rumus yang berhasil diekstrak.
7. Tombol **Simpan soal yang valid**; soal bermasalah tetap bisa disimpan sebagai draft bila guru memilih.

### 10.4 Contoh halaman pengerjaan siswa

- Bar atas: nama ujian, sisa waktu, indikator koneksi dan status simpan.
- Area utama: satu soal pada satu waktu atau beberapa soal sesuai konfigurasi.
- Area opsi: pilihan dengan target klik besar dan label A/B/C/D yang jelas.
- Navigasi bawah: sebelumnya, berikutnya, tandai, selesai.
- Panel nomor soal: status belum dijawab/terjawab/ditandai.
- Peringatan koneksi tidak menghapus pekerjaan lokal; pesan menjelaskan apakah jawaban terakhir sudah diterima server.

### 10.5 Contoh halaman pengawas

- Daftar sesi dan ruang yang ditugaskan.
- Ringkasan hadir, belum mulai, mengerjakan, terputus, selesai.
- Tabel siswa yang dapat difilter.
- Aksi utama: **Catat Kejadian** dan **Bantu Siswa**.
- Tidak menampilkan kontrol yang dapat mengubah nilai atau soal.

### 10.6 Riset dan pengujian usability

Sebelum desain final, lakukan wawancara singkat dan observasi terhadap minimal 5–8 guru dengan tingkat kemampuan digital berbeda, 2–3 operator, 2 pengawas, dan 5–8 siswa. Jumlah ini adalah sampel awal untuk menemukan masalah alur, bukan survei representatif seluruh sekolah.

Tugas usability guru:
1. Impor 10 soal dari Word.
2. Memperbaiki satu soal yang gagal diparse.
3. Membuat ujian 30 soal untuk satu kelas.
4. Menetapkan jadwal dan menerbitkan ujian.
5. Memeriksa nilai dan mengunduh Excel.

Catat keberhasilan tugas, waktu, kesalahan, permintaan bantuan, dan komentar. Lakukan pengujian ulang setelah perbaikan. Penelitian desain CBT di UNJ menggunakan pendekatan Goal-Directed Design dan melibatkan guru serta siswa; studi tersebut melaporkan hasil UAT 88,2% dan SUS 85,25 pada konteks penelitian mereka [R07]. Angka tersebut menjadi referensi, bukan janji hasil produk ini.

## 11. Model Operasional dan Kapasitas

### 11.1 Target beban

- Target awal: 1.000 peserta aktif pada satu periode ujian.
- Stress test: 1.200–1.500 virtual users untuk mengetahui batas dan perilaku degradasi.
- Skenario meliputi login, ambil paket soal, navigasi, autosave, reconnect, submit, dan dashboard pengawas.
- Uji harus menggunakan data dan pola penggunaan realistis, tidak hanya membuka halaman login.

### 11.2 Strategi shared hosting

- React dibangun menjadi aset statis menggunakan Vite; Node.js hanya diperlukan saat development/build, bukan sebagai proses runtime shared hosting.
- Laravel berjalan melalui PHP pada Apache/LiteSpeed.
- MariaDB menjadi penyimpanan utama.
- Redis bersifat opsional, bukan dependensi MVP.
- Tugas berat seperti laporan dan parsing besar tidak boleh berjalan saat ujian berlangsung.
- Persiapan peserta dan paket ujian dilakukan sebelum jadwal.
- Admission control / gelombang masuk disediakan sebagai mitigasi bila dibutuhkan.
- Jangan mengantrekan operasi simpan jawaban yang harus mendapat kepastian cepat; jawaban harus ditulis langsung dan dikonfirmasi.
- Jika shared hosting gagal dalam uji 1.000 peserta, sekolah harus membagi sesi atau migrasi ke VPS. Aplikasi tidak boleh diluncurkan dengan klaim kapasitas yang belum dibuktikan.

### 11.3 Rencana migrasi

Tahap awal: satu aplikasi Laravel, React build statis, MariaDB, cache file/database, queue database untuk tugas non-kritis jika cron tersedia.  
Tahap VPS: pisahkan web/application, Redis, database, worker queue, backup, monitoring, dan CDN sesuai hasil profiling.  
Migrasi tidak boleh mengubah kontrak API atau aturan bisnis.

## 12. Keamanan, Privasi, dan Integritas Akademik

- Akses dibatasi berdasarkan role dan penugasan.
- Siswa hanya dapat melihat ujian yang menjadi haknya.
- Soal dan kunci tidak boleh dikirim ke klien sebelum ujian dibuka.
- Hasil siswa tidak tampil sebelum publikasi.
- Perubahan nilai, kunci, waktu tambahan, pembatalan attempt, dan publikasi harus memiliki alasan dan audit log.
- Kode ujian memiliki masa berlaku, pembatasan percobaan, dan pembatasan akses berdasarkan peserta/sesi.
- NIS + kode ujian adalah mekanisme akses sederhana, bukan bukti identitas kuat. Sekolah perlu verifikasi peserta secara manual; PIN individual/QR dapat dipertimbangkan sebagai peningkatan.
- Tidak mengumpulkan data biometrik, kamera, atau lokasi pada MVP.
- Data siswa hanya dipakai untuk tujuan administrasi dan evaluasi yang ditentukan sekolah. Kebijakan pemrosesan, retensi, akses, koreksi, dan penghapusan harus ditinjau sesuai UU Pelindungan Data Pribadi [R13].
- Upload dibatasi pada ekstensi yang dibutuhkan, divalidasi berdasarkan MIME/signature, diberi nama acak, dibatasi ukurannya, dan disimpan di luar webroot bila memungkinkan [R12].

## 13. Keberhasilan Produk dan Metrik

| Area | Metrik | Target awal |
|---|---|---|
| Onboarding | Guru menyelesaikan tugas dasar tanpa bantuan | >=85% |
| Usability | SUS dari guru | >=80 setelah iterasi |
| Impor | Proporsi soal yang terbaca dan dapat dikoreksi | Diukur per tipe dokumen; tidak boleh mengklaim 100% kompatibel |
| Integritas jawaban | Jawaban terkonfirmasi yang hilang/duplikat | 0 dalam pengujian penerimaan |
| Ujian | Attempt ganda untuk peserta yang sama | 0 kecuali diizinkan kebijakan |
| Pelaporan | Ekspor hasil dapat dibuka dan cocok dengan hasil sistem | 100% data sampel tervalidasi |
| Kinerja | P95 endpoint utama | Target awal <2 detik di bawah profil target; direvisi setelah baseline |
| Kegagalan | HTTP 5xx pada profil target | <1% sebagai target awal |
| Kapasitas | 1.000 peserta aktif | Lulus load test pada hosting yang benar-benar dipakai |

## 14. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Shared hosting tidak cukup kuat | Ujian gagal saat puncak | Uji beban sebelum operasional; gelombang masuk atau migrasi VPS |
| Format Word beragam | Soal salah terbaca | Parser konservatif, preview wajib, template contoh |
| Guru kesulitan memakai sistem | Adopsi rendah | Wizard, istilah awam, panduan, uji dengan guru nyata |
| Jaringan siswa terputus | Jawaban belum terkirim | IndexedDB, retry idempoten, konfirmasi simpan server |
| Semua siswa submit bersamaan | Beban DB melonjak | Submit idempoten, transaksi ringan, autosave berjeda, uji submit serentak |
| Kode ujian tersebar | Akses tidak sah | Masa berlaku, pembatasan percobaan, daftar peserta, verifikasi pengawas |
| Kesalahan kunci soal | Nilai tidak akurat | Preview, approval, versi soal, penghitungan ulang tercatat |
| File upload berbahaya | Keamanan sistem | Validasi MIME/signature, batas ukuran, simpan privat, update library |
| Kehilangan database | Riwayat/nilai hilang | Backup terjadwal, retensi, uji restore berkala |
| Guru salah menerbitkan ujian/nilai | Dampak akademik | Konfirmasi, status draft, kewenangan terpisah, audit log |

## 15. Tahapan Rilis

### MVP — Sistem ujian inti

- Administrasi siswa/guru/kelas/mapel.
- Role dan permission dasar.
- Bank soal manual, import `.docx` dan `.xlsx` dengan preview.
- Pilihan ganda tunggal, benar/salah, isian singkat, esai.
- Wizard ujian, jadwal, peserta, token.
- Antarmuka siswa, timer server, autosave, resume, submit.
- Dashboard pengawas dasar dan pencatatan insiden.
- Koreksi otomatis dan esai manual.
- Publikasi nilai dan ekspor Excel/PDF.
- Audit dasar, backup, dan pengujian load.

### Rilis 1.1 — Kemudahan dan evaluasi

- `.xls` / CSV, impor format terstruktur, stimulus bersama.
- Peringatan jadwal bentrok.
- Rubrik esai.
- Analisis butir soal dan statistik.
- Berita acara otomatis.
- Bank soal bersama, template ujian, duplikasi ujian.
- Pusat bantuan dan onboarding yang ditingkatkan.

### Rilis 2 — Infrastruktur dan kemampuan lanjutan

- Mode ujian LAN/offline menggunakan server lokal.
- Sinkronisasi node lokal ke server pusat.
- Migrasi/scale-out VPS.
- Integrasi Safe Exam Browser bila kebijakan sekolah memerlukannya.
- AI opsional untuk menyarankan pemetaan dokumen; semua hasil tetap diverifikasi guru.
- Paket soal adaptif atau analisis lanjutan setelah validasi akademik.

## 16. Kriteria Go-Live

Sistem hanya boleh digunakan pada ujian sungguhan bila semua hal berikut terpenuhi:

1. Seluruh alur login, mulai, menjawab, autosave, reconnect, submit, koreksi, dan publikasi telah diuji.
2. Backup dan pemulihan telah diuji, bukan hanya dijadwalkan.
3. Pengawas dan operator memahami SOP gangguan.
4. Semua guru terkait telah mencoba simulasi.
5. Paket hosting yang digunakan telah lulus profil load test untuk jumlah peserta yang direncanakan.
6. Jika belum lulus 1.000 peserta serentak, jadwal dibagi/gelombang diterapkan atau infrastruktur diganti.
7. Tidak ada bug kritis terkait kehilangan jawaban, akses soal, atau kebocoran nilai.
8. Kebijakan privasi, retensi, dan akses data disetujui pihak sekolah.

## 17. Pertanyaan yang Harus Diputuskan Sekolah

1. Apakah seluruh peserta wajib mulai dan selesai pada detik yang sama, atau boleh ada gelombang masuk dengan durasi penuh per siswa?
2. Apakah siswa boleh menggunakan ponsel, atau hanya komputer/laptop sekolah?
3. Apakah ujian dilaksanakan dari rumah, di laboratorium, atau keduanya?
4. Apakah pengawas berhak menambah waktu langsung, atau harus disetujui operator?
5. Kapan nilai boleh dilihat siswa: langsung setelah submit, setelah guru memeriksa, atau setelah admin menerbitkan?
6. Berapa lama data ujian dan log disimpan?
7. Apakah sekolah menghendaki kode ujian bersama atau PIN personal per siswa?
8. Siapa pemilik dan penanggung jawab data pribadi sekolah?

## 18. Referensi dan Dasar Rancangan

[R01] ISO. (2019, reviewed 2025). *ISO 9241-210:2019 — Human-centred design for interactive systems.* https://www.iso.org/standard/9241-210  
[R02] ISO. (2023). *ISO/IEC 25010:2023 — Product quality model.* https://www.iso.org/standard/78176.html  
[R03] W3C. (2023). *Web Content Accessibility Guidelines (WCAG) 2.2.* https://www.w3.org/TR/WCAG22/  
[R04] Yılmaz Kaya, B., Kaya, G., & Dağdeviren, M. (2014). *A Sample Application of Web Based Examination System for Distance and Formal Education.* Procedia - Social and Behavioral Sciences. https://doi.org/10.1016/j.sbspro.2014.05.234  
[R05] Yanti, R. N., & Indriyanti, A. D. (2023). *Usability Evaluation of CBT Systems Using SERVQUAL, Gap Analysis, and IPA Models (Case Study: SMA Dr. Soetomo Surabaya).* JEISBI. https://doi.org/10.26740/jeisbi.v4i4.55855  
[R06] Anang, Y., Utama, R. J. Y., Takahashi, M., & Watanabe, Y. (2022). *An Improvement of Computer Based Test System Based on TCExam for Usage with A Large Number of Concurrent Users.* EMITTER International Journal of Engineering Technology, 10(1). https://doi.org/10.24003/emitter.v10i1.667  
[R07] *Perancangan UI/UX Aplikasi Computer Based Test (CBT) Berbasis Website Menggunakan Metode Goal-Directed Design.* Repository Universitas Negeri Jakarta. https://repository.unj.ac.id/56713/  
[R08] *Evaluating Learning Management System Usability for In-Service STEM Teacher Training.* Jurnal Penelitian Kebijakan Pendidikan, Kemendikdasmen. https://jpkp.kemendikdasmen.go.id/index.php/litjak/article/view/1390  
[R09] Moodle Docs. *Quiz settings.* https://docs.moodle.org/503/en/mod/quiz/mod  
[R10] Moodle Docs. *Import questions.* https://docs.moodle.org/500/en/Import_questions  
[R11] Moodle Docs. *Quiz reports.* https://docs.moodle.org/503/en/Quiz_reports  
[R12] OWASP. *File Upload Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html  
[R13] Republik Indonesia. (2022). *Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.* https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022  
[R14] Laravel. *Deployment — Laravel 13.x.* https://laravel.com/php/docs/13.x/deployment  
[R15] Laravel. *Queues — Laravel 13.x.* https://laravel.com/php/docs/13.x/queues  
[R16] Laravel. *Rate Limiting — Laravel 13.x.* https://laravel.com/php/docs/13.x/rate-limiting  
[R17] Vite. *Building for Production.* https://vite.dev/guide/build  
[R18] PhpSpreadsheet. *Documentation and supported file formats.* https://phpspreadsheet.readthedocs.io/en/master/  
[R19] PHPWord. *Introduction and supported document formats.* https://phpword.readthedocs.io/en/stable/intro.html  
[R20] CloudLinux. *LVE Limits.* https://docs.cloudlinux.com/cloudlinuxos/limits/  
[R21] OWASP. *Application Security Verification Standard 5.0.* https://asvs.owasp.org/

---

**Catatan:** PRD ini merupakan baseline produk. Detail akhir alur, kebijakan sekolah, batas hosting, jumlah peserta, jenis perangkat, dan kebijakan privasi harus dikonfirmasi bersama pihak sekolah sebelum implementasi.
