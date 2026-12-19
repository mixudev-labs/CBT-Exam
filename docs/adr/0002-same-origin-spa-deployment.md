# ADR-0002: Same-Origin Deployment dengan Inertia v3 + JSON API `/api/v1`

- **Status:** Accepted (19 Desember 2026)
- **Context:** Target deployment awal adalah shared hosting Apache/LiteSpeed tanpa Node.js runtime produksi. Aplikasi memerlukan navigasi cepat dan operasi reliabilitas tinggi (autosave jawaban, sync reconnect, submit idempoten).
- **Decision:** Seluruh aplikasi berjalan pada satu origin melalui `public/` Laravel. Halaman web memakai Inertia v3 (di-compile ke aset statis `public/build`), sedangkan endpoint autosave, sync, submit, readiness, dan import preview memakai `/api/v1/*` JSON yang tetap di bawah session cookie + CSRF same-origin.
- **Alternatives Considered:** SPA terpisah di subdomain berbeda (ditolak: CORS & cookie kompleks); Next.js SSR (ditolak: membutuhkan Node.js runtime produksi).
- **Consequences:** Tidak memerlukan CORS kompleks, tidak perlu Node.js di produksi, dan autentikasi cookie `HttpOnly` aman.
- **Requirements Affected:** IAM-007, RUN-005..RUN-012, Deployment Shared Hosting.
