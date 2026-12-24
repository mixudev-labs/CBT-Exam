# AI CONTEXT — CBT Sekolah

File ini adalah ringkasan konteks cepat untuk AI agent. Dokumen utama tetap PRD dan SRS.

## Ringkasan

CBT Sekolah adalah sistem ujian dan evaluasi pembelajaran untuk SMA. Sasaran utamanya guru yang minim pengetahuan IT. Guru harus dapat mengunggah dokumen Word/Excel, memeriksa hasil pembacaan, membuat ujian melalui wizard, menjalankan ujian, mengoreksi, dan menghasilkan laporan tanpa memahami istilah teknis.

## Pengguna

- Administrator sekolah
- Operator sekolah
- Guru
- Pengawas
- Kepala sekolah
- Siswa

## Stack baseline

- Laravel 13, PHP >= 8.3
- React + TypeScript
- Vite untuk build statis
- MariaDB/MySQL
- Sanctum/session cookie + CSRF untuk SPA same-origin
- Apache/LiteSpeed pada shared hosting
- Cloudflare opsional untuk aset statis; API privat tidak di-cache publik
- JMeter untuk load test

## Batas deployment

Target awal shared hosting. Jangan mengasumsikan Redis, Supervisor, Docker, Node runtime, WebSocket, root access, atau worker permanen tersedia. Node.js digunakan saat development/build, bukan sebagai runtime produksi SPA statis. Aplikasi harus dapat dipindahkan ke VPS.

## Prioritas utama

1. Guru mudah mengimpor `.docx` dan `.xlsx` dengan preview wajib.
2. Guru membuat ujian melalui wizard dan ringkasan sebelum publish.
3. Siswa dapat login, mulai, mengerjakan, autosave, reconnect, resume, dan submit.
4. Jawaban dikonfirmasi setelah commit database; jangan disimpan hanya di queue.
5. Pengawas dapat melihat status peserta dan mencatat kejadian.
6. Guru dapat mengoreksi esai, menerbitkan nilai, dan mengunduh laporan.
7. Keamanan, audit, backup, usability, dan load test wajib sebelum go-live.

## Risiko utama

- Shared hosting mungkin tidak mampu menangani 1.000 peserta pada waktu bersamaan.
- Format dokumen Word berbeda-beda; parser harus konservatif dan hasil harus diperiksa guru.
- Jaringan siswa dapat terputus; IndexedDB hanya buffer lokal, server tetap sumber kebenaran.
- Login/start/submit burst harus diuji pada paket hosting aktual.

## Dokumen lengkap

- [PRD](docs/PRD_CBT_SMA.md)
- [SRS](docs/SRS_CBT_SMA.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md)
- [Implementation Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [AI Agent Guide](docs/AI_AGENT_GUIDE.md)
- [References](docs/REFERENCES.md)

## Aturan penting bagi AI agent

- Baca `docs/AI_AGENT_GUIDE.md` sebelum mengubah kode.
- Untuk halaman React yang besar, pecah berdasarkan tanggung jawab UI ke `components/` dekat halaman; jangan membuat satu file halaman raksasa.
- Gunakan komponen global yang sudah ada sebelum membuat komponen baru.
- Untuk controller/service PHP yang panjang, pertahankan batas modul dan pindahkan operasi domain ke Action/Service yang dapat diuji.
- Setelah perubahan, jalankan pemeriksaan TypeScript, test Pest, Pint, dan build frontend yang relevan.

Jangan mengubah keputusan arsitektur atau aturan bisnis tanpa menjelaskan dampaknya dan memperbarui dokumen. Jangan mengklaim kapasitas 1.000 siswa sebelum load test. Jangan menampilkan jawaban sebagai tersimpan sebelum server mengonfirmasi commit. Jangan mengirim kunci jawaban ke client siswa. Ikuti `docs/AI_AGENT_GUIDE.md`.
