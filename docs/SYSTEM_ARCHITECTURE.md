# SYSTEM ARCHITECTURE — CBT Sekolah

**Versi:** 1.0  
**Status:** Baseline arsitektur konseptual  
**Terkait:** [PRD](PRD_CBT_SMA.md) · [SRS](SRS_CBT_SMA.md)

## 1. Tujuan arsitektur

Arsitektur harus memenuhi empat sasaran:

1. Dapat dipasang pada shared hosting yang memenuhi syarat.
2. Tidak memerlukan Node.js sebagai proses runtime produksi jika React dijalankan sebagai SPA statis.
3. Menjaga jawaban ujian tetap aman ketika terjadi lonjakan request atau koneksi siswa terputus.
4. Dapat dipindahkan ke VPS tanpa menulis ulang logika bisnis.

Arsitektur MVP menggunakan **modular monolith**. Hindari microservices, Kubernetes, WebSocket, atau layanan tambahan yang tidak dibutuhkan pada tahap awal.

## 1A. Sumber dashboard dan integrasi UI

Folder `coreui-react-v1.0.1` yang disediakan pemilik proyek adalah sumber utama shell dashboard administrasi dan komponen UI yang relevan. Agent wajib mengaudit dan menyalin/adaptasi komponen, layout, style, icons, fonts, serta assets yang diperlukan ke dalam project CBT. Project production tidak boleh memiliki dependency runtime ke folder template eksternal.

Gunakan CoreUI untuk shell dashboard administrator, operator, guru, pengawas, dan kepala sekolah dengan konfigurasi menu berbasis role. Halaman `exam-runner` siswa menggunakan layout fokus terpisah. Jangan menyalin demo filler atau dependency yang tidak terpakai, dan jangan menggunakan komponen PRO tanpa lisensi. Catat inventaris, lisensi, dependency, file yang disalin, dan pemetaan layar pada `docs/architecture/COREUI_TEMPLATE_INVENTORY.md` serta `docs/architecture/COREUI_INTEGRATION.md`.

## 2. Stack baseline

| Lapisan | Teknologi | Tanggung jawab |
|---|---|---|
| UI browser | React + TypeScript | Antarmuka admin, guru, pengawas, dan siswa |
| Build | Vite | Menghasilkan bundel JS/CSS/asset statis |
| Backend | Laravel 13 / PHP >= 8.3 | API, otorisasi, aturan bisnis, validasi, transaksi |
| Database | MariaDB/MySQL | Penyimpanan data permanen |
| Web server shared | Apache/LiteSpeed | Menyajikan aset dan menjalankan PHP melalui konfigurasi provider |
| Auth SPA | Laravel Sanctum, session cookie, CSRF | Autentikasi same-origin untuk aplikasi first-party |
| Cache MVP | File/database cache atau Redis bila tersedia | Cache yang tidak mengorbankan kebenaran data |
| Queue MVP | Database queue/cron, jika provider mendukung | Pekerjaan non-kritis saja |
| CDN/proxy | Cloudflare opsional | Aset statis dan proteksi edge yang dikonfigurasi dengan benar |
| Load test | Apache JMeter | Pengujian kapasitas dan pola request |

Versi PHP, MariaDB, ekstensi, serta dukungan library harus diverifikasi terhadap dokumentasi resmi dan paket hosting saat implementasi.

## 3. Bentuk deployment shared hosting

```mermaid
flowchart TD
    U[Browser siswa / guru / pengawas / admin] --> CF[Cloudflare opsional]
    CF --> WEB[Apache atau LiteSpeed]
    WEB -->|File statis| SPA[React build: HTML, JS, CSS]
    WEB -->|Request API / PHP| LAR[Laravel 13]
    LAR --> DB[(MariaDB / MySQL)]
    LAR --> FS[Private file storage]
    LAR --> CACHE[Cache / rate limiter adapter]
    CRON[Cron cPanel bila tersedia] --> SCHED[Laravel Scheduler]
    SCHED --> TASK[Non-critical jobs]
```

Ketentuan:

- Frontend React dijalankan di browser siswa, bukan di server Node.js.
- Build dilakukan di laptop atau CI menggunakan Node.js dan `npm run build`.
- Hasil build Vite diunggah sebagai aset statis, biasanya ke `public/build` pada integrasi Laravel + Vite.
- Node.js tidak perlu berjalan terus-menerus di shared hosting untuk SPA statis.
- Document root domain harus menunjuk ke direktori `public` Laravel.
- `.env`, `vendor`, source backend, backup, dan file upload privat tidak boleh dapat diakses langsung dari web.
- Endpoint API, session, token, jawaban, dan hasil privat tidak boleh di-cache secara publik oleh CDN.

## 4. Batasan shared hosting

Jangan mengasumsikan shared hosting menyediakan:

