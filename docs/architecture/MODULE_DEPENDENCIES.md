# Module Dependencies — CBT Sekolah

## Diagram Dependensi yang Diizinkan

```mermaid
flowchart TD
    IAM[IdentityAccess] --> AUD[Audit]
    ADM[SchoolAdministration] --> IAM
    ADM --> AUD
    QB[QuestionBank] --> ADM
    QB --> IAM
    QB --> AUD
    EXM[ExamManagement] --> QB
    EXM --> ADM
    EXM --> IAM
    EXM --> AUD
    DEL[ExamDelivery] --> EXM
    DEL --> ADM
    DEL --> AUD
    PRO[Proctoring] --> DEL
    PRO --> EXM
    PRO --> ADM
    PRO --> AUD
    GRA[Grading] --> DEL
    GRA --> EXM
    GRA --> AUD
    REP[Reporting] --> GRA
    REP --> PRO
    REP --> DEL
    REP --> EXM
    REP --> ADM
```

## Larangan Ketergantungan (Acyclic Rule)
1. **Dilarang ada siklus** (contoh: `QuestionBank` tidak boleh bergantung pada `ExamManagement`, `ExamManagement` tidak boleh bergantung pada `ExamDelivery`).
2. `Audit` bersifat *leaf module*: tidak mengimpor modul bisnis mana pun.
3. `ExamDelivery` **tidak boleh** membaca bank soal aktif saat ujian berlangsung — wajib membaca tabel `exam_questions` (snapshot) milik `ExamManagement`.
4. `Grading` menghitung nilai objektif berdasarkan snapshot kunci di `exam_questions` + `attempt_answers`, bukan kunci di bank soal aktif.
5. Frontend `exam-runner` tidak mengimpor komponen atau store dari modul dashboard admin.
