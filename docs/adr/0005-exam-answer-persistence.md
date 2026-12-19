# ADR-0005: Persistensi Jawaban Ujian Transaksional + IndexedDB Buffer + Idempotency

- **Status:** Accepted (19 Desember 2026)
- **Context:** Kehilangan atau duplikasi jawaban siswa adalah kegagalan kritis akademik. Shared hosting tidak menjamin Redis atau worker daemon permanen.
- **Decision:** Setiap perubahan jawaban dikirim ke `PUT /api/v1/attempts/{attempt}/answers/{examQuestion}` dan ditulis langsung ke database di dalam `DB::transaction`. `answer_operations` menyimpan `UNIQUE(attempt_id, client_operation_id)` untuk mencegah duplikasi, dan `attempt_answers` menyimpan `answer_version` untuk menolak request lama (*stale write*). Browser menyimpan operasi pending di IndexedDB dan hanya menampilkan `Tersimpan` setelah HTTP 200 diterima dari server.
- **Alternatives Considered:** Queue-only write (ditolak: risiko data loss & konfirmasi palsu); localStorage only (ditolak: tidak aman & kuota kecil).
- **Consequences:** Integritas jawaban terjamin meski terjadi retry, request ganda, out-of-order, atau koneksi putus. Beban write ke DB dioptimalkan dengan hanya mengirim perubahan soal yang diedit (debounce + batching saat reconnect).
- **Requirements Affected:** RUN-003..RUN-012, NFR-REL-001..NFR-REL-003.
