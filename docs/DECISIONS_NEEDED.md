# Decisions Needed — CBT Sekolah

Dokumen ini mencatat keputusan operasional sekolah dan konflik minor yang membutuhkan konfirmasi pemilik produk/sekolah.

| ID | Topik | Status | Opsi & Asumsi Sementara Aman | Dampak |
|---|---|---|---|---|
| DEC-001 | Model perangkat ujian siswa (Lab / BYOD / Ponsel) | OPEN | **Asumsi sementara:** desain responsif mendukung desktop, tablet, dan ponsel. | Menentukan SOP pengawas & UI minimal ponsel. |
| DEC-002 | Apakah semua siswa wajib mulai & selesai pada detik yang sama? | OPEN | **Asumsi sementara:** sistem mendukung sesi/gelombang dengan `started_at` dan `deadline_at` per attempt pada server. | Jika wajib identik 1.000 serentak, hosting wajib lulus burst test khusus atau pindah VPS. |
| DEC-003 | Provider shared hosting & spesifikasi resmi (CPU/RAM/EP/IOPS/DB connections) | OPEN | **Asumsi sementara:** kode kompatibel PHP 8.3+, MariaDB/MySQL InnoDB, driver session/cache/queue database atau file. | Wajib diuji JMeter sebelum go-live. |
| DEC-004 | Kebijakan autentikasi siswa berisiko tinggi (NIS + kode ujian bersama vs PIN personal) | OPEN | **Asumsi sementara:** NIS + kode ujian sesi aktif (sesuai P0 IAM-002) dengan verifikasi pengawas. | PIN personal/QR dapat ditambahkan di P1 (IAM-009). |
| DEC-005 | Kebijakan retensi file impor, jawaban, dan backup (UU PDP No. 27/2022) | OPEN | **Asumsi sementara:** file impor disimpan di disk privat non-webroot dan dapat dibersihkan terjadwal. | Sekolah wajib menyetujui masa simpan sebelum go-live. |
| DEC-006 | Struktur repo `backend/` + `frontend/` pada prompt vs monorepo Laravel root yang sudah ada | RESOLVED (ADR-0001) | Mempertahankan struktur Laravel 13 root yang sudah valid (`app/Modules/` + `resources/js/modules/`), tanpa memindahkan folder secara destruktif. | Zero migration overhead, kompatibel penuh dengan Inertia v3, Wayfinder, dan Vite+. |
| DEC-007 | Sanctum vs Laravel Session Web Auth (Inertia v3 same-origin) | RESOLVED (ADR-0004) | Memakai session cookie + CSRF bawaan Laravel `web` middleware pada same-origin (juga melindungi `/api/v1/*` lewat session stateful). `laravel/sanctum` dapat ditambahkan jika nanti ada klien mobile native. | Lebih ringan dan cocok shared hosting tanpa token di `localStorage`. |
