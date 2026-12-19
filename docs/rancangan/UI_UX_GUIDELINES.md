# UI/UX GUIDELINES — CBT Sekolah

**Versi:** 1.0  
**Arah desain:** Teacher-first, sederhana, jelas, konsisten, dan ramah pengguna non-IT.  
**Terkait:** [PRD](PRD_CBT_SMA.md) · [SRS](SRS_CBT_SMA.md) · [System Architecture](SYSTEM_ARCHITECTURE.md)

## 1. Prinsip desain

Produk digunakan guru SMA yang terbiasa menggunakan Word, Excel, WhatsApp, dan aplikasi administrasi sederhana. Antarmuka tidak boleh mengharuskan mereka memahami istilah teknis.

Prinsip utama:

1. **Satu halaman, satu tujuan utama.** Jangan menumpuk banyak tugas dalam satu layar.
2. **Gunakan bahasa guru.** Label harus menjelaskan tindakan, bukan nama teknis.
3. **Tampilkan hal penting dahulu.** Pengaturan lanjutan disembunyikan secara bertahap.
4. **Berikan rasa aman.** Draft tersimpan otomatis, ada preview, dan aksi berisiko memerlukan konfirmasi.
5. **Jelaskan cara memperbaiki.** Pesan error harus menyebut apa yang salah dan tindakan berikutnya.
6. **Konsisten.** Posisi tombol, filter, tabel, status, dan pola dialog sama di semua modul.
7. **Jangan membuat guru menebak.** Berikan contoh, template, dan ringkasan sebelum menerbitkan ujian.
8. **Jangan menyamakan warna dengan status.** Sertakan teks dan ikon.

## 2. Peran dan kebutuhan tampilan

| Peran | Tujuan utama | Tampilan yang diperlukan |
|---|---|---|
| Administrator | Mengelola keseluruhan sistem | Dashboard administrasi lengkap, konfigurasi, audit |
| Operator | Menyiapkan peserta, jadwal, sesi | Data sekolah, impor siswa, jadwal, token, kesiapan |
| Guru | Membuat soal, ujian, mengoreksi, melihat hasil | Dashboard ringkas, bank soal, wizard ujian, koreksi, laporan |
| Pengawas | Memantau peserta dan membantu gangguan | Daftar peserta, status sesi, catatan kejadian, bantuan |
| Kepala sekolah | Memantau pelaksanaan dan hasil | Ringkasan, laporan, tren; tanpa akses edit yang tidak diperlukan |
| Siswa | Mengerjakan ujian | Layar ujian fokus, minim distraksi, responsif |

## 3. Struktur navigasi

### 3.1 Administrator/operator

- Beranda
- Data Sekolah
  - Tahun Ajaran
  - Kelas
  - Siswa
  - Guru
  - Mata Pelajaran
  - Penugasan Mengajar
- Bank Soal
- Jadwal Ujian
- Sesi dan Ruang
- Peserta Ujian
- Pengawas
- Pelaksanaan Ujian
- Nilai dan Laporan
- Pengguna dan Hak Akses
- Riwayat Aktivitas
- Pengaturan Sistem
- Bantuan

Menu dapat disesuaikan dengan permission. Jangan tampilkan item yang tidak dapat digunakan oleh role terkait.

### 3.2 Guru

- Beranda
- Bank Soal
- Ujian Saya
- Jadwal
- Koreksi Jawaban
- Nilai dan Laporan
- Bantuan

Tindakan utama pada dashboard:

- **Unggah Soal**
- **Buat Ujian**
- **Lihat Jadwal**
- **Periksa Jawaban**

### 3.3 Pengawas

- Beranda Pengawas
- Sesi yang Ditugaskan
- Peserta Ujian
- Catatan Kejadian
- Bantuan

Pengawas tidak boleh melihat menu pengelolaan kunci soal atau perubahan nilai kecuali secara eksplisit diberi hak tambahan.

### 3.4 Siswa

Tidak menggunakan dashboard administrasi. Alur siswa:

1. Masukkan NIS dan token.
2. Periksa identitas dan informasi ujian.
3. Baca aturan singkat.
4. Mulai ujian.
5. Kerjakan soal.
6. Periksa ringkasan jawaban.
7. Konfirmasi selesai.
8. Lihat status pengumpulan; nilai hanya muncul sesuai kebijakan publikasi.

## 4. Alur inti guru

### 4.1 Mengimpor soal

```mermaid
flowchart TD
    A[Guru memilih Unggah Soal] --> B[Pilih Word atau Excel]
    B --> C[Unggah dokumen]
    C --> D[Sistem membaca dokumen]
    D --> E[Preview hasil impor]
    E --> F{Ada masalah?}
    F -->|Ya| G[Guru perbaiki bagian yang ditandai]
    G --> E
    F -->|Tidak / sudah ditinjau| H[Guru konfirmasi]
    H --> I[Simpan ke Bank Soal]
```

Prinsip halaman impor:

