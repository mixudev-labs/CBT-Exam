# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## CBT Sekolah — Sistem Ujian dan Evaluasi Pembelajaran SMA

**Versi:** 1.0  
**Tanggal:** 19 Desember 2026  
**Status:** Draft baseline teknis untuk desain dan implementasi  
**Basis dokumen:** IEEE/ISO/IEC 29148 sebagai panduan rekayasa kebutuhan; ISO/IEC 25010:2023 untuk kualitas produk

---

## Kendali Dokumen

| Item | Keterangan |
|---|---|
| Nama sistem | CBT Sekolah |
| Jenis dokumen | Software Requirements Specification |
| Versi | 1.0 |
| Status | Draft baseline |
| Bahasa utama | Bahasa Indonesia |
| Pengguna | Admin, operator, guru, pengawas, kepala sekolah, siswa |
| Prioritas deployment | Shared hosting yang memenuhi syarat, dengan jalur migrasi VPS |
| Target beban | 1.000 peserta aktif pada satu periode ujian; harus dibuktikan dengan pengujian |

## 1. Pendahuluan

### 1.1 Tujuan dokumen

Dokumen ini mendefinisikan kebutuhan perangkat lunak CBT Sekolah secara terukur agar dapat digunakan oleh pemilik produk, sekolah, analis, pengembang, UI/UX designer, tester, dan tim operasional sebagai dasar desain, implementasi, verifikasi, dan penerimaan sistem.

### 1.2 Ruang lingkup sistem

CBT Sekolah mengelola data sekolah, pengguna, siswa, kelas, mata pelajaran, bank soal, impor dokumen soal, pembuatan ujian, jadwal, pembagian peserta, token, pelaksanaan ujian, pengawasan, penyimpanan jawaban, koreksi, publikasi hasil, analisis, laporan, audit, dan backup.

### 1.3 Konvensi kebutuhan

- **SHALL / HARUS:** persyaratan wajib untuk dinyatakan terpenuhi.
- **SHOULD / SEBAIKNYA:** persyaratan penting yang dapat ditunda dengan alasan terdokumentasi.
- **MAY / DAPAT:** fitur opsional.
- **P0:** MVP/wajib sebelum penggunaan nyata.
- **P1:** rilis peningkatan setelah MVP stabil.
- **P2:** pengembangan lanjutan.
- Semua waktu disimpan sebagai timestamp yang konsisten dan ditampilkan menggunakan zona waktu sekolah (default Asia/Jakarta) dengan sumber waktu server.

### 1.4 Istilah

| Istilah | Definisi |
|---|---|
| CBT | Computer-Based Test; ujian berbasis komputer/peramban |
| NIS | Nomor Induk Siswa yang digunakan untuk identifikasi peserta |
| Kode ujian | Kode akses untuk ujian/sesi tertentu; bukan pengganti verifikasi identitas |
| Attempt | Satu kejadian pengerjaan ujian oleh seorang siswa |
| Autosave | Pengiriman perubahan jawaban secara otomatis ke server |
| Idempotency | Mekanisme agar pengiriman ulang operasi yang sama tidak membuat efek ganda |
| Admission control | Pengendalian peserta yang boleh mulai/masuk berdasarkan kapasitas atau gelombang |
| Import preview | Tampilan hasil pembacaan dokumen sebelum soal disimpan |
| P95 | Persentil ke-95 waktu respons; 95% request lebih cepat dari nilai tersebut |
| Virtual user | Pengguna simulasi dalam alat uji beban seperti JMeter |
| Shared hosting | Hosting multi-tenant dengan batas CPU, RAM, proses, koneksi dan I/O per akun |

## 2. Deskripsi Umum

### 2.1 Perspektif produk

Sistem merupakan aplikasi web berbasis API. Frontend React dijalankan di browser pengguna dan dibangun menggunakan Vite menjadi aset statis. Backend Laravel memproses aturan bisnis dan mengakses MariaDB. Sistem tidak memerlukan Node.js sebagai proses produksi pada shared hosting.

### 2.2 Arsitektur logis

```text
Browser Admin / Guru / Pengawas / Siswa
               |
               | HTTPS, same-origin
               v
       Apache / LiteSpeed
          |          |
          |          +---- Aset statis React (hasil build Vite)
          |
          v
       Laravel API (PHP)
          |       |        |
          |       |        +---- File storage privat
          |       +------------- Cache / rate limit
          +--------------------- MariaDB

Tahap VPS: Redis, worker queue, monitoring, object storage,
           reverse proxy/load balancer dan pemisahan database
```

### 2.3 Komponen teknologi baseline

| Lapisan | Teknologi baseline | Catatan |
|---|---|---|
| Backend | Laravel 13 | PHP >= 8.3; cek ekstensi sesuai dokumentasi Laravel |
| Frontend | React + TypeScript | Client-side UI; tidak memakai SSR pada baseline |
| Build | Vite | Build di laptop/CI; hasil statis diunggah ke `public/build` |
| Database | MariaDB/MySQL | Versi yang didukung provider; gunakan InnoDB dan foreign key |
| Web server | Apache/LiteSpeed | Shared hosting; document root diarahkan ke `public` |
| Auth SPA | Laravel Sanctum, cookie session same-origin | CSRF aktif; hindari token di localStorage |
| Cache MVP | File/database cache sesuai dukungan hosting | Uji konkurensi dan atomicity; Redis tidak diasumsikan tersedia |
| Queue MVP | Database queue/cron hanya untuk tugas non-kritis | Tidak digunakan untuk autosave jawaban |
| File parsing | PHPWord untuk `.docx`; PhpSpreadsheet untuk `.xlsx`, `.xls`, CSV | Uji memory dan ukuran file |
| CDN/proxy | Cloudflare opsional | Cache aset statis; jangan cache endpoint API/hasil privat secara publik |
| Load testing | Apache JMeter | Jalankan pada lingkungan dan akun hosting yang disetujui |
| Security baseline | OWASP ASVS 5.0 sebagai checklist | Prioritaskan authentication, access control, file upload, logging |

Laravel 13 mensyaratkan PHP 8.3 atau lebih baru dan ekstensi tertentu [R01]. Vite menghasilkan bundle produksi yang cocok disajikan sebagai aset statis [R02]. Laravel Sanctum mendukung autentikasi SPA first-party dengan cookie/session dan CSRF [R03].

### 2.4 Batas lingkungan shared hosting

Sistem tidak boleh mengasumsikan tersedianya:

- Redis lokal atau akses Redis eksternal.
- Supervisor atau daemon worker yang berjalan terus-menerus.
- Docker, root access, Nginx custom, atau konfigurasi PHP-FPM khusus.
- Node.js runtime permanen.
- WebSocket/server-sent events.
- Kapasitas CPU/RAM/Entry Processes/koneksi database tertentu.

Sebelum memilih provider, tim wajib memeriksa PHP 8.3+, ekstensi, CPU, physical memory, Entry Processes, I/O, IOPS, jumlah koneksi database, ukuran database, batas upload, cron, SSH, backup, dan kebijakan fair use. CloudLinux mencatat Entry Processes sebagai batas proses/koneksi dinamis dan menunjukkan bahwa nilai paket hosting dapat sangat berbeda [R04].

