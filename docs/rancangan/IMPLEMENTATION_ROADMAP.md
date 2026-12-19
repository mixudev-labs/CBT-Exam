# IMPLEMENTATION ROADMAP — CBT Sekolah

**Versi:** 1.0  
**Status:** Urutan implementasi baseline; estimasi waktu belum ditetapkan.  
**Terkait:** [PRD](PRD_CBT_SMA.md) · [SRS](SRS_CBT_SMA.md) · [System Architecture](SYSTEM_ARCHITECTURE.md)

## 1. Aturan pelaksanaan

- Bangun fitur berdasarkan ketergantungan, bukan berdasarkan tampilan yang paling menarik.
- Selesaikan alur end-to-end kecil sebelum memperluas fitur.
- Setiap fitur harus memiliki acceptance criteria dan automated test yang relevan.
- Jangan mulai ujian produksi sebelum pengujian keamanan, usability, backup/restore, dan load test selesai.
- Fitur P0 yang melibatkan jawaban, timer, identitas, nilai, dan akses harus diprioritaskan.
- Jangan melakukan load test ke hosting pihak ketiga tanpa izin provider.

## 2. Fase 0 — Validasi kebutuhan dan desain

### Pekerjaan

- [ ] Konfirmasi model ujian: laboratorium, BYOD, dari rumah, atau kombinasi.
- [ ] Konfirmasi apakah semua siswa wajib mulai/selesai bersamaan.
- [ ] Konfirmasi perangkat dan browser yang digunakan siswa.
- [ ] Konfirmasi struktur data siswa, kelas, mapel, dan tahun ajaran.
- [ ] Kumpulkan contoh dokumen soal Word dari beberapa guru/mapel.
- [ ] Kumpulkan contoh file Excel data siswa dan soal.
- [ ] Tentukan kebijakan token, susulan, remedial, retake, dan publikasi nilai.
- [ ] Tentukan kebijakan privasi, retensi, backup, dan kewenangan akses.
- [ ] Buat user flow dan wireframe untuk guru, siswa, pengawas, dan operator.
- [ ] Uji prototipe awal dengan guru non-IT.

### Exit criteria

- Alur operasional sekolah disetujui.
- Contoh file nyata telah tersedia sebagai fixture pengujian impor.
- Navigasi dan istilah dasar telah diuji dengan calon pengguna.
- Batas shared hosting telah diminta secara tertulis.

## 3. Fase 1 — Fondasi aplikasi dan administrasi

### Backend

- [ ] Setup Laravel 13 dan konfigurasi environment.
- [ ] Setup MariaDB dan migration.
- [ ] Implementasi autentikasi serta role/permission.
- [ ] Implementasi school profile, academic year, class, student, teacher, subject.
- [ ] Implementasi import siswa dari Excel dengan preview dan laporan kesalahan.
- [ ] Implementasi audit log untuk aksi administratif penting.
- [ ] Implementasi policy/authorization untuk akses lintas role.

### Frontend

- [ ] Setup React + TypeScript + Vite.
- [ ] Setup routing, layout, design tokens, form, table, modal, toast.
- [ ] Implementasi dashboard sesuai role.
- [ ] Implementasi empty/loading/error states.
- [ ] Implementasi onboarding dan pusat bantuan awal.

### Exit criteria

- Setiap role melihat menu sesuai hak akses.
- Operator dapat mengelola data master dan impor siswa.
- Tes otorisasi lintas role lulus.

## 4. Fase 2 — Bank soal dan impor

- [ ] Implementasi question bank dan kategori.
- [ ] Implementasi editor soal manual.
- [ ] Implementasi tipe pilihan ganda tunggal.
- [ ] Implementasi benar/salah.
- [ ] Implementasi isian singkat dan numerik.
- [ ] Implementasi esai.
- [ ] Implementasi gambar/media privat.
- [ ] Implementasi PHPWord untuk `.docx`.
- [ ] Implementasi PhpSpreadsheet untuk `.xlsx`.
- [ ] Buat fixture dokumen dari guru dengan format berbeda.
- [ ] Implementasi parser konservatif dan mapping kolom.
- [ ] Implementasi import preview dengan valid/warning/error.
- [ ] Implementasi koreksi hasil parser dan simpan sebagai draft.
- [ ] Pastikan kunci jawaban tidak ditebak atau diubah diam-diam.

### Exit criteria

- Guru dapat membuat soal manual.
- Guru dapat mengimpor file contoh dan memperbaiki hasilnya.
- Tidak ada soal masuk bank aktif tanpa konfirmasi.
- File invalid/berbahaya ditolak dengan pesan yang jelas.

## 5. Fase 3 — Pembuatan dan konfigurasi ujian

- [ ] Implementasi wizard ujian.
- [ ] Implementasi pemilihan soal dan snapshot ujian.
- [ ] Implementasi aturan nilai dan bobot.
- [ ] Implementasi randomisasi yang tersimpan per attempt.
- [ ] Implementasi assignment peserta/kelas.
- [ ] Implementasi jadwal dan sesi/gelombang.
- [ ] Implementasi token atau PIN akses.
- [ ] Implementasi pemeriksaan kelengkapan sebelum publikasi.
- [ ] Implementasi preview sebagai siswa.
- [ ] Implementasi status ujian dan audit transisi status.

