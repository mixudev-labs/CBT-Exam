# Architecture Research — CBT Sekolah

**Tanggal pemeriksaan:** 19 Desember 2026  
**Basis repository aktual:** Laravel 13.17, PHP 8.5.12 (target minimum >= 8.3), Inertia Laravel 3.0, React 19.2, TypeScript 5.7.2, Vite+ 8.3, MariaDB/MySQL (SQLite untuk local test cepat).

## 1. Pola Arsitektur yang Dipilih

**Domain-Oriented Modular Monolith** di dalam satu repository Laravel 13 (`app/Modules/*` + `resources/js/modules/*`) dengan **same-origin Inertia v3 + versioned JSON API (`/api/v1`)** berbasis session cookie dan CSRF.

### Alasan Pemilihan
1. **Kesesuaian repository aktual:** Repository sudah berupa `laravel/blank-react-starter-kit` (Laravel 13 + Inertia v3 + React 19 + TypeScript + Vite+) yang valid. Memindahkan file ke `backend/` dan `frontend/` terpisah hanya menambah friksi build dan risiko regresi tanpa manfaat bisnis.
2. **Kesesuaian shared hosting:** Satu document root (`public/`), satu origin, tanpa Node.js runtime produksi, tanpa Redis/Supervisor/WebSocket wajib, tanpa CORS kompleks.
3. **Batas domain jelas:** Setiap bounded context (`IdentityAccess`, `SchoolAdministration`, `QuestionBank`, `ExamManagement`, `ExamDelivery`, `Proctoring`, `Grading`, `Reporting`, `Audit`) memiliki namespace PSR-4, use case, aturan bisnis, HTTP presentation, dan kontrak yang terpisah.
4. **Portabilitas ke VPS:** Ketika kapasitas mengharuskan Redis, PHP-FPM, Nginx, atau queue worker permanen, modul bisnis dan skema DB tidak perlu ditulis ulang.

## 2. Alternatif yang Dipertimbangkan dan Ditolak

| Alternatif | Alasan Tidak Dipilih |
|---|---|
| Microservices | Overhead operasional tinggi, tidak kompatibel dengan shared hosting, menambah latensi jaringan antar layanan untuk MVP sekolah. |
| SPA terpisah (beda domain/origin) | Memerlukan konfigurasi CORS + cookie lintas subdomain + pipeline deploy ganda; meningkatkan risiko error CSRF pada shared hosting. |
| Menyimpan jawaban di Redis/Queue saja | Melanggar prinsip **no data loss** dan tidak aman di shared hosting yang tidak menjamin Redis/worker permanen. |
| Dashboard Admin buatan sendiri dari nol | Pemilik proyek sudah menyediakan template resmi `coreui-react-v1.0.1` berlisensi MIT (React 19 + Vite 8). |
| Menyalakan Tailwind CSS v4 preflight bersamaan dengan CoreUI Bootstrap 5 CSS | Risiko konflik selector unlayered Bootstrap vs `@layer` Tailwind. Dipilih CoreUI SCSS + design tokens CBT sebagai stylesheet utama yang konsisten dan ringan. |

## 3. Referensi Resmi yang Diverifikasi

- **Laravel 13 Structure, Service Providers, Container, Testing, Deployment:** https://laravel.com/docs/13.x/deployment (diperiksa terhadap skeleton aktual `bootstrap/app.php`, `bootstrap/providers.php`, `routes/web.php`, `composer.json` v13.17).
- **Laravel Session & CSRF (same-origin first-party SPA):** `config/session.php` (driver `database` / `file` kompatibel shared hosting) dan middleware `web` bawaan Laravel 13.
- **Inertia v3:** `@inertiajs/react` ^3.0.0 dan `inertiajs/inertia-laravel` ^3.0 (sudah terpasang di repository).
- **PHP-FIG PSR-4:** Namespace `App\Modules\<Module>\...` otomatis dipetakan ke `app/Modules/<Module>/...` oleh `composer.json`.
- **CoreUI Free React Admin Template v5.7.0:** Diaudit langsung dari `coreui-react-v1.0.1/package.json` dan `LICENSE` (MIT, React 19, Vite 8).
- **OWASP ASVS 5.0 & File Upload Cheat Sheet:** Validasi ekstensi + MIME/signature, penyimpanan non-webroot, nama file acak, rate limiting berbasis identitas + IP, pencegahan IDOR server-side.
- **PHPWord & PhpSpreadsheet:** Dipverifikasi ekstensi PHP lokal tersedia (`zip`, `xml`, `xmlreader`, `xmlwriter`, `dom`, `SimpleXML`, `gd`, `fileinfo`, `mbstring`).

## 4. Implikasi pada Shared Hosting

- Runtime produksi hanya membutuhkan PHP 8.3+ dan MariaDB/MySQL (InnoDB).
- Node.js hanya dipakai saat build lokal/CI untuk menghasilkan `public/build`.
- Jawaban ujian ditulis langsung ke database melalui transaksi (`DB::transaction`) dengan unique constraint `(attempt_id, question_id)` dan `(attempt_id, client_operation_id)`.
- Cron digunakan opsional hanya untuk auto-submit berkala/pekerjaan non-kritis; pemeriksaan deadline tetap dijalankan *on-demand* setiap request siswa/pengawas.
- Driver cache/session default mendukung `database` atau `file`; Redis opsional jika kelak migrasi ke VPS.

## 5. Risiko dan Trade-off

- **Batas kapasitas shared hosting:** Target 1.000 siswa serentak tetap berstatus *target kualifikasi* sampai dibuktikan oleh JMeter pada paket hosting aktual.
- **Format Word guru beragam:** Parser `.docx` bersifat konservatif (tidak menebak kunci) sehingga membutuhkan preview dan koreksi manual guru.
- **Dual-surface (Inertia + JSON API):** Halaman navigasi memakai Inertia v3 (cepat, same-origin, zero boilerplate routing client), sedangkan operasi autosave/submit/import-preview/readiness memakai `/api/v1/*` JSON yang terversioning dan teruji.

## 6. Sengaja Tidak Diimplementasikan pada MVP

- Microservices, Docker orchestration wajib, WebSocket/SSE, Redis wajib.
- Webcam/biometrik/AI proctoring.
- Parsing native `.doc` biner (guru diarahkan simpan ulang sebagai `.docx`).
- Node.js SSR runtime pada produksi.