### 2.5 Batas dan asumsi

1. Sekolah menyediakan data siswa/guru yang sah dan telah dibersihkan.
2. Sekolah menunjuk pemilik data dan petugas yang berwenang.
3. Sekolah menyediakan perangkat dan jaringan siswa yang sesuai.
4. Jam resmi ujian mengikuti waktu server.
5. Browser siswa mendukung JavaScript, IndexedDB, dan TLS modern.
6. Penggunaan perangkat ponsel perlu kebijakan terpisah karena ukuran layar dan potensi gangguan.
7. Shared hosting adalah target deployment awal, bukan bukti kapasitas 1.000 peserta.
8. Kualitas parser Word bergantung pada struktur dokumen; tidak semua format Word dapat dikonversi akurat.

## 3. Kelas Pengguna dan Hak Akses

| Role | Hak utama | Batasan |
|---|---|---|
| Super Admin (opsional, operator penyedia) | Konfigurasi instalasi dan pemulihan | Tidak rutin mengakses isi jawaban/nilai tanpa kebutuhan dan audit |
| Admin Sekolah | Semua konfigurasi sekolah, pengguna, data, hak akses, publikasi hasil | Perubahan kritis wajib tercatat |
| Operator | Data siswa, kelas, jadwal, sesi, peserta, token, laporan administratif | Tidak otomatis dapat mengubah kunci/nilai |
| Guru | Soal, bank soal, ujian yang ditugaskan, koreksi, hasil sesuai kewenangan | Tidak dapat mengubah data sekolah global |
| Pengawas | Peserta, status, kehadiran, bantuan, insiden, aksi terbatas | Tidak dapat melihat kunci atau mengubah nilai |
| Kepala Sekolah | Dashboard dan laporan baca-saja | Tidak dapat mengubah data kecuali diberikan izin eksplisit |
| Siswa | Mengakses ujian terdaftar, menjawab, meminta bantuan, melihat hasil yang dipublikasikan | Tidak dapat melihat soal/kunci di luar waktu dan izin |

Semua akses harus diperiksa di backend. Menyembunyikan tombol pada frontend tidak dianggap sebagai kontrol otorisasi.

## 4. Kebutuhan Antarmuka Eksternal

### 4.1 Antarmuka pengguna

- Bahasa Indonesia sebagai default.
- Layout responsif minimal untuk desktop/laptop dan tablet; UI siswa dapat digunakan pada ponsel bila diaktifkan sekolah.
- Navigasi konsisten per role.
- Label, bantuan, status, dan pesan kesalahan menggunakan bahasa nonteknis.
- Semua kontrol utama bisa dioperasikan dengan keyboard dan memiliki fokus terlihat.
- Target kontras dan aksesibilitas mengikuti WCAG 2.2 AA sejauh relevan [R05].

### 4.2 Antarmuka perangkat lunak

- Laravel API mengirim dan menerima JSON.
- Frontend dan API pada domain yang sama untuk mengurangi kompleksitas cookie/CORS pada shared hosting.
- MariaDB sebagai sumber data transaksional.
- Cache eksternal dapat diaktifkan kemudian tanpa mengubah service/domain logic.
- File hasil impor disimpan privat dan dibaca oleh service parser.
- Integrasi email/WhatsApp bukan syarat MVP.

### 4.3 Antarmuka file

| Jenis | Format MVP | Format lanjutan | Catatan |
|---|---|---|---|
| Soal Word | `.docx` | `.doc` melalui konversi, bukan parsing native MVP | Struktur kompleks perlu pemeriksaan manual |
| Soal Excel | `.xlsx` | `.xls`, `.csv` | Template resmi dan pemetaan kolom |
| Gambar | `.png`, `.jpg`, `.jpeg`, `.webp` | format lain setelah review keamanan | Batas ukuran dan dimensi |
| Laporan | `.xlsx`, `.pdf` | `.csv` | Unduhan harus mengikuti hak akses |

PHPWord mendukung pemrosesan OOXML/ODF/RTF sesuai dukungan reader [R06]. PhpSpreadsheet mendukung pembacaan `.xlsx`, `.xls`, CSV dan format spreadsheet lain dengan cakupan fitur yang berbeda [R07].

## 5. Kebutuhan Fungsional

### 5.1 Identitas, login, sesi, dan akses

| ID | Prioritas | Kebutuhan (sistem HARUS...) | Kriteria penerimaan ringkas |
|---|---|---|---|
| IAM-001 | P0 | Menyediakan login admin/operator/guru/pengawas menggunakan kredensial akun yang dikelola sekolah. | Akun valid dapat masuk; kredensial salah ditolak tanpa membocorkan akun mana yang valid. |
| IAM-002 | P0 | Menyediakan login siswa menggunakan NIS dan kode ujian yang berlaku. | Hanya siswa yang ditugaskan pada ujian/sesi dapat masuk. |
| IAM-003 | P0 | Memvalidasi status aktif siswa dan status ujian sebelum membuat attempt. | Siswa nonaktif/tidak terdaftar/di luar jendela ujian ditolak dengan pesan yang mudah dipahami. |
| IAM-004 | P0 | Membatasi percobaan login berdasarkan NIS, kode ujian, akun, dan sinyal IP secara proporsional. | Percobaan berulang dibatasi dan dicatat; satu IP laboratorium tidak otomatis memblokir semua siswa. |
| IAM-005 | P0 | Menjalankan otorisasi berdasarkan role, penugasan, dan kepemilikan data. | Pengguna tidak dapat mengakses data role/sekolah lain dengan mengganti ID URL/API. |
| IAM-006 | P0 | Menyediakan logout dan pengakhiran sesi yang aman. | Sesi tidak dapat digunakan setelah logout/invalidasi. |
| IAM-007 | P0 | Mengelola masa sesi dan CSRF untuk SPA same-origin. | Request state-changing tanpa CSRF/session sah ditolak. |
| IAM-008 | P0 | Menyediakan reset akun staf melalui admin. | Reset tercatat dan pengguna diminta mengganti kredensial bila kebijakan sekolah mensyaratkan. |
| IAM-009 | P1 | Mendukung PIN personal/QR peserta sebagai opsi verifikasi tambahan. | Fitur dapat diaktifkan tanpa mengubah NIS sebagai identitas dasar. |
| IAM-010 | P0 | Menyimpan audit akses dan perubahan kritis. | Log memuat aktor, waktu, tindakan, objek, dan hasil tanpa menyimpan password/token rahasia. |

**Catatan desain login siswa:** NIS + satu kode ujian bersama mudah dioperasikan, tetapi bukan autentikasi kuat karena kode dapat tersebar. Pengawas perlu memverifikasi identitas peserta. Untuk ujian berisiko tinggi, sekolah sebaiknya mengaktifkan PIN personal atau QR sekali pakai.