- Tampilkan format yang didukung sebelum upload.
- Sediakan file contoh/template yang dapat diunduh.
- Tampilkan jumlah soal terdeteksi, valid, perlu pemeriksaan, dan gagal dibaca.
- Beri nomor halaman/baris atau konteks asal jika tersedia.
- Tampilkan soal dengan pilihan jawaban dan kunci secara jelas.
- Tandai kunci kosong, opsi duplikat, nomor hilang, opsi tidak lengkap, gambar tidak ditemukan, atau rumus tidak terbaca.
- Jangan diam-diam menghapus atau menebak bagian dokumen.
- Tombol akhir harus menjelaskan jumlah soal yang akan disimpan.

### 4.2 Membuat ujian

Gunakan wizard dengan indikator langkah dan ringkasan:

1. **Informasi Ujian:** nama, mapel, kelas, semester.
2. **Pilih Soal:** dari bank soal atau impor dokumen.
3. **Jadwal dan Peserta:** tanggal, sesi, durasi, kelompok peserta.
4. **Aturan Ujian:** randomisasi, navigasi, percobaan, kebijakan hasil.
5. **Periksa dan Terbitkan:** ringkasan, validasi, preview sebagai siswa.

Perilaku wizard:

- Simpan draft otomatis.
- Izinkan kembali ke langkah sebelumnya tanpa menghapus input.
- Tampilkan progres.
- Berikan validasi di dekat field yang salah.
- Tampilkan ringkasan sebelum publikasi.
- Bedakan **Simpan sebagai Draft** dan **Terbitkan Ujian**.
- Ujian yang sudah memiliki peserta/attempt tidak boleh diedit secara destruktif.

### 4.3 Koreksi dan publikasi nilai

- Pisahkan tab **Perlu Dikoreksi**, **Sudah Dikoreksi**, dan **Siap Diterbitkan**.
- Tampilkan jawaban siswa dan rubrik di area yang sama untuk esai.
- Sediakan navigasi ke jawaban berikutnya tanpa kehilangan nilai yang belum disimpan.
- Tampilkan peringatan ketika nilai diubah setelah koreksi selesai.
- Publikasi nilai memerlukan ringkasan jumlah siswa dan konfirmasi.

## 5. Alur dan layar siswa

Layar ujian harus fokus dan tidak memuat sidebar administrasi.

### 5.1 Tata letak desktop

```text
+--------------------------------------------------------------+
| Nama Ujian             Sisa Waktu       Koneksi: Normal       |
+--------------------------+-----------------------------------+
| Navigasi Nomor Soal      | Soal nomor 12                     |
| [01] [02] [03] ...       | Teks soal                         |
| [11] [12] [13] ...       |                                   |
|                          | ( ) A. Pilihan pertama            |
| Legenda:                 | ( ) B. Pilihan kedua              |
| Hijau: Terjawab          | ( ) C. Pilihan ketiga             |
| Abu: Belum dijawab       | ( ) D. Pilihan keempat             |
| Kuning: Ditandai         |                                   |
|                          | [Sebelumnya] [Tandai] [Berikutnya]|
+--------------------------+-----------------------------------+
| Status jawaban: Tersimpan / Menunggu sinkronisasi             |
+--------------------------------------------------------------+
```

### 5.2 Tata letak ponsel

- Timer dan status simpan tetap terlihat.
- Area soal memakai lebar layar yang tersedia.
- Navigasi nomor soal dapat dibuka melalui panel/drawer.
- Tombol jawaban mudah disentuh.
- Tombol sebelumnya/berikutnya tidak terlalu kecil.
- Pastikan halaman tidak memaksa scroll horizontal.
- Peringatan koneksi tidak menutupi isi soal secara permanen.

### 5.3 Status simpan

Gunakan status teks yang jujur:

- `Belum disimpan` — perubahan masih lokal dan belum dikirim.
- `Menyimpan...` — request sedang diproses.
- `Tersimpan` — server telah mengonfirmasi commit.
- `Koneksi terputus — jawaban tersimpan sementara di perangkat` — belum diakui server.
- `Gagal menyimpan — coba lagi` — tampilkan tindakan retry dan jangan menghapus data lokal.

Jangan menampilkan status `Tersimpan` hanya karena jawaban sudah masuk ke state React atau IndexedDB.

## 6. Dashboard per peran

### 6.1 Dashboard guru

Urutan konten yang disarankan:

1. Sapaan dan semester/tahun ajaran aktif.
2. Tindakan cepat: Unggah Soal, Buat Ujian, Lihat Jadwal, Koreksi.
3. Pekerjaan yang perlu tindakan: draft belum selesai, soal perlu diperiksa, esai belum dikoreksi.
4. Jadwal ujian terdekat.
5. Ringkasan nilai atau aktivitas secukupnya.

Jangan memenuhi layar dengan grafik jika tidak membantu guru menentukan tindakan berikutnya.

### 6.2 Dashboard operator

- Kesiapan ujian terdekat.
- Jumlah peserta terdaftar dan belum terdaftar.
- Bentrok jadwal.
- Token/sesi yang perlu disiapkan.
- Status kelengkapan data.
- Tautan ke daftar peserta dan pengawas.

