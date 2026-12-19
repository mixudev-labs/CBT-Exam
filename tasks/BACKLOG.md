# Backlog — CBT Sekolah

| Task ID | Epic | Prioritas | Modul | Status | Judul | Requirement |
|---|---|---|---|---|---|---|
| TASK-0001 | EPIC-00 | P0 | Architecture | DONE | Audit repo, runtime, dokumen, dan buat ADR + module boundaries | All |
| TASK-COREUI-001 | EPIC-00 | P0 | UI | DONE | Audit template `coreui-react-v1.0.1` | 4A.1 |
| TASK-COREUI-002 | EPIC-00 | P0 | UI | DONE | Audit lisensi (MIT) & dependency CoreUI | 4A.2 |
| TASK-COREUI-003 | EPIC-00 | P0 | UI | DONE | Install CoreUI deps & port layout shell ke TypeScript | 4A.3 |
| TASK-COREUI-004 | EPIC-00 | P0 | UI | DONE | Verifikasi integrasi CoreUI & role navigation (`npm run types:check` + `npm run build`) | 4A.5 |
| TASK-0101 | EPIC-01 | P0 | IdentityAccess & Audit | DONE | Schema users/roles/audit_logs, auth staf, login siswa NIS+kode, RBAC, rate limit | IAM-001..IAM-010 |
| TASK-0102 | EPIC-01 | P0 | SchoolAdministration | DONE | CRUD profil sekolah, tahun ajaran, kelas, mapel, ruang, guru, siswa | ADM-001..ADM-009 |
| TASK-0103 | EPIC-01 | P0 | SchoolAdministration | DONE | Impor siswa Excel (`.xlsx`) dengan preview & validasi duplikasi | ADM-005 |
| TASK-0201 | EPIC-02 | P0 | QuestionBank | DONE | CRUD bank soal, tipe P0 (PG, B/S, isian, esai), validasi kunci, lampiran privat | QST-001..QST-010 |
| TASK-0202 | EPIC-02 | P0 | QuestionBank | DONE | Impor `.xlsx` & `.docx` konservatif, staging preview, koreksi manual, konfirmasi | IMP-001..IMP-012 |
| TASK-0301 | EPIC-03 | P0 | ExamManagement | DONE | Wizard ujian, snapshot soal, sesi/gelombang, peserta, kode akses, readiness check | EXM-001..EXM-013 |
| TASK-0401 | EPIC-04 | P0 | ExamDelivery | DONE | Attempt lifecycle, server timer, snapshot tanpa kunci, autosave idempoten, versioning, submit | RUN-001..RUN-015 |
| TASK-0402 | EPIC-04 | P0 | ExamDelivery (UI) | DONE | Layar fokus siswa dengan IndexedDB buffer, retry/backoff/jitter, status jujur, reconnect | RUN-004..RUN-015 |
| TASK-0501 | EPIC-05 | P0 | Proctoring | DONE | Penugasan pengawas, pantauan status, kehadiran, insiden, bantuan, tambah waktu audited | PRO-001..PRO-006 |
| TASK-0601 | EPIC-06 | P0 | Grading | DONE | Koreksi objektif otomatis, koreksi esai manual + revisi beralasan, publikasi nilai | GRA-001..GRA-005 |
| TASK-0602 | EPIC-06 | P0 | Reporting | DONE | Rekap nilai, kehadiran, analisis butir dasar, ekspor XLSX & cetak PDF | REP-001..REP-005, GRA-006..008 |
| TASK-0701 | EPIC-07 | P0 | QA & Release | DONE | Test keamanan/IDOR/reliability/import, Pint, TypeScript check, Vite build | NFR-SEC, NFR-REL, SYS-001..005 |
| TASK-0702 | EPIC-07 | P0 | Performance | BLOCKED | Uji beban JMeter 100→1.000 VU pada paket shared hosting aktual (butuh hosting & izin provider) | NFR-PERF-001..008 |
| TASK-0703 | EPIC-07 | P1 | Enhancements | TODO | Dukungan edit/duplikasi soal, PG jamak, menjodohkan, rumus KaTeX, berita acara PDF khusus, E2E Playwright | QST-003, REP-003 |