### Exit criteria

- Guru/operator dapat membuat draft, memeriksa, dan menerbitkan ujian.
- Peserta dan sesi sesuai assignment.
- Konflik jadwal dapat diketahui atau ditandai.
- Soal ujian tidak berubah ketika bank soal diedit setelah snapshot dibuat.

## 6. Fase 4 — Pelaksanaan ujian siswa

- [ ] Implementasi login siswa NIS + token sesuai kebijakan sekolah.
- [ ] Implementasi pemeriksaan eligibility peserta.
- [ ] Implementasi attempt dan status attempt.
- [ ] Implementasi timer berdasarkan deadline server.
- [ ] Implementasi antarmuka pengerjaan React.
- [ ] Implementasi navigasi dan status soal.
- [ ] Implementasi IndexedDB untuk operasi jawaban pending.
- [ ] Implementasi autosave dengan operasi idempoten dan answer version.
- [ ] Implementasi retry/backoff/jitter.
- [ ] Implementasi reconnect dan resume.
- [ ] Implementasi submit idempoten dan auto-submit saat deadline.
- [ ] Implementasi ringkasan sebelum submit.
- [ ] Implementasi pemulihan saat browser refresh/close sesuai kebijakan.

### Exit criteria

- Jawaban yang dikonfirmasi server tidak hilang/terduplikasi pada test.
- Retry dan operasi out-of-order tidak menimpa jawaban baru.
- Perubahan jam perangkat tidak mengubah deadline server.
- Peserta dapat melanjutkan attempt setelah koneksi pulih selama masih diizinkan.

## 7. Fase 5 — Pengawasan, koreksi, dan laporan

- [ ] Implementasi assignment pengawas.
- [ ] Implementasi dashboard status peserta.
- [ ] Implementasi catatan kejadian dan bantuan siswa.
- [ ] Implementasi koreksi otomatis untuk soal objektif.
- [ ] Implementasi koreksi esai manual.
- [ ] Implementasi rubrik bila masuk prioritas rilis.
- [ ] Implementasi perubahan nilai dengan alasan dan audit.
- [ ] Implementasi publikasi hasil.
- [ ] Implementasi rekap per kelas dan mapel.
- [ ] Implementasi ekspor Excel/PDF.
- [ ] Implementasi analisis soal setelah data memadai.

### Exit criteria

- Pengawas hanya melihat sesi yang ditugaskan.
- Guru dapat mengoreksi dan menyimpan nilai.
- Hasil tidak terlihat siswa sebelum publikasi.
- Semua perubahan nilai dan publikasi tercatat.

## 8. Fase 6 — Hardening dan kualifikasi shared hosting

- [ ] Security testing authentication, authorization, IDOR, CSRF, XSS, upload, rate limit.
- [ ] Unit dan integration test aturan timer, jawaban, submit, grading.
- [ ] Import regression test.
- [ ] Usability test bersama guru dan siswa.
- [ ] Uji skenario login burst, exam open burst, autosave, reconnect, submit burst.
- [ ] Uji full journey pada 100, 250, 500, 750, 1.000 virtual users bila paket dan izin mendukung.
- [ ] Stress test di atas target hanya di lingkungan yang disetujui.
- [ ] Catat p50/p95/p99, error rate, CPU, RAM, EP, DB connections, slow query.
- [ ] Uji backup dan restore.
- [ ] Susun SOP gangguan jaringan/server dan simulasi ujian.
- [ ] Pastikan seluruh guru/pengawas mendapat pelatihan dasar.

### Exit criteria

- Tidak ada bug kritis pada login, otorisasi, timer, autosave, submit, kunci, dan publikasi.
- Backup berhasil dipulihkan.
- Profil kapasitas yang lulus terdokumentasi.
- Jika 1.000 peserta tidak lulus, jumlah peserta per gelombang/infrastruktur ditetapkan ulang.
- Go-live disetujui sekolah.

## 9. Fase lanjutan

- Dukungan `.xls` dan CSV bila dibutuhkan.
- Bank soal bersama dan template ujian.
- Analisis butir soal yang lebih lengkap.
- Berita acara otomatis.
- Notifikasi email/WhatsApp melalui layanan resmi jika disetujui.
- Mode LAN/offline dengan server lokal dan protokol sinkronisasi.
- Migrasi dan scaling VPS.
- Integrasi Safe Exam Browser jika menjadi kebijakan sekolah.
- Bantuan AI opsional untuk menyarankan pemetaan format dokumen; hasil wajib dikonfirmasi guru.

## 10. Definition of Done umum

Pekerjaan dinyatakan selesai jika:

1. Alur berhasil dijalankan oleh role yang tepat.
2. Validasi dilakukan di frontend dan backend; backend tetap menjadi sumber otoritas.
3. Loading, empty, error, success, dan permission state tersedia.
4. Pesan antarmuka memakai Bahasa Indonesia yang jelas.
5. Ada automated test sesuai risiko fitur.
6. Tidak ada data sensitif yang terekspos.
7. Audit log tersedia untuk aksi kritis.
8. Dokumentasi dan requirement terkait diperbarui.
9. Fitur diuji pada perangkat/browser target.
