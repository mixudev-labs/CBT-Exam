# CBT Sekolah

<div align="center">
  <h3>Sistem Ujian dan Evaluasi Pembelajaran SMA</h3>
  <p>Platform ujian berbasis web yang sederhana untuk siswa, guru, pengawas, dan administrator sekolah.</p>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white" alt="Laravel 13" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827" alt="React 19" />
  <img src="https://img.shields.io/badge/Inertia-v3-9553E9?logo=inertia&logoColor=white" alt="Inertia v3" />
  <img src="https://img.shields.io/badge/CoreUI-5-321FDB?logo=coreui&logoColor=white" alt="CoreUI 5" />
</p>

## Tentang aplikasi

CBT Sekolah membantu sekolah mengelola seluruh proses ujian dalam satu tempat:

- Data sekolah, kelas, siswa, guru, ruang, dan tahun ajaran.
- Bank soal dan impor soal dari Word atau Excel.
- Pemeriksaan soal sebelum disimpan.
- Pembuatan ujian, sesi, kode akses, dan peserta.
- Portal siswa untuk mengikuti ujian.
- Penyimpanan jawaban dengan dukungan saat koneksi tidak stabil.
- Pengawasan, catatan kejadian, koreksi esai, dan laporan nilai.
- Hak akses berbeda untuk admin, operator, guru, pengawas, kepala sekolah, dan siswa.

Aplikasi menggunakan pendekatan modular agar setiap bagian mudah dikembangkan dan dirawat.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Backend | Laravel 13, PHP 8.3+ |
| Antarmuka | React 19, TypeScript, Inertia v3 |
| Tampilan | CoreUI React v5 |
| Database | SQLite untuk pengembangan, MySQL/MariaDB untuk produksi |
| Dokumen | PHPSpreadsheet untuk `.xlsx`, PHPWord untuk `.docx` |
| Pengujian | Pest |

## Persyaratan

- PHP >= 8.3 dengan ekstensi `zip`, `xml`, `xmlreader`, `dom`, `mbstring`, `fileinfo`, `gd`, dan `pdo_sqlite` atau `pdo_mysql`.
- Composer 2.x.
- Node.js >= 20 dan npm.
- Git.

## Instalasi lokal

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
npm run build
php artisan serve
```

Buka aplikasi di `http://localhost:8000`.

Untuk pengembangan dengan hot reload:

```bash
composer run dev
```

> Pada Windows, gunakan `copy .env.example .env` jika `cp` tidak tersedia.

## Akun demo

Data demo dibuat oleh `DatabaseSeeder` dan hanya untuk pengembangan lokal.

| Peran | Akun |
| --- | --- |
| Administrator | `admin@cbt-demo.sch.id` / `password123` |
| Operator | `operator@cbt-demo.sch.id` / `password123` |
| Guru | `guru@cbt-demo.sch.id` / `password123` |
| Pengawas | `pengawas@cbt-demo.sch.id` / `password123` |
| Kepala Sekolah | `kepsek@cbt-demo.sch.id` / `password123` |
| Siswa | NIS `2026001` / kode ujian `UJIAN1` |

Jangan gunakan kredensial demo untuk lingkungan produksi.

## Alur utama

### Siswa

1. Buka halaman utama.
2. Masukkan NIS dan kode ujian dari pengawas.
3. Periksa identitas dan informasi ujian.
4. Mulai ujian.
5. Jawaban tersimpan otomatis dan dapat dilanjutkan saat koneksi kembali.
6. Periksa jawaban lalu kumpulkan ujian.

### Guru dan admin

1. Masuk melalui `/admin`.
2. Siapkan data sekolah dan mata pelajaran.
3. Buat bank soal atau impor dokumen.
4. Periksa hasil impor sebelum menyimpan soal.
5. Buat ujian dan pilih soal.
6. Atur sesi, ruang, pengawas, dan peserta.
7. Periksa kesiapan lalu terbitkan ujian.
8. Koreksi jawaban dan terbitkan hasil.

## Perintah kualitas

```bash
php artisan test --compact
vendor/bin/pint --format agent
npm run types:check
npm run build
```

Perintah tambahan:

```bash
php artisan route:list --except-vendor
php artisan config:clear
php artisan migrate:fresh --seed
```

## Struktur penting

```text
app/
├── Modules/                  # Modul domain aplikasi
├── Http/                     # Middleware dan kebutuhan HTTP umum
└── Models/                   # Model umum aplikasi

resources/js/
├── app/                      # Layout dan navigasi
├── pages/                    # Halaman Inertia React
├── shared/                   # Komponen antarmuka yang dapat digunakan ulang
└── modules/                  # Fitur frontend khusus, seperti penyimpanan jawaban

routes/
├── web.php                   # Pintu masuk route web
└── web/                     # Route berdasarkan domain fitur

database/
├── migrations/
└── seeders/
```

## Dokumentasi

- [Indeks dokumentasi](docs/README.md)
- [Riset arsitektur](docs/architecture/ARCHITECTURE_RESEARCH.md)
- [Inventaris CoreUI](docs/architecture/COREUI_TEMPLATE_INVENTORY.md)
- [Panduan deployment shared hosting](docs/architecture/DEPLOYMENT_SHARED_HOSTING.md)
- [Backlog](tasks/BACKLOG.md)

## Keamanan

- Jangan commit `.env`, kredensial, token, atau file database lokal.
- Matikan `APP_DEBUG` di produksi.
- Ganti semua akun demo sebelum aplikasi digunakan di sekolah.
- Gunakan HTTPS di lingkungan produksi.
- Pastikan backup database dan file privat berjalan rutin.

## Lisensi

Kode aplikasi ini mengikuti lisensi proyek. Komponen CoreUI yang diadaptasi berasal dari template CoreUI berlisensi MIT.
