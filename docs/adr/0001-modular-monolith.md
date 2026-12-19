# ADR-0001: Domain-Oriented Modular Monolith pada Struktur Laravel 13 Eksisting

- **Status:** Accepted (19 Desember 2026)
- **Context:** Repository sudah berisi `laravel/blank-react-starter-kit` (Laravel 13.17, Inertia v3, React 19, TypeScript, Vite+). Master prompt mengusulkan modular monolith dan menyarankan mempertahankan struktur Laravel yang sudah valid tanpa pemindahan destruktif.
- **Decision:** Mempertahankan root repository Laravel 13 eksisting dan mengelompokkan kode domain ke `app/Modules/<ModuleName>/` (backend) serta `resources/js/modules/<module-name>/` (frontend).
- **Alternatives Considered:** Memisahkan `backend/` dan `frontend/` (ditolak: menambah duplikasi pipeline build & merusak Wayfinder/Inertia Vite integration tanpa manfaat bisnis); Microservices (ditolak: tidak cocok untuk shared hosting).
- **Consequences:** Satu perintah `npm run build` dan satu `public/` document root. Batas modul dijaga oleh disiplin namespace, public API/service, dan pengujian.
- **Requirements Affected:** NFR-MAINT, 2.2–2.4 SRS.
