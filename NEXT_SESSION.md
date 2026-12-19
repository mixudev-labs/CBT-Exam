# NEXT_SESSION — Status & Langkah Lanjutan CBT Sekolah

**Tanggal terakhir diperbarui:** 19 Desember 2026

## Kondisi Aktual Repository
Seluruh **scope MVP (P0)** untuk alur end-to-end guru, operator, admin, pengawas, kepala sekolah, dan siswa telah diimplementasikan sebagai **Domain-Oriented Modular Monolith** pada Laravel 13 + Inertia v3 + React 19 + TypeScript + CoreUI 5 (MIT, bebas demo).

### Yang Sudah Selesai & Terverifikasi
- **Phase 0 (Arsitektur & Task):** `docs/architecture/*`, `docs/adr/0001..0005`, `docs/DECISIONS_NEEDED.md`, `tasks/BACKLOG.md`.
- **Integrasi CoreUI:** `coreui-react-v1.0.1` diaudit (MIT License), dependency dipasang, layout shell (`DashboardLayout`, `ExamFocusLayout`, `AuthLayout`) diport ke TypeScript tanpa import eksternal & tanpa halaman demo.
- **Backend Modules (`app/Modules/`):** `IdentityAccess`, `Audit`, `SchoolAdministration`, `QuestionBank`, `ExamManagement`, `ExamDelivery`, `Proctoring`, `Grading`, `Reporting`.
- **Reliabilitas Ujian:** snapshot soal imutabel, payload siswa tanpa kunci jawaban, autosave transaksional dengan `client_operation_id` & `answer_version`, buffer lokal IndexedDB + retry exponential backoff/jitter, timer resmi server, auto-submit saat deadline, submit idempoten.
- **Impor Dokumen:** `.xlsx` dan `.docx` konservatif dengan validasi signature ZIP/OOXML, staging preview, koreksi manual, template unduhan, dan tidak pernah menebak kunci jawaban.
- **Quality Checks:** `php artisan test --compact` (17/17 lulus, 67 assertion), `npm run types:check` (0 error), `npm run build` (sukses), `vendor/bin/pint` (bersih).

## Akun Demo Lokal (Synthetic Only)
- Admin: `admin@cbt-demo.sch.id` / `password123`
- Operator: `operator@cbt-demo.sch.id` / `password123`
- Guru: `guru@cbt-demo.sch.id` / `password123`
- Pengawas: `pengawas@cbt-demo.sch.id` / `password123`
- Kepala Sekolah: `kepsek@cbt-demo.sch.id` / `password123`
- Siswa: NIS `2026001` (atau `2026002`, `2026003`) · Kode Ujian `UJIAN1`

## Blocker & Langkah Berikutnya
1. **BLOCKED (`TASK-0702`):** Uji beban **Apache JMeter 100 → 1.000 virtual users** pada paket shared hosting aktual (memerlukan paket hosting terpilih & izin provider).
2. **Keputusan Sekolah (`docs/DECISIONS_NEEDED.md`):** Konfirmasi model perangkat (Lab/BYOD), kebijakan mulai serentak vs gelombang, kebijakan PIN personal, dan retensi data (UU PDP).
3. **P1 (`TASK-0703`):** Edit/duplikasi soal, ekstraksi gambar embedded dari `.docx`, soal PG jamak/menjodohkan/numerik, render rumus matematika (KaTeX), berita acara cetak khusus, dan browser E2E test.
4. **Rekomendasi Git:** Inisialisasi repository git lokal (`git init`) bila ingin riwayat versi dan CI/CD otomatis.
