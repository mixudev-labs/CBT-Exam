# ADR-0003: Database & Migrations Kompatibel MariaDB/MySQL InnoDB & SQLite

- **Status:** Accepted (19 Desember 2026)
- **Context:** Produksi menggunakan MariaDB/MySQL (InnoDB), sedangkan test otomatis lokal cepat berjalan di SQLite `:memory:`.
- **Decision:** Seluruh migration menggunakan Schema Builder standar Laravel dengan foreign key, unique constraint, dan indeks eksplisit, tanpa sintaks SQL khusus vendor.
- **Alternatives Considered:** Trigger/stored procedure khusus MariaDB (ditolak: menyulitkan portabilitas & pengujian SQLite).
- **Consequences:** Migration dapat dijalankan mulus di MariaDB/MySQL maupun SQLite; aturan bisnis berada di kode PHP yang teruji.
- **Requirements Affected:** NFR-REL-001, 7.1 SRS.
