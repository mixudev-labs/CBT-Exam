# AI AGENT GUIDE — CBT Sekolah

Dokumen ini memberi aturan kerja kepada AI coding agent yang mengembangkan CBT Sekolah. Baca dokumen ini bersama PRD, SRS, arsitektur, UX guidelines, dan roadmap.

## 1. Urutan membaca

1. `../README.md`
2. `PRD_CBT_SMA.md`
3. `SRS_CBT_SMA.md`
4. `SYSTEM_ARCHITECTURE.md`
5. `UI_UX_GUIDELINES.md`
6. `IMPLEMENTATION_ROADMAP.md`
7. `REFERENCES.md`

Jangan mulai menulis kode sebelum memahami scope, aktor, aturan bisnis, serta batas shared hosting.

## 1A. Template dashboard yang disediakan pemilik proyek

Folder `coreui-react-v1.0.1` adalah sumber UI dashboard yang wajib ditemukan, diaudit, dan diintegrasikan. Jangan membuat dashboard administrasi pengganti dari nol.

- Audit README, package manifest/lockfile, source, routes, layout, components, assets, styles, icons, fonts, dan license.
- Salin/adaptasi semua file dan dependency yang benar-benar dibutuhkan ke project CBT; jangan bergantung pada symlink atau path eksternal.
- Jangan menyalin `node_modules`, `.git`, cache, secret, atau build artifact lama.
- Jangan menyalin halaman demo/mock yang tidak digunakan; petakan komponen/layout yang diperlukan untuk dashboard Admin, Operator, Guru, Pengawas, dan Kepala Sekolah.
- Gunakan CoreUI sebagai shell dashboard; halaman pengerjaan siswa tetap memiliki layout fokus sendiri.
- Periksa free/PRO licensing dan pertahankan LICENSE/NOTICE/attribution.
- Rekonsiliasi dependency dengan Vite/TypeScript tanpa menimpa konfigurasi project secara membabi buta.
- Catat hasil pada `docs/architecture/COREUI_TEMPLATE_INVENTORY.md` dan `docs/architecture/COREUI_INTEGRATION.md`.
- Jika folder tidak ditemukan, tandai integrasi dashboard sebagai BLOCKED; jangan menggantinya secara diam-diam dengan UI lain. Pekerjaan backend yang independen boleh dilanjutkan.

## 2. Prinsip implementasi

- Bangun aplikasi sebagai **Laravel 13 modular monolith + React + TypeScript + Vite**.
- Gunakan MariaDB/MySQL.
- Target PHP minimal 8.3 sesuai kompatibilitas Laravel 13.
- React merupakan SPA/client-side UI; jangan menambahkan Next.js SSR atau Node.js runtime production tanpa keputusan eksplisit.
- Build frontend di development/CI; deploy hasil statis Vite.
- Jangan memecah aplikasi menjadi microservices untuk MVP.
- Desain harus kompatibel dengan shared hosting: jangan mengasumsikan Redis, Supervisor, Docker, WebSocket, root access, atau worker permanen tersedia.
- Buat adapter/cache/queue yang dapat diganti ketika migrasi ke VPS.
- Gunakan Bahasa Indonesia pada UI dan pesan error.
- Buat modul dan file berukuran wajar; hindari satu file raksasa.
- Pisahkan komponen React ketika halaman memiliki beberapa area tugas mandiri: header, sidebar, toolbar, tabel, card item, modal, dan form. Gunakan folder `components/` di dekat halaman/modul sebagai batas pertama sebelum membuat abstraksi global.
- Komponen reusable global hanya untuk pola yang benar-benar berulang, seperti `FlashAlert`, `FlashToast`, `ConfirmDialog`, layout, status badge, dan navigasi.
- Satu komponen sebaiknya memiliki satu tanggung jawab visual dan interaksi. State halaman tetap di parent; state input atau presentasi lokal boleh berada di child bila tidak dipakai lintas area.
- Jangan memecah kode hanya berdasarkan jumlah baris. Pecah ketika ada batas domain, pola berulang, atau bagian yang dapat diuji/digunakan ulang secara mandiri.
- Backend controller hanya mengoordinasikan request, otorisasi, validasi, operasi domain, dan response. Pindahkan operasi bisnis yang panjang atau dapat dipakai ulang ke Action/Service di modul terkait.
- Setelah modularisasi, jalankan `npm run types:check`, `php artisan test --compact`, `vendor/bin/pint --format agent`, dan `npm run build`.
- Komentar kode ditulis dalam Bahasa Indonesia bila membantu menjelaskan aturan bisnis yang tidak jelas.

## 3. Aturan yang tidak boleh dilanggar

### Jawaban ujian

- Jawaban yang penting harus ditulis ke database secara transaksional dan mendapat acknowledgement setelah commit.
- Jangan menaruh jawaban hanya di queue.
- IndexedDB hanya buffer lokal untuk operasi yang belum dikonfirmasi.
- Gunakan idempotency key dan versi jawaban.
- Operasi duplikat harus aman; operasi versi lama tidak boleh menimpa versi lebih baru.
- Tampilkan status `Tersimpan` hanya setelah server mengonfirmasi.
- Retry harus memiliki backoff dan jitter agar tidak membuat retry storm.

