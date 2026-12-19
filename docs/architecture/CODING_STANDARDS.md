# Coding Standards — CBT Sekolah

Lihat ringkasan standar di [TEST_STRATEGY.md](TEST_STRATEGY.md) dan aturan proyek di [AGENTS.md](../../AGENTS.md).

## Aturan Ringkas
1. **Satu class utama per file**, ikuti PSR-4 (`App\Modules\<Module>\...`).
2. **Controller tipis:** validasi di FormRequest / `$request->validate()`, logika bisnis di Action/Service.
3. **Database transaction** wajib untuk: publish ujian (snapshot), start attempt, autosave jawaban + operasi idempoten, submit attempt, koreksi & revisi nilai, impor soal/siswa final.
4. **Bahasa Indonesia** pada seluruh label UI, validasi, toast, empty state, dan pesan error pengguna.
5. **Tidak ada secret atau data siswa asli** di repository maupun seeder produksi.
6. **Tidak ada dummy button** — semua tombol yang ditampilkan harus berfungsi nyata atau tidak ditampilkan.
7. **CoreUI bebas demo:** gunakan komponen `@coreui/react` dengan styling `resources/scss/cbt-coreui.scss`; dilarang mengimpor dari folder `coreui-react-v1.0.1/`.