### 5.2 Data sekolah dan peserta

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| ADM-001 | P0 | Admin mengelola profil sekolah dan zona waktu. | Perubahan tersimpan dan tercatat. |
| ADM-002 | P0 | Admin/operator mengelola tahun ajaran dan semester. | Hanya periode yang ditandai aktif dipakai untuk data baru. |
| ADM-003 | P0 | Operator mengelola tingkat, kelas, jurusan/program, dan rombel. | Kelas dapat dihubungkan dengan siswa dan guru. |
| ADM-004 | P0 | Operator mengelola mata pelajaran. | Kode/nama unik sesuai aturan sekolah. |
| ADM-005 | P0 | Operator mengimpor siswa dari template Excel. | Sistem menampilkan preview, duplikasi, baris gagal, dan hasil sebelum penyimpanan final. |
| ADM-006 | P0 | Operator mengimpor guru/staf atau membuatnya manual. | Akun hanya aktif setelah disimpan dan role ditetapkan. |
| ADM-007 | P0 | Operator mengelola perpindahan kelas dan status siswa. | Riwayat periode lama tidak hilang. |
| ADM-008 | P0 | Admin menetapkan penugasan guru ke kelas/mapel. | Guru hanya melihat data yang ditugaskan atau dibagikan. |
| ADM-009 | P0 | Admin mengelola pengawas dan ruang/sesi. | Penugasan bentrok dapat dideteksi atau diberi peringatan. |
| ADM-010 | P1 | Sistem mendeteksi data ganda atau tidak lengkap. | Siswa tanpa NIS/kelas dan NIS ganda ditampilkan untuk diperbaiki. |

### 5.3 Bank soal dan editor

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| QST-001 | P0 | Guru membuat, melihat, mengubah, mengarsipkan soal. | Soal memiliki status draft/aktif/arsip. |
| QST-002 | P0 | Sistem mendukung pilihan ganda tunggal, benar/salah, isian, dan esai. | Setiap tipe memiliki editor dan aturan penilaian. |
| QST-003 | P1 | Sistem mendukung pilihan ganda jamak, numerik, menjodohkan, dan stimulus bersama. | Jawaban disimpan sesuai tipe dan dapat dinilai. |
| QST-004 | P0 | Soal dapat memiliki gambar/lampiran. | Media tampil pada preview dan ujian; akses file dibatasi. |
| QST-005 | P1 | Soal dapat menyimpan pembahasan, topik, kompetensi, tag, dan kesulitan. | Metadata dapat dipakai untuk filter dan laporan. |
| QST-006 | P0 | Guru dapat mem-preview soal sebelum menyimpan. | Preview mendekati tampilan siswa. |
| QST-007 | P1 | Sistem menyimpan riwayat versi soal. | Perubahan setelah soal dipakai tidak mengubah salinan ujian/attempt lama. |
| QST-008 | P1 | Guru dapat menduplikasi soal. | Salinan memiliki ID baru dan tidak mengubah sumber. |
| QST-009 | P1 | Guru dapat berbagi soal ke kelompok guru sesuai izin. | Akses berbagi tercatat dan dapat dicabut. |
| QST-010 | P0 | Sistem tidak menganggap kunci kosong sebagai soal siap ujian untuk tipe objektif. | Validasi memberi pesan dan mencegah penerbitan sampai diperbaiki. |

### 5.4 Impor dokumen

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| IMP-001 | P0 | Sistem menerima `.docx` dan `.xlsx` sesuai batas file. | File dengan ekstensi/MIME tidak sesuai ditolak. |
| IMP-002 | P1 | Sistem menerima `.xls` dan `.csv`. | Pembacaan diuji dengan fixture valid dan rusak. |
| IMP-003 | P0 | Sistem menyediakan template Excel dan contoh Word. | Template dapat diunduh dan memiliki petunjuk singkat. |
| IMP-004 | P0 | Sistem mem-parsing pola umum nomor soal, opsi, dan kunci pada `.docx`. | Hasil tidak langsung disimpan sebagai soal final. |
| IMP-005 | P0 | Sistem menyediakan pemetaan kolom Excel. | Guru dapat memetakan kolom yang namanya berbeda. |
| IMP-006 | P0 | Sistem menampilkan preview dan status per soal. | Setiap soal memiliki status valid/perlu periksa/gagal dan alasan. |
| IMP-007 | P0 | Sistem mengizinkan koreksi manual hasil parsing. | Guru dapat mengedit stem, opsi, kunci, skor, media dan tipe soal. |
| IMP-008 | P0 | Sistem tidak menebak kunci jawaban yang tidak terbaca. | Kunci kosong ditandai sebagai perlu dilengkapi. |
| IMP-009 | P1 | Sistem mengekstrak gambar DOCX dan mengaitkannya dengan soal jika posisi dapat dikenali. | Media yang tidak dapat dipetakan ditampilkan sebagai lampiran tak terasosiasi. |
| IMP-010 | P1 | Sistem mengonversi rumus/format kompleks secara konservatif. | Guru memverifikasi preview; rumus yang tidak dikenali ditandai. |
| IMP-011 | P0 | Sistem mengisolasi file impor sebelum diproses dan menghapusnya sesuai retensi. | File tidak dieksekusi atau disajikan langsung dari webroot. |
| IMP-012 | P0 | Sistem mencatat ringkasan dan error impor. | Guru dapat melihat alasan gagal tanpa melihat stack trace. |

### 5.5 Pembuatan, jadwal, dan publikasi ujian

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| EXM-001 | P0 | Guru membuat ujian melalui wizard. | Wizard dapat diselesaikan tanpa mengisi pengaturan teknis. |
| EXM-002 | P0 | Ujian memiliki nama, mapel, kelas, periode, durasi, dan jadwal. | Validasi mencegah data wajib kosong. |
| EXM-003 | P0 | Guru memilih soal dari bank soal. | Hanya soal valid dan dapat diakses yang dapat dipilih. |
| EXM-004 | P0 | Ujian memiliki daftar peserta/kelas sasaran. | Sistem menolak peserta yang tidak memenuhi aturan. |
| EXM-005 | P0 | Ujian memiliki token/kode akses dengan masa berlaku. | Kode tidak aktif di luar jadwal dan dapat dirotasi oleh role berwenang. |
| EXM-006 | P0 | Sistem mendukung draft, review, scheduled, published, open, closed, grading, results-published, archived. | Transisi status sesuai aturan dan audit. |
| EXM-007 | P0 | Guru dapat melihat preview ujian sebagai siswa. | Preview tidak membuat attempt atau nilai nyata. |
| EXM-008 | P0 | Sistem memvalidasi kesiapan ujian sebelum publish. | Peserta, soal, kunci, durasi, jadwal dan pengawas diperiksa. |
| EXM-009 | P0 | Sistem mendukung urutan soal dan opsi acak per peserta. | Seed/permutation attempt disimpan agar review konsisten. |
| EXM-010 | P0 | Sistem mendukung kebijakan navigasi soal. | Kebijakan bebas/berurutan diterapkan server-side. |
| EXM-011 | P1 | Sistem memperingatkan jadwal bentrok. | Konflik kelas, ruang, pengawas, dan peserta terlihat sebelum publish. |
| EXM-012 | P1 | Sistem mendukung remedial dan ujian susulan. | Sesi dan kebijakan berbeda tercatat. |
| EXM-013 | P0 | Sistem tidak mengubah soal pada ujian yang telah memiliki attempt tanpa proses versi baru. | Attempt lama tetap merujuk snapshot soal yang sama. |