### 6.3 Dashboard pengawas

- Sesi/ruang yang ditugaskan.
- Jumlah peserta, hadir, belum masuk, sedang mengerjakan, terputus, selesai.
- Daftar masalah yang perlu ditindaklanjuti.
- Tombol Catat Kejadian dan Bantu Siswa.

Status koneksi tidak boleh dianggap sebagai bukti kecurangan.

## 7. Bahasa dan microcopy

Gunakan istilah berikut:

| Hindari | Gunakan |
|---|---|
| Import Questions | Unggah Soal |
| Create Exam | Buat Ujian |
| Publish Exam | Terbitkan Ujian |
| Attempt | Pengerjaan |
| Submission | Pengumpulan Jawaban |
| Validation Failed | Ada data yang perlu diperbaiki |
| CRUD | Tambah, lihat, ubah, hapus |
| Sync Pending | Menunggu sinkronisasi |
| Proctoring | Pengawasan Ujian |
| Analytics | Analisis Hasil |

Contoh pesan:

- Buruk: `422 Validation Error`.
- Baik: `Durasi ujian belum diisi. Masukkan lama pengerjaan, misalnya 90 menit.`
- Buruk: `Import failed`.
- Baik: `Ada 3 soal yang belum terbaca. Periksa nomor 4, 8, dan 12 sebelum menyimpan.`
- Buruk: `Network error`.
- Baik: `Koneksi terputus. Jawaban terakhir disimpan sementara di perangkat dan akan dikirim ulang saat koneksi kembali.`

## 8. Komponen dan pola interaksi

- Form field memiliki label, contoh, dan pesan validasi.
- Tabel memiliki pencarian, filter yang relevan, pagination, dan empty state.
- Empty state menjelaskan apa yang bisa dilakukan, misalnya **Belum ada soal. Unggah dokumen atau buat soal pertama.**
- Dialog konfirmasi hanya untuk tindakan penting dan menjelaskan dampaknya.
- Toast untuk informasi ringan; masalah yang perlu tindakan tetap tampil di halaman.
- Status penting memakai teks + ikon + warna.
- Tombol utama konsisten berada di area yang mudah ditemukan.
- Jangan membuat tombol tanpa aksi yang jelas.
- Sediakan loading, empty, success, error, disabled, dan offline states.

## 9. Visual design baseline

Arah visual:

- Bersih, modern, tenang, profesional, tidak berlebihan.
- Latar dominan netral terang.
- Warna aksen dapat menggunakan teal/hijau kebiruan agar konsisten dengan identitas produk; jangan menggunakan banyak warna status sekaligus.
- Tipografi sans-serif yang mudah dibaca.
- Kontras teks dan kontrol harus memadai.
- Radius dan shadow digunakan secukupnya.
- Ikon selalu disertai label untuk aksi penting.
- Jangan membuat layout padat seperti sistem administrasi lama.

Ukuran dan token visual final harus ditetapkan melalui prototipe dan uji pada perangkat nyata, bukan dianggap angka final dalam dokumen ini.

## 10. Aksesibilitas dan perangkat

- Gunakan semantic HTML.
- Seluruh kontrol utama dapat dioperasikan dengan keyboard.
- Fokus keyboard terlihat jelas.
- Label form terhubung dengan input.
- Jangan mengandalkan warna saja untuk membedakan status.
- Ukuran target sentuh memadai di ponsel.
- Periksa zoom browser dan pembesaran teks.
- Uji kontras sesuai WCAG 2.2 AA sebagai target.
- Soal bergambar harus memiliki teks alternatif yang relevan jika gambar bermakna.
- Uji di browser desktop dan ponsel yang didukung sekolah.

## 11. Onboarding dan bantuan

- Pengguna baru melihat panduan singkat sesuai role.
- Guru dapat melewati dan membuka kembali panduan.
- Sediakan contoh dokumen Word dan Excel.
- Sediakan video singkat untuk tugas utama.
- Pusat bantuan memakai pencarian berdasarkan pertanyaan guru.
- Bantuan kontekstual muncul di halaman impor, pembuatan ujian, dan koreksi.
- Jangan menggunakan istilah teknis tanpa penjelasan.

## 12. Uji usability

Uji dengan guru yang kemampuan digitalnya beragam. Skenario minimum:

1. Login dan menemukan menu bank soal.
2. Mengunggah soal Word.
3. Memperbaiki satu soal yang tidak terbaca.
4. Membuat ujian untuk satu kelas.
5. Memeriksa ringkasan dan menerbitkan ujian.
6. Melihat hasil dan mengunduh rekap.

Ukur:

- Persentase tugas berhasil tanpa bantuan.
- Waktu untuk menyelesaikan tugas.
- Jumlah kesalahan dan pengulangan.
- Bagian yang memerlukan bantuan.
- Komentar pengguna dan tingkat kepercayaan.
- SUS atau instrumen usability lain bila sesuai.

Jangan menganggap desain mudah hanya berdasarkan penilaian tim developer. Gunakan temuan guru untuk memperbaiki alur dan istilah.