- Redis atau koneksi Redis eksternal.
- Supervisor/daemon worker permanen.
- Root access, Docker, konfigurasi PHP-FPM khusus, atau Nginx yang dapat diubah.
- Node.js runtime permanen.
- WebSocket/server-sent events.
- CPU, RAM, Entry Processes, I/O, IOPS, dan koneksi database dalam jumlah tertentu.

Sebelum membeli paket, minta spesifikasi tertulis dan uji: batas CPU, RAM, Entry Processes, I/O, IOPS, database connections, ukuran database, batas upload, batas proses PHP, cron, SSH, backup, dan kebijakan fair use.

**Jangan mengasumsikan bahwa Redis tersedia.** Cache/session/rate limiter harus menggunakan driver yang didukung dan diuji untuk konkurensi. Bila adapter file/database tidak aman atau terlalu lambat pada paket tertentu, paket hosting tersebut tidak cocok untuk target beban.

## 5. Alur request aplikasi

### 5.1 Request halaman

1. Browser meminta halaman aplikasi.
2. Web server menyajikan HTML dan aset build Vite.
3. React melakukan render di browser.
4. React meminta data melalui endpoint Laravel same-origin.
5. Laravel memeriksa session, role, kebijakan akses, dan data yang diminta.

Navigasi antarlayar dalam SPA tidak perlu memuat ulang seluruh halaman, tetapi operasi yang membutuhkan data tetap menghasilkan API request.

### 5.2 Alur autosave jawaban

```mermaid
sequenceDiagram
    participant B as Browser React
    participant I as IndexedDB
    participant A as Laravel API
    participant D as MariaDB
    B->>B: Siswa mengubah jawaban
    B->>I: Simpan operasi lokal berstatus pending
    B->>A: Kirim operasi + idempotency key + answer version
    A->>A: Validasi attempt, waktu, akses, dan versi
    A->>D: Upsert jawaban dalam transaksi
    D-->>A: Commit berhasil
    A-->>B: Konfirmasi versi tersimpan
    B->>I: Tandai operasi sebagai acknowledged
    B->>B: Tampilkan status Tersimpan
```

Aturan wajib:

- IndexedDB adalah buffer pemulihan browser, bukan sumber nilai resmi.
- Operasi yang belum diakui server tetap berstatus pending.
- UI hanya menampilkan **Tersimpan** setelah server mengonfirmasi transaksi database berhasil.
- Retry menggunakan exponential backoff dengan jitter dan idempotency key.
- Operasi duplikat tidak boleh membuat jawaban ganda.
- Jawaban versi lama tidak boleh menimpa versi yang lebih baru.
- Jangan menaruh jawaban penting hanya di background queue.
- Hindari mengirim seluruh jawaban ketika satu pilihan berubah; kirim perubahan yang diperlukan.

### 5.3 Submit ujian

1. Browser meminta submit dengan idempotency key.
2. Backend memvalidasi pemilik attempt, status, dan deadline.
3. Backend menyelesaikan/menandai jawaban final dalam transaksi.
4. Backend mengubah status attempt menjadi `SUBMITTED` secara idempoten.
5. Setelah commit, backend mengembalikan bukti/status submit.
6. Penghitungan agregat, laporan, notifikasi, dan ekspor dapat dilakukan setelahnya.

Submit harus ringan. Jangan membuat PDF atau menghitung laporan kelas besar di dalam request submit.

## 6. Strategi trafik

### 6.1 Pengurangan request

- Build asset dengan nama file fingerprint agar dapat di-cache secara aman.
- Muat data ujian sesuai kebutuhan, bukan semua data administrasi.
- Siapkan snapshot paket soal dan urutan soal sebelum ujian dimulai.
- Hindari query acak berat seperti `ORDER BY RAND()` pada setiap request peserta.
- Gunakan pagination untuk daftar administrasi dan dashboard.
- Autosave hanya mengirim perubahan, dengan debounce/batching terbatas.
- Dashboard pengawas memakai refresh terkontrol/adaptif; jangan polling setiap detik untuk semua peserta.
- Waktu ujian dihitung dari deadline server; timer browser hanya menampilkan countdown.

### 6.2 Rate limiting

- Login dibatasi berdasarkan akun/identitas, dengan perlindungan tambahan berdasarkan IP.
- Jangan hanya membatasi berdasarkan IP karena komputer laboratorium dapat berbagi satu IP publik.
- Endpoint jawaban dan submit perlu batas yang mempertimbangkan attempt dan pola penggunaan normal.
- Jangan membuat limit terlalu ketat sehingga retry normal saat jaringan buruk mengunci siswa.
- Rate limiter harus memakai storage yang sesuai dan diuji atomicity-nya.

### 6.3 Admission control dan gelombang