### 5.6 Pelaksanaan ujian dan jawaban

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| RUN-001 | P0 | Sistem memeriksa peserta, jadwal, token, dan attempt sebelum mulai. | Request yang tidak sah ditolak. |
| RUN-002 | P0 | Sistem hanya membuat satu attempt aktif per peserta dan ujian kecuali aturan mengizinkan. | Constraint database dan transaksi mencegah attempt ganda. |
| RUN-003 | P0 | Timer dihitung berdasarkan waktu server. | Mengubah jam perangkat tidak mengubah waktu tersisa. |
| RUN-004 | P0 | Sistem menampilkan navigasi dan status jawaban. | Status sesuai data lokal/server dan tidak mengklaim tersimpan sebelum konfirmasi server. |
| RUN-005 | P0 | Sistem menyimpan jawaban dengan request ID unik dan nomor versi. | Pengiriman ulang request yang sama tidak menggandakan atau menimpa jawaban terbaru. |
| RUN-006 | P0 | Sistem menerima jawaban hanya jika attempt masih sah dan belum ditutup. | Jawaban setelah batas waktu ditolak atau diproses sesuai aturan auto-submit yang terdokumentasi. |
| RUN-007 | P0 | Sistem mendukung retry dengan backoff dan jitter untuk kegagalan jaringan sementara. | Retry tidak membuat duplikasi; jumlah retry dibatasi. |
| RUN-008 | P0 | Sistem menyimpan perubahan yang belum dikonfirmasi di IndexedDB pada perangkat. | Setelah reconnect, perubahan dapat disinkronkan dengan kontrol konflik. |
| RUN-009 | P0 | Sistem menyediakan resume untuk attempt yang masih sah. | Peserta kembali ke attempt yang sama dan timer mengikuti batas server. |
| RUN-010 | P0 | Sistem menyediakan konfirmasi submit. | Ringkasan soal kosong dan tindakan selesai ditampilkan. |
| RUN-011 | P0 | Sistem mendukung auto-submit pada batas waktu. | Job/scheduler atau pemeriksaan server menutup attempt sesuai end_time; tidak bergantung pada tab browser saja. |
| RUN-012 | P0 | Submit bersifat idempoten. | Klik ganda atau retry tidak menimbulkan dua hasil/dua attempt. |
| RUN-013 | P1 | Siswa dapat meminta bantuan pengawas. | Pesan tercatat dengan attempt, waktu, dan status tindak lanjut. |
| RUN-014 | P1 | Sistem mencatat event fokus/tab sebagai sinyal observasi jika diaktifkan. | Event tidak secara otomatis menetapkan kecurangan atau membatalkan ujian. |
| RUN-015 | P0 | Sistem menampilkan status koneksi dan sinkronisasi. | Pesan membedakan offline, mengirim, tersimpan, dan gagal. |

### 5.7 Pengawasan dan insiden

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| PRO-001 | P0 | Admin/operator menugaskan pengawas ke sesi/ruang. | Pengawas hanya melihat peserta yang ditugaskan. |
| PRO-002 | P0 | Pengawas melihat daftar peserta dan status. | Filter/pencarian dapat digunakan tanpa membuka data yang tidak berwenang. |
| PRO-003 | P0 | Pengawas mencatat kehadiran. | Status hadir/tidak hadir/izin dapat diperbarui dan tercatat. |
| PRO-004 | P0 | Pengawas mencatat insiden. | Jenis, deskripsi, waktu, pelapor, dan tindak lanjut tersimpan. |
| PRO-005 | P1 | Pengawas memantau permintaan bantuan siswa. | Permintaan memiliki status baru/diproses/selesai. |
| PRO-006 | P1 | Role berwenang memberi tambahan waktu atau mengakhiri attempt dengan alasan. | Aksi memerlukan konfirmasi, alasan, dan audit log. |
| PRO-007 | P1 | Sistem menghasilkan laporan pengawasan. | Laporan dapat diunduh per sesi/ruang. |

### 5.8 Penilaian dan hasil

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| GRA-001 | P0 | Sistem menghitung nilai tipe objektif berdasarkan kunci dan bobot. | Perhitungan dapat diuji dengan test case nilai. |
| GRA-002 | P0 | Guru mengoreksi esai secara manual. | Guru dapat memberi skor dan catatan. |
| GRA-003 | P1 | Guru menggunakan rubrik untuk esai. | Nilai akhir mengikuti bobot kriteria. |
| GRA-004 | P0 | Sistem menyimpan versi kunci/nilai dan perubahan. | Perubahan disertai aktor, waktu, alasan. |
| GRA-005 | P0 | Sistem mendukung review dan publikasi hasil terpisah. | Siswa tidak melihat nilai sebelum status publikasi. |
| GRA-006 | P0 | Sistem menghasilkan rekap kelas/mapel. | Nilai dan identitas sesuai filter. |
| GRA-007 | P1 | Sistem menghitung statistik ujian dan butir soal. | Statistik menggunakan data attempt valid dan menjelaskan metode. |
| GRA-008 | P0 | Sistem dapat mengunduh hasil ke Excel/PDF. | File dapat dibuka dan isi cocok dengan data yang tampil. |

### 5.9 Laporan, audit, dan administrasi sistem

| ID | Prioritas | Kebutuhan | Kriteria penerimaan ringkas |
|---|---|---|---|
| REP-001 | P0 | Sistem menghasilkan daftar peserta dan kehadiran. | Filter ujian/sesi/kelas berfungsi. |
| REP-002 | P0 | Sistem menghasilkan rekap nilai. | Nilai, status, dan waktu sesuai sumber data. |
| REP-003 | P1 | Sistem menghasilkan berita acara ujian. | Identitas sekolah, mapel, waktu, peserta, pengawas, dan insiden disertakan. |
| REP-004 | P0 | Sistem mengaudit perubahan penting. | Log tidak dapat diubah oleh role biasa. |
| REP-005 | P1 | Sistem menghasilkan laporan analisis butir. | Facility/difficulty dan discrimination ditandai sebagai indikator analitik, bukan penilaian otomatis kualitas guru. |
| SYS-001 | P0 | Sistem menyediakan status kesiapan ujian. | Pemeriksaan database, jadwal, peserta, soal dan konfigurasi menghasilkan status serta pesan. |
| SYS-002 | P0 | Sistem mendukung backup database dan file penting. | Jadwal, lokasi, retensi dan hasil backup tercatat. |
| SYS-003 | P0 | Sistem mendukung uji pemulihan backup. | Dokumen operasional mencatat hasil restore. |
| SYS-004 | P0 | Sistem membatasi ukuran, tipe, dan frekuensi upload. | File di luar kebijakan ditolak. |
| SYS-005 | P0 | Sistem menyediakan halaman bantuan dan panduan. | Panduan dapat dicari dan dibaca per role. |
| SYS-006 | P1 | Sistem menyediakan notifikasi aplikasi. | Notifikasi memiliki status baca/tidak baca dan target pengguna. |

## 6. Aturan Bisnis

### 6.1 Aturan peserta dan attempt

