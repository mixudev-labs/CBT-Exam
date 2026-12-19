# API Contracts — CBT Sekolah (`/api/v1`)

Seluruh endpoint API bersifat same-origin, menggunakan session cookie + CSRF token Laravel (`X-XSRF-TOKEN` / `_token`), mengembalikan JSON terstruktur dalam Bahasa Indonesia.

## 1. Format Respons Standar

### Sukses
```json
{
  "data": {},
  "message": "Jawaban berhasil disimpan."
}
```

### Error
```json
{
  "message": "Durasi ujian belum diisi. Masukkan lama pengerjaan, misalnya 90 menit.",
  "errors": {
    "duration_minutes": ["Durasi ujian wajib diisi minimal 5 menit."]
  },
  "code": "VALIDATION_ERROR"
}
```

## 2. Daftar Endpoint Utama `/api/v1`

| Modul | Method & Path | Role | Keterangan |
|---|---|---|---|
| System | `GET /api/v1/health` | Publik | Cek aplikasi & koneksi DB tanpa membocorkan info sensitif |
| ExamDelivery | `GET /api/v1/attempts/{attempt}` | Siswa (owner) | Ambil metadata attempt, waktu server, urutan soal, dan jawaban tersimpan **tanpa kunci** |
| ExamDelivery | `PUT /api/v1/attempts/{attempt}/answers/{examQuestion}` | Siswa (owner) | Autosave transaksional dengan `client_operation_id` dan `answer_version` |
| ExamDelivery | `POST /api/v1/attempts/{attempt}/sync` | Siswa (owner) | Batch sinkronisasi operasi pending dari IndexedDB saat reconnect |
| ExamDelivery | `POST /api/v1/attempts/{attempt}/flag/{examQuestion}` | Siswa (owner) | Tandai/lepas tanda ragu-ragu pada soal |
| ExamDelivery | `POST /api/v1/attempts/{attempt}/submit` | Siswa (owner) | Submit idempoten dengan `client_operation_id` |
| ExamDelivery | `POST /api/v1/attempts/{attempt}/help-request` | Siswa (owner) | Kirim permintaan bantuan ke pengawas |
| Proctoring | `GET /api/v1/proctor/sessions/{session}/candidates` | Pengawas/Admin/Operator | Status peserta dengan refresh terkontrol |
| Proctoring | `PATCH /api/v1/proctor/sessions/{session}/attendance` | Pengawas/Admin/Operator | Perbarui kehadiran peserta |
| Proctoring | `POST /api/v1/proctor/sessions/{session}/incidents` | Pengawas/Admin/Operator | Catat insiden |
| Proctoring | `POST /api/v1/proctor/attempts/{attempt}/extend-time` | Admin/Operator/Pengawas | Tambah waktu (wajib alasan + audit) |
| ExamManagement | `GET /api/v1/exams/{exam}/readiness` | Guru (owner)/Admin/Operator | Cek kesiapan sebelum terbit |
| QuestionBank | `GET /api/v1/imports/{batch}/preview` | Guru (owner)/Admin/Operator | Ambil preview hasil impor |
| QuestionBank | `PATCH /api/v1/imports/{batch}/rows/{row}` | Guru (owner)/Admin/Operator | Koreksi baris hasil impor sebelum konfirmasi |

## 3. Kontrak Autosave Jawaban
Request:
```json
{
  "client_operation_id": "550e8400-e29b-41d4-a716-446655440000",
  "answer_version": 4,
  "selected_option_key": "B",
  "answer_text": null,
  "is_flagged": false,
  "client_changed_at": "2026-12-19T08:15:30+07:00"
}
```
Response `200 OK`:
```json
{
  "data": {
    "status": "SAVED",
    "duplicate": false,
    "stale": false,
    "exam_question_id": 12,
    "canonical_version": 4,
    "server_received_at": "2026-12-19T08:15:31+07:00",
    "deadline_at": "2026-12-19T09:30:00+07:00",
    "server_now": "2026-12-19T08:15:31+07:00"
  },
  "message": "Tersimpan"
}
```
Jika `client_operation_id` sudah pernah diproses: `duplicate: true`, `status: "SAVED"`, HTTP 200 (tidak menggandakan).  
Jika `answer_version < canonical_version`: `stale: true`, `status: "IGNORED_STALE"`, HTTP 200 (tidak menimpa jawaban lebih baru, mengembalikan `canonical_version` terkini).  
Jika deadline server lewat: HTTP 409 (`ATTEMPT_EXPIRED`) dan attempt otomatis diselesaikan (`AUTO_SUBMITTED`).