Shared hosting tidak otomatis bisa menampung login, membuka soal, dan submit 1.000 peserta pada detik yang sama.

Pilihan operasional:

- Peserta check-in dan validasi sebelum waktu ujian.
- Data peserta dan paket ujian disiapkan sebelum jadwal.
- Bila load test menunjukkan lonjakan tidak aman, peserta masuk dalam gelombang.
- Setiap peserta memperoleh `started_at` dan `deadline_at` yang dikelola server.
- Sekolah harus menyetujui apakah waktu mulai/selesai dapat berbeda per gelombang.
- Jika semua siswa wajib mulai dan selesai pada waktu identik, hosting harus lulus burst test untuk kondisi tersebut; jika tidak, naikkan infrastruktur.

Jangan menyebut ruang tunggu sebagai solusi kapasitas tanpa menentukan kebijakan waktu dan pengujian kapasitas.

## 7. Penyimpanan data dan file

- Data transaksi utama disimpan di MariaDB dengan foreign key dan indeks yang dirancang berdasarkan query.
- Jawaban memiliki constraint unik per `attempt_id + question_id`.
- Operasi autosave memiliki idempotency key unik per attempt.
- File soal dan lampiran disimpan privat; akses dilakukan melalui endpoint terotorisasi bila perlu.
- File impor dibatasi ukuran, tipe MIME/signature, jumlah item, dan waktu proses.
- File yang diunggah tidak boleh dipercaya hanya berdasarkan ekstensi.
- Hapus file sementara setelah proses impor selesai sesuai kebijakan retensi.
- Backup database dan file penting dijadwalkan dan diuji restore-nya.

## 8. Proses impor dokumen

MVP:

- `.docx` menggunakan PHPWord atau parser yang telah diuji terhadap fixture nyata.
- `.xlsx` menggunakan PhpSpreadsheet.
- Semua hasil impor masuk ke area preview/draft.
- Sistem menampilkan warning untuk nomor soal, opsi, kunci, gambar, tabel, rumus, atau bagian yang tidak dikenali.
- Guru harus mengonfirmasi sebelum soal masuk ke bank soal aktif.
- Jangan mengubah atau menebak kunci jawaban tanpa konfirmasi.
- Minta file `.doc` disimpan ulang sebagai `.docx` pada MVP.
- Impor tidak boleh dilakukan saat puncak pelaksanaan ujian bila proses parsing berpotensi menghabiskan resource.

## 9. Keamanan dasar

- Gunakan HTTPS.
- Gunakan password hashing bawaan framework untuk akun guru/admin.
- Untuk siswa NIS + token, terapkan pembatasan percobaan, masa berlaku, verifikasi daftar peserta, dan aturan satu attempt aktif.
- Gunakan Sanctum/session cookie dan CSRF untuk SPA same-origin.
- Jangan menyimpan secret/token autentikasi permanen pada `localStorage`.
- Terapkan authorization/policy di server untuk setiap data ujian, jawaban, nilai, dan file.
- Jangan kirim kunci jawaban ke browser siswa sebelum kebijakan mengizinkan.
- Catat perubahan sensitif dan aksi nilai dalam audit log.
- Jangan menganggap deteksi perpindahan tab sebagai bukti kecurangan.
- Minimalkan data pribadi dan tetapkan retensi sesuai kebijakan sekolah serta regulasi.

## 10. Migrasi ke VPS

Ketika shared hosting tidak lulus kapasitas atau membutuhkan fitur yang tidak tersedia:

1. Pertahankan domain, API contract, Laravel, React, dan skema data sejauh mungkin.
2. Pindahkan aplikasi Laravel ke VPS.
3. Gunakan Nginx + PHP-FPM.
4. Tambahkan Redis untuk cache/session/rate limiting/queue setelah dirancang dan diuji.
5. Jalankan worker queue permanen hanya untuk pekerjaan non-kritis.
6. Pertimbangkan pemisahan database dan application server berdasarkan hasil profiling.
7. Tambahkan monitoring CPU, RAM, request latency, PHP worker saturation, DB connections, slow query, disk, queue age, dan backup.
8. Lakukan backup, migrasi, verifikasi checksum/record count, dan uji rollback sebelum cutover.

## 11. Kriteria arsitektur siap produksi

- Document root aman dan tidak mengekspos file internal.
- Endpoint privat tidak di-cache CDN.
- Test autosave menguji retry, duplikasi, operasi out-of-order, dan reconnect.
- Test submit menguji request duplikat serta submit bersamaan.
- Backup berhasil dipulihkan pada lingkungan uji.
- Uji beban menggunakan paket hosting aktual dan izin provider.
- Kapasitas yang dinyatakan lulus sesuai profil beban yang benar-benar diuji.
- Ada SOP ketika resource limit tercapai atau koneksi siswa terganggu.
