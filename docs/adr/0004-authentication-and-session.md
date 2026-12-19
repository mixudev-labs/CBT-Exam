# ADR-0004: Autentikasi Session Cookie + CSRF Same-Origin & Login Siswa NIS + Kode Ujian

- **Status:** Accepted (19 Desember 2026)
- **Context:** Aplikasi adalah first-party web application same-origin (Inertia v3 + `/api/v1`). Paket `laravel/sanctum` belum terpasang di `composer.json` awal, sementara Laravel 13 sudah menyediakan stateful session cookie + CSRF protection penuh.
- **Decision:** Menggunakan autentikasi session Laravel bawaan (driver `database`/`file`, `HttpOnly`, `SameSite=Lax`, `Secure` di HTTPS) + CSRF protection untuk staf dan siswa. Token autentikasi **tidak** disimpan di `localStorage`. `laravel/sanctum` baru akan dipasang bila nanti dibutuhkan klien mobile native/API pihak ketiga.
- **Alternatives Considered:** Bearer JWT di `localStorage` (ditolak: rentan XSS & melanggar PRD/SRS).
- **Consequences:** Lebih sederhana, zero extra dependency, aman dari XSS token theft. Rate limiting memakai kunci gabungan identitas + IP agar tidak memblokir satu lab sekolah.
- **Requirements Affected:** IAM-001..IAM-010, NFR-SEC-001..NFR-SEC-006.
