# CBT Sekolah — Dokumentasi Proyek (Markdown Only)

**Produk:** CBT Sekolah — Sistem Ujian dan Evaluasi Pembelajaran SMA  
**Versi dokumen:** 1.0  
**Tanggal baseline:** 19 Desember 2026  
**Status:** Draft baseline untuk validasi sekolah, desain, dan implementasi bertahap.

Dokumentasi ini sengaja disediakan dalam format Markdown (`.md`) agar mudah dibaca, dicari, dibandingkan versinya, dimasukkan ke Git, dan dijadikan konteks oleh AI coding agent.

## Isi dokumentasi

| File | Tujuan | Pembaca utama |
|---|---|---|
| `docs/PRD_CBT_SMA.md` | Menjelaskan visi produk, masalah, pengguna, fitur, alur kerja, prioritas, UX, dan indikator keberhasilan. | Product owner, sekolah, analis, designer, AI agent |
| `docs/SRS_CBT_SMA.md` | Menjelaskan kebutuhan fungsional/non-fungsional, aturan bisnis, model data konseptual, API, arsitektur, keamanan, dan pengujian. | Analis, developer, tester, AI agent |
| `docs/SYSTEM_ARCHITECTURE.md` | Ringkasan arsitektur teknis, alur data, deployment shared hosting, autosave, dan jalur migrasi VPS. | Developer, DevOps, AI agent |
| `docs/UI_UX_GUIDELINES.md` | Pedoman desain antarmuka teacher-first, navigasi per peran, pola halaman, bahasa, aksesibilitas, dan pengujian usability. | UI/UX designer, frontend developer, AI agent |
| `docs/IMPLEMENTATION_ROADMAP.md` | Urutan implementasi dan daftar pekerjaan bertahap agar pengembangan tidak lompat-lompat. | Project lead, developer, AI agent |
| `docs/AI_AGENT_GUIDE.md` | Instruksi dan batasan yang harus diikuti AI coding agent saat membaca dokumen dan mengimplementasikan sistem, termasuk aturan modularisasi komponen dan layanan. | AI coding agent |
| `docs/REFERENCES.md` | Daftar referensi standar, dokumentasi resmi, penelitian, dan sumber rancangan. | Semua pihak |

## Urutan baca yang disarankan untuk AI agent

1. Baca `README.md` untuk memahami struktur paket.
2. Baca `docs/PRD_CBT_SMA.md` untuk memahami tujuan produk dan kebutuhan pengguna.
3. Baca `docs/SRS_CBT_SMA.md` untuk kebutuhan sistem yang harus dipenuhi.
4. Baca `docs/SYSTEM_ARCHITECTURE.md` sebelum membuat keputusan teknis.
5. Baca `docs/UI_UX_GUIDELINES.md` sebelum membuat halaman atau komponen antarmuka.
6. Baca `docs/IMPLEMENTATION_ROADMAP.md` untuk menentukan pekerjaan berikutnya.
7. Ikuti `docs/AI_AGENT_GUIDE.md` selama implementasi.
8. Gunakan `docs/REFERENCES.md` untuk menelusuri dasar keputusan dan dokumentasi resmi.

## Keputusan baseline yang tidak boleh berubah tanpa alasan dan persetujuan

- **Backend:** Laravel 13, PHP minimal 8.3.
- **Frontend:** React + TypeScript.
- **Build frontend:** Vite; hasil build berupa aset statis.
- **Database:** MariaDB/MySQL yang didukung provider.
- **Deployment awal:** shared hosting yang telah diverifikasi batas resource dan fiturnya.
- **Runtime produksi shared hosting:** PHP/Laravel dan database; Node.js tidak diperlukan jika React hanya berupa SPA hasil build Vite.
- **Pola aplikasi:** modular monolith, satu aplikasi backend, bukan microservices pada MVP.
- **Penyimpanan jawaban:** tulis langsung ke database secara transaksional; jangan mengandalkan background queue sebagai satu-satunya penyimpanan jawaban.
- **Pemulihan koneksi:** IndexedDB menyimpan operasi yang belum dikonfirmasi server; jawaban baru berstatus tersimpan setelah server mengonfirmasi commit.
- **Queue/cron:** hanya untuk proses non-kritis yang aman ditunda, misalnya laporan dan notifikasi.
- **Target 1.000 siswa:** target kualifikasi yang wajib dibuktikan pada paket hosting nyata melalui load test. Bukan jaminan framework.
- **Impor MVP:** `.docx` dan `.xlsx`, selalu dengan preview dan konfirmasi guru. `.doc` diminta disimpan ulang sebagai `.docx`; `.xls`/CSV dapat masuk rilis berikutnya.
- **UX:** teacher-first, Bahasa Indonesia, wizard, draft otomatis, pesan kesalahan yang menjelaskan cara memperbaiki, dan tampilan sederhana.

## Aturan perubahan dokumen

- PRD mendefinisikan **apa dan mengapa** produk dibangun.
- SRS mendefinisikan **apa yang harus dilakukan sistem dan bagaimana persyaratannya diverifikasi**.
- Dokumen arsitektur dan UX menjelaskan pedoman teknis/desain turunan; keduanya tidak boleh bertentangan dengan PRD/SRS.
- Jika ada konflik, tandai konflik dan minta keputusan product owner. Jangan memilih sendiri secara diam-diam.
- Setiap perubahan requirement harus memperbarui PRD/SRS, roadmap, serta test case yang terdampak.
- Jangan mengubah target kapasitas menjadi klaim performa sebelum hasil pengujian tersedia.

## Catatan validasi sebelum produksi

Dokumen ini merupakan baseline, bukan bukti bahwa kebutuhan operasional telah divalidasi sekolah. Sekolah masih perlu menetapkan model perangkat (laboratorium/BYOD), pola mulai ujian, kebijakan gelombang, durasi, susulan/remedial, publikasi nilai, privasi, retensi, backup, dan batas hosting. Uji usability harus melibatkan guru dan pengawas nyata; uji beban harus dilakukan dengan izin provider.
