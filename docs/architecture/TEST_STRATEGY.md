# Test Strategy & Coding Standards — CBT Sekolah

## 1. Strategi Pengujian
| Lapisan | Alat | Cakupan |
|---|---|---|
| Backend Unit & Feature | Pest 5 + SQLite `:memory:` | Auth/RBAC, IDOR, rate limiting, CRUD master, impor `.xlsx`/`.docx` (valid/invalid/spoofed), snapshot soal, kebocoran kunci jawaban, autosave idempotency, stale version rejection, deadline/auto-submit, submit idempoten, koreksi objektif & esai, publikasi nilai, laporan |
| Static Analysis PHP | Larastan (PHPStan level 7) | Type safety & nullability seluruh kode `app/`, `bootstrap/`, `config/`, `database/`, `routes/` |
| Code Style PHP | Laravel Pint | Konsistensi PSR-12 / Laravel style |
| Static Check Frontend | `tsc --noEmit` (strict) | TypeScript strict mode tanpa `any` implisit |
| Production Build | `npm run build` | Bundle Vite + CoreUI SCSS + aset statis tanpa error |
| Load Testing (Pra-Produksi) | Apache JMeter | Wajib dilakukan pada paket hosting aktual dengan izin provider sebelum mengklaim kapasitas 1.000 siswa |

## 2. Standar Kode
- PHP 8.3+: `declare(strict_types=1)` bila sesuai, explicit parameter & return types, constructor property promotion, PHPDoc untuk array shapes, curly braces wajib.
- TypeScript: `strict: true`, typed props & API responses, hindari `any`.
- UI: Bahasa Indonesia, ramah guru non-IT, hindari istilah teknis (`attempt`, `payload`, `validation error`).
- Keamanan: Backend selalu sumber kebenaran untuk otorisasi, timer, kunci jawaban, dan nilai.