- Satu peserta hanya boleh memiliki satu attempt aktif untuk satu ujian, kecuali sekolah mengaktifkan retake/susulan dengan aturan khusus.
- NIS harus unik dalam lingkup sekolah dan tahun/periode sesuai kebijakan data.
- Peserta harus terdaftar pada daftar peserta atau grup sasaran ujian.
- Kode ujian hanya berlaku pada jendela waktu dan ujian yang ditetapkan.
- Kode bersama tidak menggantikan verifikasi identitas oleh pengawas.

### 6.2 Waktu ujian

- `scheduled_start_at` dan `scheduled_end_at` adalah waktu resmi yang dikelola server.
- `started_at` dan `deadline_at` disimpan pada attempt.
- Timer browser hanya menampilkan sisa waktu; server tetap memvalidasi setiap operasi.
- Perubahan jam perangkat tidak boleh menambah durasi.
- Tambahan waktu harus tercatat dan hanya dilakukan role berwenang.
- Kebijakan gelombang dapat memberi `started_at` per peserta/sesi; bila sekolah mensyaratkan start/finish identik, target hosting wajib dibuktikan pada uji beban khusus.

### 6.3 Jawaban dan sinkronisasi

- Setiap perubahan jawaban berisi `attempt_id`, `question_id`, `client_operation_id`, `answer_version`, payload jawaban, dan waktu perubahan klien.
- Server menyimpan `server_received_at` dan versi kanonik.
- Request dengan `client_operation_id` yang sama harus idempoten.
- Untuk perubahan bersamaan, server menerapkan aturan versi/urutan yang jelas; versi lama tidak boleh menimpa versi baru.
- Status “tersimpan” hanya diberikan setelah server mengonfirmasi commit database.
- Data lokal di IndexedDB merupakan salinan pemulihan sementara, bukan sumber nilai resmi.

### 6.4 Randomisasi

- Urutan soal/opsi dihasilkan per attempt dan disimpan sebagai snapshot/permutation.
- Review attempt harus menampilkan urutan yang benar-benar dilihat siswa.
- Randomisasi tidak boleh mengubah bobot/kunci yang sudah ditetapkan.

### 6.5 Status ujian

`DRAFT -> REVIEW -> SCHEDULED -> PUBLISHED -> OPEN -> CLOSED -> GRADING -> RESULTS_PUBLISHED -> ARCHIVED`

- Transisi dapat dibatasi oleh role.
- Ujian yang telah memiliki attempt tidak dapat diubah secara destruktif.
- Pembatalan ujian memerlukan alasan dan notifikasi.

### 6.6 Status attempt

`READY -> IN_PROGRESS -> SUBMITTED | AUTO_SUBMITTED | INVALIDATED`

- Hilang koneksi tidak mengubah attempt menjadi gagal; status tetap `IN_PROGRESS` selama batas waktu belum lewat.
- `INVALIDATED` hanya boleh ditetapkan role berwenang dan harus memiliki alasan.
- `SUBMITTED` dan `AUTO_SUBMITTED` bersifat final kecuali proses koreksi administratif yang diaudit.

## 7. Model Data Konseptual

| Entitas | Atribut inti / tujuan |
|---|---|
| School | Identitas sekolah, zona waktu, kebijakan |
| User | Nama, username/email, kredensial hash, status |
| Role / Permission | Peran dan izin |
| Student | NIS, identitas dasar, status |
| TeacherProfile | NIP/identitas staf, data guru |
| AcademicYear | Tahun ajaran, semester, status aktif |
| ClassGroup | Tingkat, rombel, jurusan/program |
| Enrollment | Relasi siswa dengan kelas/periode |
| Subject | Mata pelajaran |
| TeachingAssignment | Relasi guru-kelas-mapel |
| QuestionBank | Pemilik bank, mapel, kategori |
| Question | Tipe, teks, status, kesulitan, versi |
| QuestionOption | Opsi jawaban dan indikator kunci/umpan balik |
| QuestionMedia | Gambar/lampiran privat |
| ImportBatch | File sumber, uploader, status, ringkasan |
| ImportRow / ParsedQuestion | Hasil parser, warning, koreksi dan mapping |
| Exam | Identitas ujian, status, mapel, aturan |
| ExamQuestion | Snapshot soal, skor, urutan dan randomisasi |
| ExamAssignment | Penetapan peserta/kelas |
| ExamSession | Gelombang, jadwal, ruang, token |
| ProctorAssignment | Pengawas pada sesi/ruang |
| ExamAttempt | Peserta, status, start, deadline, submit |
| AttemptAnswer | Jawaban kanonik, versi, skor |
| AnswerOperation | Idempotency key dan status operasi |
| Incident | Catatan pengawas/permintaan bantuan |
| GradeReview | Koreksi manual, rubric, catatan |
| ResultPublication | Status dan waktu publikasi hasil |
| AuditLog | Aktor, aksi, objek, waktu, metadata aman |
| Notification | Pemberitahuan ke pengguna |
| BackupRecord | Lokasi, waktu, status dan retensi backup |

### 7.1 Constraint penting

- Unique: `(school_id, nis)` atau aturan unik yang ditetapkan sekolah.
- Unique: `(exam_id, student_id)` untuk satu attempt aktif/valid sesuai kebijakan.
- Unique: `(attempt_id, question_id)` untuk satu jawaban kanonik per soal.
- Unique: `(attempt_id, client_operation_id)` untuk operasi penyimpanan idempoten.
- Foreign key untuk data inti dan kebijakan soft-delete/arsip yang jelas.
- Index pada `exam_id`, `student_id`, `attempt_id`, `status`, `scheduled_start_at`, `deadline_at`, dan foreign key filter laporan.
- Hindari indeks berlebihan yang memperberat write; validasi melalui query profiling.

## 8. API dan Kontrak Integrasi

### 8.1 Prinsip API

- REST/JSON, versi prefix `/api/v1`.
- Semua endpoint state-changing memerlukan autentikasi dan CSRF/session yang sesuai.
- Validasi input dilakukan di server.
- Respons error memakai format konsisten dan pesan awam.
- Paginasi/filter/sort untuk daftar besar.
- Jangan mengirim kunci jawaban ke frontend siswa sebelum kebijakan review mengizinkan.
- API jawaban menggunakan idempotency key dan versioning.

### 8.2 Kelompok endpoint logis

| Kelompok | Contoh endpoint |
|---|---|
| Auth | `POST /api/v1/auth/login`, `POST /api/v1/student/exam-access`, `POST /api/v1/logout` |
| Master data | `/api/v1/students`, `/classes`, `/subjects`, `/teachers` |
| Questions | `/api/v1/questions`, `/question-banks`, `/imports` |
| Import review | `GET /api/v1/imports/{id}/preview`, `PATCH /api/v1/imports/{id}/questions/{row}` |
| Exams | `/api/v1/exams`, `/exams/{id}/publish`, `/exams/{id}/readiness` |
| Sessions | `/api/v1/exams/{id}/sessions`, `/sessions/{id}/candidates` |
| Attempts | `POST /api/v1/attempts/start`, `GET /api/v1/attempts/{id}` |
| Answers | `PUT /api/v1/attempts/{id}/answers/{questionId}` |
| Submit | `POST /api/v1/attempts/{id}/submit` |
| Proctor | `/api/v1/proctor/sessions/{id}/candidates`, `/incidents` |
| Grading | `/api/v1/grading/attempts/{id}`, `/publish` |
| Reports | `/api/v1/reports/exams/{id}/grades`, `/attendance`, `/statistics` |
| System | `/api/v1/health`, `/api/v1/readiness/{examId}` |

