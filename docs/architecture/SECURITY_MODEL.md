# Security Model — CBT Sekolah

Mengacu pada **OWASP ASVS 5.0**, **OWASP File Upload Cheat Sheet**, dan **UU No. 27/2022 (PDP)**.

1. **Autentikasi Same-Origin:** Session cookie Laravel dengan `HttpOnly`, `SameSite=Lax`, `Secure` (di produksi HTTPS), dan CSRF protection aktif di semua operasi state-changing. Tidak ada token autentikasi di `localStorage`.
2. **Login Staf & Siswa:**
   - Staf: email/username + password hashed (bcrypt/argon2 bawaan Laravel). Pesan error generik agar tidak membocorkan apakah akun ada.
   - Siswa: NIS + kode ujian sesi aktif + verifikasi bahwa siswa terdaftar pada ujian/sesi dan berstatus aktif.
3. **Rate Limiting Proporsional (Lab-Friendly):**
   - Kunci limit menggabungkan `identitas/NIS + IP` dan batas IP longgar terpisah, agar satu laboratorium sekolah dengan satu IP publik tidak saling memblokir.
4. **Otorisasi Server-Side (Zero IDOR):**
   - Middleware `EnsureRole` + pengecekan ownership di setiap Action/Controller.
   - Guru hanya dapat mengelola soal/ujian/koreksi yang dimiliki atau ditugaskan.
   - Pengawas hanya dapat melihat sesi/ruang yang ditugaskan.
   - Siswa hanya dapat mengakses `exam_attempts` miliknya sendiri.
5. **Kerahasiaan Kunci Jawaban & Nilai:**
   - `answer_key_json` dan `is_correct` tidak pernah disertakan pada payload Inertia maupun API siswa.
   - Nilai akhir hanya tampil ke siswa jika `result_publications.published_at` terisi.
6. **Keamanan File Upload (`.docx`, `.xlsx`, gambar):**
   - Validasi ekstensi, ukuran maksimum, MIME asli (`finfo`), dan header ZIP/OOXML untuk `.docx`/`.xlsx`.
   - Disimpan di disk `local` privat (`storage/app/private/imports` & `storage/app/private/question-media`), di luar `public/`.
   - Nama file diacak (UUID), tidak pernah memakai nama asli user.
   - Media soal disajikan lewat endpoint terotorisasi dengan header `X-Content-Type-Options: nosniff`.
7. **Audit Log Append-Only:**
   - Mencatat login/logout, reset akun, perubahan soal/kunci, publish ujian, perubahan token/jadwal, tambahan waktu, paksa selesai, revisi nilai, dan publikasi hasil.
   - Dilarang mencatat password, CSRF token, atau secret ke `audit_logs`.
8. **Privasi (Privacy by Design):**
   - Tidak mengumpulkan webcam, biometrik, GPS, atau data pribadi di luar kebutuhan administrasi ujian SMA.
   - Event pindah tab/fokus hanya sinyal observasi, bukan vonis kecurangan otomatis.
