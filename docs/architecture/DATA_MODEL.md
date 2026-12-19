# Data Model — CBT Sekolah

Seluruh tabel dirancang agar kompatibel penuh dengan MariaDB/MySQL (InnoDB) maupun SQLite (automated tests). Semua foreign key, unique constraint, dan indeks disusun eksplisit.

## 1. Diagram Entitas Inti

```mermaid
erDiagram
    schools ||--o{ academic_years : has
    schools ||--o{ class_groups : has
    schools ||--o{ subjects : has
    schools ||--o{ rooms : has
    users ||--o| students : profile
    users ||--o| teacher_profiles : profile
    class_groups ||--o{ students : contains
    users ||--o{ teaching_assignments : assigned
    subjects ||--o{ question_banks : groups
    question_banks ||--o{ questions : contains
    questions ||--o{ question_options : has
    import_batches ||--o{ import_rows : stages
    exams ||--o{ exam_questions : snapshots
    exams ||--o{ exam_sessions : schedules
    exams ||--o{ exam_candidates : enrolls
    exam_sessions ||--o{ proctor_assignments : staffed
    exams ||--o{ exam_attempts : generates
    exam_attempts ||--o{ attempt_answers : stores
    exam_attempts ||--o{ answer_operations : deduplicates
    exam_attempts ||--o{ incidents : logs
    attempt_answers ||--o{ grade_revisions : audits
    exams ||--o| result_publications : publishes
```

## 2. Unique Constraints Wajib (Integritas Akademik)

| Tabel | Constraint | Tujuan |
|---|---|---|
| `students` | `UNIQUE(school_id, nis)` | Satu NIS per sekolah |
| `subjects` | `UNIQUE(school_id, code)` | Kode mapel unik |
| `academic_years` | `UNIQUE(school_id, name, semester)` | Tidak ada periode ganda |
| `exam_questions` | `UNIQUE(exam_id, order_number)` | Nomor urut soal stabil dalam snapshot ujian |
| `exam_candidates` | `UNIQUE(exam_id, student_id)` | Satu pendaftaran peserta per ujian |
| `exam_attempts` | `UNIQUE(exam_id, student_id, attempt_number)` | Mencegah attempt ganda saat start bersamaan |
| `attempt_answers` | `UNIQUE(attempt_id, exam_question_id)` | Satu jawaban kanonik per soal per attempt |
| `answer_operations` | `UNIQUE(attempt_id, client_operation_id)` | Idempotency key untuk retry autosave |

## 3. Strategi Snapshot Soal
Saat ujian diterbitkan (`PUBLISHED`):
- Konten soal (`stem`, `question_type`, `weight`, `media_path`, `expected_text`) dan opsi (`options_json` **beserta kunci rahasia di `answer_key_json`**) disalin ke `exam_questions`.
- API siswa (`ExamDelivery`) **hanya memilih kolom aman** dan menghapus `is_correct` / `answer_key_json` sebelum serialization.
- Mengedit atau mengarsipkan soal di `questions` setelah ujian diterbitkan **tidak pernah** mengubah `exam_questions`.

## 4. Indeks Performa
- `exam_attempts`: index `(exam_id, status)`, `(student_id, status)`, `(status, deadline_at)`.
- `attempt_answers`: unique `(attempt_id, exam_question_id)` + index `(exam_question_id)`.
- `answer_operations`: unique `(attempt_id, client_operation_id)`.
- `audit_logs`: index `(entity_type, entity_id)`, `(actor_id, created_at)`, `(action, created_at)`.
- `exam_sessions`: index `(exam_id, starts_at, ends_at)`, `(access_code)`.