Endpoint di atas adalah kontrak rancangan, bukan implementasi yang sudah tersedia. Nama dan payload final dikunci saat desain API.

### 8.3 Format operasi autosave (konseptual)

```json
{
  "client_operation_id": "uuid",
  "answer_version": 4,
  "answer": { "selected_option_id": "uuid-option" },
  "client_changed_at": "2026-12-19T08:15:30+07:00"
}
```

Server mengembalikan status diterima, versi kanonik, `server_received_at`, dan status penyimpanan. Respons sukses berarti transaksi database telah selesai.

## 9. Kebutuhan Non-Fungsional

### 9.1 Kinerja dan kapasitas

| ID | Kebutuhan | Target / cara verifikasi |
|---|---|---|
| NFR-PERF-001 | Sistem harus ditargetkan untuk 1.000 peserta aktif. | Uji JMeter pada hosting/konfigurasi yang benar-benar akan dipakai. |
| NFR-PERF-002 | Uji harus mencakup login, mengambil paket soal, menjawab, autosave, reconnect, submit dan pengawasan. | Skenario realistis dengan think time, bukan hit endpoint tunggal. |
| NFR-PERF-003 | P95 endpoint utama ditargetkan <2 detik pada profil beban penerimaan. | Pisahkan latency server dan network; tetapkan baseline di lingkungan uji. |
| NFR-PERF-004 | Error rate 5xx ditargetkan <1% pada profil target. | JMeter + log aplikasi; 429 yang disengaja dianalisis terpisah. |
| NFR-PERF-005 | Tidak boleh ada jawaban terkonfirmasi yang hilang atau terduplikasi. | Rekonsiliasi seluruh operasi uji dengan database final. |
| NFR-PERF-006 | Submit serentak harus diuji secara khusus. | Simulasikan penyelesaian pada satu jendela waktu dan verifikasi semua attempt final. |
| NFR-PERF-007 | Aset statis harus diminimalkan dan di-cache dengan versioned fingerprint. | Audit ukuran bundle dan header cache. |
| NFR-PERF-008 | Dashboard pengawas menggunakan refresh terkontrol, bukan polling sangat rapat. | Uji query rate dan jumlah request per menit. |

**Catatan:** target P95 dan error rate adalah kriteria awal yang harus divalidasi dengan sekolah. Bila shared hosting tidak memenuhi target, tidak boleh dilakukan klaim 1.000 peserta. Opsi yang sah adalah membagi gelombang/sesi atau migrasi ke VPS.

### 9.2 Keandalan dan pemulihan

- NFR-REL-001: Setiap jawaban yang dikonfirmasi server harus persisten.
- NFR-REL-002: Gangguan browser/jaringan sementara tidak boleh otomatis menghapus attempt.
- NFR-REL-003: Retry operasi harus idempoten.
- NFR-REL-004: Backup database minimal harian dan sebelum periode ujian besar; retensi ditetapkan sekolah/provider.
- NFR-REL-005: Restore backup diuji sebelum go-live dan secara berkala.
- NFR-REL-006: Target RPO/RTO final dikonfirmasi dengan sekolah dan provider. Baseline usulan: RPO maksimal 24 jam untuk backup harian, namun strategi backup lebih sering disarankan selama musim ujian; RTO ditetapkan setelah latihan restore.

### 9.3 Keamanan

- NFR-SEC-001: HTTPS wajib untuk seluruh aplikasi.
- NFR-SEC-002: Password akun staf disimpan dengan password hashing yang sesuai framework; tidak pernah disimpan plaintext.
- NFR-SEC-003: Session/cookie memiliki konfigurasi Secure, HttpOnly, SameSite yang sesuai.
- NFR-SEC-004: CSRF protection aktif pada operasi state-changing.
- NFR-SEC-005: Otorisasi dilakukan server-side dan diuji terhadap akses IDOR.
- NFR-SEC-006: Rate limit login dan endpoint sensitif menggunakan identitas pengguna/siswa dan sinyal tambahan; IP tidak menjadi satu-satunya identitas karena laboratorium dapat berbagi IP.
- NFR-SEC-007: File upload membatasi extension, signature/MIME, ukuran, nama file acak, akses user, penyimpanan privat/non-webroot dan pemindaian bila tersedia [R08].
- NFR-SEC-008: Kunci jawaban dan nilai yang belum diterbitkan tidak tersedia pada respons siswa.
- NFR-SEC-009: Audit log untuk perubahan kunci, nilai, durasi, attempt, token, publikasi, dan role tidak dapat diubah role biasa.
- NFR-SEC-010: Dependensi Composer/npm dipantau dan diperbarui; vulnerability scan dilakukan sebelum rilis.
- NFR-SEC-011: Pengujian keamanan memakai OWASP ASVS 5.0 sebagai baseline verifikasi [R09].

### 9.4 Privasi dan perlindungan data

- NFR-PRIV-001: Sistem hanya mengumpulkan data yang diperlukan untuk administrasi dan ujian.
- NFR-PRIV-002: Tujuan pemrosesan, dasar, akses, retensi, dan prosedur permintaan koreksi/penghapusan ditetapkan sekolah.
- NFR-PRIV-003: Tidak merekam webcam, biometrik, lokasi, atau data sensitif lain pada MVP.
- NFR-PRIV-004: Data hasil dan jawaban hanya dapat diakses role berwenang.
- NFR-PRIV-005: Data dihapus/diarsipkan sesuai kebijakan retensi; backup mengikuti jadwal penghapusan yang disepakati.
- NFR-PRIV-006: Penanggung jawab sekolah meninjau kewajiban UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi sebelum go-live [R10].

### 9.5 Usability dan aksesibilitas

- NFR-UX-001: Guru dapat menyelesaikan alur impor dan pembuatan ujian dengan wizard dan tanpa istilah teknis.
- NFR-UX-002: Kesalahan ditampilkan dengan sebab dan langkah perbaikan.
- NFR-UX-003: Form penting memiliki contoh, label, dan validasi dekat dengan field.
- NFR-UX-004: Draft soal/ujian disimpan otomatis atau memiliki peringatan perubahan yang belum tersimpan.
- NFR-UX-005: Tombol utama konsisten dan memakai verba tindakan.
- NFR-UX-006: Pengguna baru mendapat onboarding yang dapat dilewati dan diakses ulang.
- NFR-UX-007: UI diuji dengan guru yang memiliki tingkat keterampilan digital berbeda.
- NFR-UX-008: Aksesibilitas ditargetkan WCAG 2.2 AA untuk fungsi utama yang relevan.

### 9.6 Kompatibilitas

