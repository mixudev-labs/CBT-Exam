# Module Boundaries — CBT Sekolah (Modular Monolith)

Seluruh modul backend berada di `app/Modules/<ModuleName>/` (PSR-4: `App\Modules\<ModuleName>\`).  
Seluruh modul frontend berada di `resources/js/modules/<module-name>/` dengan public export di `index.ts`.

| Modul Backend | Bounded Context | Tanggung Jawab Utama | Public Contract / Service |
|---|---|---|---|
| `IdentityAccess` | Identitas & Akses | Akun user, role (`admin`, `operator`, `teacher`, `proctor`, `principal`, `student`), login staf, login siswa NIS + kode ujian, rate limiting, logout, reset password oleh admin, kebijakan otorisasi (`UserRole`). | `RoleEnum`, `StudentExamAccessService`, Middleware `EnsureRole` |
| `Audit` | Jejak Audit | Pencatatan aksi sensitif secara append-only tanpa password/token rahasia. | `AuditLogger::record(...)` |
| `SchoolAdministration` | Data Sekolah & Peserta | Profil sekolah, tahun ajaran/semester, tingkat/kelas/rombel, mata pelajaran, ruang ujian, profil guru/staf, penugasan mengajar, data siswa, impor siswa Excel dengan preview. | `SchoolContextService`, `StudentRosterImporter` |
| `QuestionBank` | Bank Soal & Impor Dokumen | Bank soal, kategori/topik, soal manual (PG tunggal, benar/salah, isian singkat, esai), opsi, gambar/media privat, validasi kunci objektif, staging impor `.docx`/`.xlsx`, preview, koreksi manual, konfirmasi simpan. | `QuestionImportService`, `QuestionSnapshotDTO` |
| `ExamManagement` | Pengaturan & Publikasi Ujian | Wizard ujian, jadwal, sesi/gelombang, ruang, penugasan peserta/kelas, kode/token akses dengan masa berlaku, aturan acak/navigasi/nilai, snapshot soal saat publish, pemeriksaan kesiapan, deteksi bentrok dasar, preview sebagai siswa. | `ExamPublisher`, `ExamReadinessChecker` |
| `ExamDelivery` | Pelaksanaan Ujian Siswa | Verifikasi eligibility peserta, pembuatan/resume satu attempt aktif, timer server (`started_at`, `deadline_at`), pengiriman snapshot soal **tanpa kunci jawaban**, penyimpanan jawaban transaksional + `client_operation_id` + `answer_version`, auto-submit & submit idempoten. | `AttemptLifecycleService`, `SaveAnswerAction`, `SubmitAttemptAction` |
| `Proctoring` | Pengawasan & Insiden | Penugasan pengawas ke sesi/ruang, pemantauan status peserta (refresh terkontrol), kehadiran, catatan insiden, permintaan bantuan siswa, tambahan waktu / paksa selesai (terbatas role + alasan + audit). | `ProctorSessionService` |
| `Grading` | Penilaian & Publikasi Hasil | Koreksi otomatis objektif dari snapshot kunci, koreksi esai manual dengan catatan/rubrik, riwayat revisi nilai dengan alasan, review & publikasi nilai terpisah (siswa tidak melihat nilai sebelum publish). | `ObjectiveGrader`, `ManualGradingAction`, `PublishResultsAction` |
| `Reporting` | Laporan & Analisis | Rekap nilai kelas/mapel, daftar peserta & kehadiran, berita acara pelaksanaan, statistik dasar & analisis butir soal sederhana, ekspor Excel/CSV & tampilan cetak PDF. | `ExamReportQuery`, `ReportExporter` |

## Aturan Internal Modul
- Tidak membuat subfolder kosong hanya untuk formalitas; buat folder saat diperlukan.
- Controller tipis: validasi via FormRequest, delegasi logika bisnis ke Action/Service, kembalikan Inertia response atau JSON Resource.
- Transaksi DB berada pada boundary Action/Use case.
- `app/Shared/` hanya berisi primitive lintas modul (seperti `ApiResponse`, `Money`/`Time` helper generik bila diperlukan).