### Timer dan attempt

- Waktu mulai dan deadline ditentukan server.
- Jam perangkat tidak boleh menjadi sumber kebenaran.
- Disconnect tidak otomatis membatalkan attempt.
- Submit harus idempoten.
- Semua perubahan waktu tambahan, invalidasi, dan reset attempt harus diaudit serta dibatasi role.

### Soal dan kunci

- Jangan kirim kunci jawaban ke browser siswa sebelum kebijakan review mengizinkan.
- Snapshot soal untuk ujian harus stabil meskipun bank soal diedit kemudian.
- Hasil impor Word/Excel harus masuk preview/draft terlebih dahulu.
- Jangan menebak kunci jawaban atau menghapus konten yang tidak terbaca diam-diam.
- Gambar dan rumus harus memiliki status ekstraksi yang dapat diperiksa.

### Akses dan keamanan

- Setiap endpoint memeriksa autentikasi, otorisasi, ownership, status ujian, dan window waktu.
- Jangan mengandalkan hidden button atau validasi frontend sebagai proteksi.
- Cegah IDOR pada peserta, attempt, jawaban, file, nilai, dan laporan.
- Jangan menyimpan token/session sensitif secara tidak aman di localStorage.
- File upload diperlakukan sebagai input tidak tepercaya.
- Jangan menampilkan data pribadi lebih banyak dari kebutuhan role.
- Audit aksi yang mengubah jadwal, peserta, soal aktif, nilai, publikasi, dan attempt.

## 4. Aturan UX

- Ikuti `UI_UX_GUIDELINES.md`.
- Hindari istilah teknis dalam label dan pesan guru.
- Setiap halaman memiliki satu tugas utama.
- Sediakan draft, preview, ringkasan, dan konfirmasi untuk aksi penting.
- Setiap halaman memiliki loading, empty, error, success, dan forbidden states.
- Jangan menambahkan grafik yang tidak membantu keputusan.
- Jangan membuat tombol atau menu dummy yang terlihat berfungsi tetapi belum memiliki aksi.
- Untuk fitur yang belum dibuat, sembunyikan atau beri status belum tersedia secara jujur.
- Pastikan pengalaman siswa fokus dan responsif.

## 5. Cara bekerja per fitur

Untuk setiap fitur:

1. Identifikasi requirement PRD/SRS yang terkait.
2. Tulis acceptance criteria sebelum implementasi.
3. Periksa model data dan otorisasi.
4. Implementasikan migration, model, service/action, policy, request validation, API resource, dan test sesuai kebutuhan.
5. Implementasikan UI beserta seluruh state.
6. Tambahkan test fungsional dan test keamanan relevan.
7. Perbarui dokumentasi/roadmap bila ada perubahan.
8. Uji fitur end-to-end melalui role yang sesuai.

Jangan mengerjakan beberapa modul besar sekaligus tanpa menyelesaikan alur vertikal yang dapat diuji.

## 6. Struktur kode yang disarankan

Backend contoh:

```text
backend/app/Modules/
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
```

Frontend contoh:

```text
frontend/src/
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

Struktur ini adalah rekomendasi modular. Sesuaikan dengan skeleton Laravel yang dipilih, tetapi pertahankan pemisahan tanggung jawab.

## 7. Aturan pengujian

Minimal:

- Unit test untuk timer, token, permission, randomisasi, grading, idempotency.
- Feature/API test untuk role dan akses lintas pengguna.
- Integration test untuk start attempt, autosave, reconnect, submit, koreksi, publikasi.
- Import test menggunakan dokumen Word/Excel nyata yang telah dianonimkan.
- Security test untuk IDOR, upload, CSRF, XSS, rate limit, dan kebocoran kunci.
- Browser test untuk alur guru dan siswa.
- JMeter untuk beban bertahap dan skenario burst.

Jangan mengklaim target 1.000 siswa terpenuhi tanpa bukti hasil load test pada hosting aktual.

## 8. Aturan perubahan requirement

Jika implementasi memerlukan perubahan requirement:

1. Jelaskan alasan dan dampaknya.
2. Tandai requirement terkait.
3. Perbarui SRS/PRD bila perlu.
4. Perbarui acceptance criteria dan test.
5. Jangan mengubah kebijakan ujian atau data tanpa persetujuan product owner/sekolah.

## 9. Hal yang tidak boleh diasumsikan

- Belum diputuskan apakah siswa memakai laboratorium, perangkat pribadi, atau keduanya.
- Belum diputuskan apakah semua siswa wajib mulai dan selesai pada detik yang sama.
- Belum ada provider shared hosting yang dipilih dan diuji.
- Belum ada angka kapasitas yang terbukti.
- Belum ada kebijakan final retensi dan privasi sekolah.
- Belum semua variasi dokumen Word guru diketahui.

Bila keputusan tersebut dibutuhkan, buat konfigurasi dan dokumentasikan opsi; jangan mengarang keputusan sekolah.