- Browser utama: versi Chrome/Edge yang masih didukung oleh vendor pada waktu rilis; Firefox dapat diuji sebagai kompatibilitas tambahan.
- Perangkat minimum siswa ditetapkan oleh sekolah berdasarkan uji UI dan jaringan.
- Sistem tidak mengandalkan fitur browser eksperimental.
- IndexedDB harus tersedia untuk dukungan penyimpanan lokal sementara; bila tidak, sistem menampilkan peringatan keterbatasan.

### 9.7 Maintainability dan portability

- Backend mengikuti modular monolith dengan modul domain terpisah.
- Frontend menggunakan module-by-feature dan API client terpusat.
- Logika bisnis tidak boleh tergantung pada provider cache/queue tertentu.
- Konfigurasi environment dipisah dari source code.
- Migration dan seed terkontrol.
- Tidak ada data rahasia pada repository.
- Pemindahan ke VPS tidak boleh membutuhkan perubahan alur bisnis atau endpoint API.

## 10. Desain Arsitektur dan Batas Shared Hosting

### 10.1 Arsitektur deployment MVP

**Di laptop/CI:**
- PHP/Composer untuk backend.
- Node.js/npm untuk membangun frontend.
- `npm run build` menghasilkan aset statis.
- Test otomatis dan scan dependensi.

**Di shared hosting:**
- PHP/Laravel melalui Apache/LiteSpeed.
- MariaDB/MySQL.
- File build React (`public/build`).
- Cron untuk scheduler/tugas ringan.
- Cache file/database atau Redis eksternal jika disediakan dan diuji.
- Tidak memerlukan Node.js server.

Document root harus diarahkan ke folder `public`; file `.env`, `vendor`, source backend, dan file upload privat tidak boleh dapat diakses langsung dari web. Laravel menjelaskan persyaratan PHP dan konfigurasi deployment ini [R01].

### 10.2 Strategi trafik

1. Aset JS/CSS/font/gambar menggunakan nama file fingerprint agar aman di-cache.
2. API, jawaban, token, session, dan hasil tidak boleh masuk public cache CDN.
3. Pertanyaan ujian hanya dikirim kepada peserta yang berhak dan pada waktu yang diizinkan.
4. Persiapan data ujian, pembentukan snapshot soal, dan daftar peserta dikerjakan sebelum jadwal.
5. Dashboard pengawas melakukan refresh terkontrol dan dapat menggunakan interval adaptif.
6. Autosave hanya mengirim perubahan jawaban, tidak mengirim seluruh lembar setiap kali.
7. Request autosave memiliki debounce, batching terbatas, retry backoff, jitter, dan idempotency key.
8. Jangan memakai queue untuk menyimpan jawaban yang harus segera dikonfirmasi; tulis secara transaksional ke database.
9. Pekerjaan non-kritis (PDF, laporan, notifikasi, statistik) boleh diproses antrean.
10. Admission control/gelombang masuk dapat diaktifkan berdasarkan hasil uji kapasitas.

### 10.3 Strategi untuk start bersamaan

- Siswa melakukan check-in dan verifikasi sebelum waktu mulai sesuai jendela yang ditetapkan sekolah.
- Sistem menyiapkan eligibility dan attempt metadata sedini mungkin, tanpa mengungkap kunci.
- Permintaan pembukaan paket soal, penyimpanan awal, dan submit diuji sebagai burst terpisah.
- Jika hasil test menunjukkan puncak tidak aman, sekolah menggunakan gelombang masuk atau VPS.
- Sistem tidak boleh mengklaim bahwa antrean otomatis menyelesaikan keterbatasan CPU/DB.

### 10.4 Jalur scale-up ke VPS

- Pertahankan Laravel API dan React build yang sama.
- Tambahkan Redis untuk cache, session, limiter, dan queue setelah pengujian.
- Jalankan worker permanen untuk queue non-kritis.
- Pisahkan database dan backup bila beban memerlukan.
- Tambahkan reverse proxy/load balancer hanya bila ada lebih dari satu app instance.
- Tambahkan monitoring CPU, RAM, request latency, PHP worker saturation, DB connections, slow query, queue age, disk, dan backup.

## 11. Desain Modul dan Struktur Kode yang Disarankan

### 11.1 Backend modular monolith

```text
backend/
  app/Modules/
    IdentityAccess/
    SchoolAdministration/
    Students/
    Teachers/
    Subjects/
    QuestionBank/
    QuestionImport/
    ExamManagement/
    ExamDelivery/
    Proctoring/
    Grading/
    Reporting/
    Audit/
    Notifications/
  app/Shared/
  routes/api.php
  database/migrations/
```

Setiap modul dapat memiliki `Models`, `Actions`, `Services`, `Policies`, `Requests`, `Resources`, `Events` dan `Tests`. Hindari membuat abstraksi berlebihan; struktur harus konsisten dan cukup sederhana untuk dipelihara.

### 11.2 Frontend React

```text
frontend/
  src/
    app/
    modules/
      auth/
      dashboard/
      school-data/
      question-bank/
      question-import/
      exam-builder/
      exam-runner/
      proctoring/
      grading/
      reports/
    components/
    hooks/
    services/api/
    lib/
    styles/
```

`exam-runner` harus dipisah jelas dari dashboard guru karena kebutuhan responsif, state, autosave, keyboard navigation, dan penanganan koneksi berbeda.

## 12. Rencana Pengujian dan Verifikasi

### 12.1 Pengujian fungsional

- Unit test aturan token, timer, nilai, randomisasi, akses, dan idempotency.
- Integration test database untuk start attempt, autosave, submit, correction, publication.
- Feature test untuk endpoint role-sensitive dan validasi.
- Import test dengan fixture `.docx` / `.xlsx` dari beragam format guru.
- Regression test untuk dokumen yang pernah diperbaiki.

### 12.2 Pengujian keamanan

- Authentication/session/CSRF.
- Authorization/IDOR dan akses lintas role.
- Rate limiting login dan endpoint ujian.
- Upload file berbahaya, spoof extension, ukuran berlebih, zip bomb, file rusak.
- Kebocoran kunci/nilai melalui API, cache, source map, browser storage.
- SQL injection, XSS, mass assignment, insecure direct object reference.
- Audit perubahan kritis.

### 12.3 Pengujian usability

Skenario guru dan siswa harus diuji dengan pengguna nyata. Ukur task completion, task time, error, bantuan yang diperlukan, SUS, dan komentar kualitatif. Jangan hanya meminta pengguna menilai tampilan.

### 12.4 Pengujian performa

Tahapan virtual users: 100, 250, 500, 750, 1.000, lalu 1.200–1.500 untuk stress test. Uji puncak login, akses soal, autosave, dashboard pengawas, dan submit secara terpisah serta skenario penuh.

Setiap tes mencatat:
- throughput dan request/sec;
- latency p50/p95/p99;
- error rate/HTTP status;
- CPU, RAM, I/O, Entry Processes;
- database connections, slow queries, locks;
- jumlah jawaban diterima, ditolak, retry, dan duplikat;
- usia antrean non-kritis.

### 12.5 Matriks skenario beban

| Skenario | VU | Perilaku |
|---|---:|---|
| Login burst | 100–1.000 | Login dan validasi peserta dalam jendela pendek |
| Exam open burst | 100–1.000 | Membuka instruksi dan paket soal |
| Answer autosave | 100–1.000 | Mengirim jawaban berkala dengan think time dan jitter |
| Reconnect burst | 100–500 | Simulasi sebagian siswa reconnect setelah gangguan |
| Submit burst | 100–1.000 | Menyelesaikan ujian dalam jendela sempit |
| Full exam journey | 100–1.000 | Alur ujian dari login sampai submit |
| Soak test | Profil target | Menjalankan pola beban stabil dalam durasi yang disepakati |

Uji beban ke hosting pihak ketiga hanya boleh dilakukan sesuai izin provider. Shared hosting yang tidak memenuhi target harus dinyatakan gagal terhadap profil tersebut; jangan mengubah angka atau mengecualikan error untuk menyatakan lulus.

## 13. Kriteria Penerimaan Sistem

1. Setiap requirement P0 memiliki test case dan bukti hasil.
2. Tidak ada bug kritis pada login, otorisasi, timer, autosave, submit, kunci, atau publikasi.
3. Tidak ada jawaban yang sudah diakui server hilang/terduplikasi dalam pengujian end-to-end.
4. Pemulihan attempt setelah reconnect berhasil.
5. Import preview memperlihatkan seluruh soal yang terdeteksi serta warning; tidak ada soal/kunci yang berubah diam-diam.
6. Guru dapat menyelesaikan tugas impor dan membuat ujian dalam usability test dengan target keberhasilan yang ditetapkan PRD.
7. Backup dapat dipulihkan pada lingkungan uji.
8. Uji kapasitas membuktikan jumlah peserta yang dapat dilayani pada paket hosting yang dipilih.
9. Semua role tidak dapat mengakses data di luar kewenangannya.
10. Kebijakan privasi dan retensi disetujui sekolah.

## 14. Prioritas Implementasi Teknis

### Sprint/gelombang 1 — Fondasi

- Setup Laravel 13, React, TypeScript, Vite, MariaDB.
- Auth dan RBAC.
- Master sekolah, siswa, guru, kelas, mapel.
- Audit dasar.

### Gelombang 2 — Bank soal

- Editor soal manual.
- Kategori, gambar, tipe soal inti.
- Import `.xlsx` template-first.
- Import `.docx` parser pola umum + preview.

### Gelombang 3 — Pembuatan dan pelaksanaan ujian

- Wizard ujian.
- Jadwal, sesi, peserta, token.
- UI siswa, timer server.
- Autosave, idempotency, reconnect, submit.

### Gelombang 4 — Pengawasan dan penilaian

- Dashboard pengawas.
- Catatan insiden dan bantuan.
- Koreksi objektif dan esai.
- Publikasi nilai dan laporan.

### Gelombang 5 — Hardening

- Load/security/usability test.
- Backup/restore.
- Optimasi query dan aset.
- Qualification shared hosting.
- Go-live rehearsal.

## 15. Traceability Ringkas: Tujuan PRD ke Kelompok SRS

| Tujuan produk | Kelompok requirement |
|---|---|
| Guru mudah mengimpor dan membuat ujian | QST, IMP, EXM, NFR-UX |
| Administrasi peserta sederhana | ADM, IAM |
| Ujian dapat dijalankan stabil | RUN, NFR-PERF, NFR-REL |
| Pengawasan tertib | PRO, REP |
| Nilai dan laporan akurat | GRA, REP, Audit |
| Data terlindungi | IAM, NFR-SEC, NFR-PRIV |
| Siap shared hosting dan migrasi VPS | 2.2–2.4, 10, NFR-MAINT |

## 16. Referensi

[R01] Laravel. *Deployment — Laravel 13.x.* https://laravel.com/php/docs/13.x/deployment  
[R02] Vite. *Building for Production.* https://vite.dev/guide/build  
[R03] Laravel. *Sanctum — SPA Authentication.* https://laravel.com/php/docs/13.x/sanctum  
[R04] CloudLinux. *LVE Limits.* https://docs.cloudlinux.com/cloudlinuxos/limits/  
[R05] W3C. *Web Content Accessibility Guidelines (WCAG) 2.2.* https://www.w3.org/TR/WCAG22/  
[R06] PHPWord. *Introduction and supported document formats.* https://phpword.readthedocs.io/en/stable/intro.html  
[R07] PhpSpreadsheet. *Documentation and supported file formats.* https://phpspreadsheet.readthedocs.io/en/master/  
[R08] OWASP. *File Upload Cheat Sheet.* https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html  
[R09] OWASP. *Application Security Verification Standard 5.0.* https://asvs.owasp.org/  
[R10] Republik Indonesia. (2022). *Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.* https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022  
[R11] ISO/IEC/IEEE. (2018). *29148 — Requirements Engineering.* https://standards.ieee.org/ieee/29148/6937/  
[R12] ISO. (2023). *ISO/IEC 25010:2023 — Product quality model.* https://www.iso.org/standard/78176.html  
[R13] ISO. (2019, reviewed 2025). *ISO 9241-210:2019 — Human-centred design.* https://www.iso.org/standard/9241-210  
[R14] Laravel. *Queues — Laravel 13.x.* https://laravel.com/php/docs/13.x/queues  
[R15] Laravel. *Rate Limiting — Laravel 13.x.* https://laravel.com/php/docs/13.x/rate-limiting  
[R16] Laravel. *Task Scheduling — Laravel 13.x.* https://laravel.com/php/docs/13.x/scheduling  
[R17] Moodle Docs. *Import questions.* https://docs.moodle.org/500/en/Import_questions  
[R18] Moodle Docs. *Quiz settings.* https://docs.moodle.org/503/en/mod/quiz/mod  
[R19] Moodle Docs. *Quiz reports.* https://docs.moodle.org/503/en/Quiz_reports  
[R20] Yanti, R. N., & Indriyanti, A. D. (2023). *Usability Evaluation of CBT Systems Using SERVQUAL, Gap Analysis, and IPA Models (Case Study: SMA Dr. Soetomo Surabaya).* https://doi.org/10.26740/jeisbi.v4i4.55855  
[R21] Anang, Y., Utama, R. J. Y., Takahashi, M., & Watanabe, Y. (2022). *An Improvement of Computer Based Test System Based on TCExam for Usage with A Large Number of Concurrent Users.* https://doi.org/10.24003/emitter.v10i1.667  
[R22] *Perancangan UI/UX Aplikasi Computer Based Test (CBT) Berbasis Website Menggunakan Metode Goal-Directed Design.* Repository Universitas Negeri Jakarta. https://repository.unj.ac.id/56713/  
[R23] *Evaluating Learning Management System Usability for In-Service STEM Teacher Training.* Jurnal Penelitian Kebijakan Pendidikan, Kemendikdasmen. https://jpkp.kemendikdasmen.go.id/index.php/litjak/article/view/1390  
[R24] Moodle Docs. *Word table format plugin.* https://docs.moodle.org/501/en/Word_table_format

---

**Catatan:** SRS ini merupakan baseline kebutuhan yang bisa diturunkan menjadi backlog, desain basis data, kontrak API, prototype UI, dan test case. Angka kinerja, retensi, ukuran upload, dan kebijakan ujian harus ditetapkan ulang setelah survei sekolah dan pengujian hosting aktual.
