# Deployment Guide — Shared Hosting (Apache/LiteSpeed)

## 1. Persyaratan Minimum Hosting
- PHP **8.3+** dengan ekstensi: `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `xmlreader`, `xmlwriter`, `dom`, `SimpleXML`, `ctype`, `json`, `bcmath`, `fileinfo`, `zip`, `gd`.
- MariaDB/MySQL dengan engine **InnoDB**.
- Document root domain/subdomain mengarah langsung ke folder **`public/`** Laravel.
- Node.js **tidak diperlukan** di server produksi (build dilakukan lokal/CI).

## 2. Langkah Build Lokal / CI
```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build
```
Hasil build statis React/CoreUI tersimpan di `public/build/` dengan filename fingerprint otomatis dari Vite.

## 3. Konfigurasi `.env` Produksi
```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://cbt.sekolah.sch.id
APP_LOCALE=id
APP_TIMEZONE=Asia/Jakarta

DB_CONNECTION=mysql
SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=local
```

## 4. Aturan Wajib Keamanan Produksi
- Pastikan `.env`, `vendor/`, `app/`, `storage/`, `database/`, dan `coreui-react-v1.0.1/` berada **di luar** document root (`public/`).
- Pada Cloudflare (opsional): bypass cache untuk `/api/*`, `/login`, `/logout`, `/student/*`, `/exam/*`, `/dashboard*`, dan halaman terautentikasi. Cache hanya `/build/*`.
- Jadwalkan Cron cPanel tiap 5 menit (opsional untuk auto-submit & pembersihan staging):
  ```bash
  php /home/USER/cbt/artisan schedule:run >> /dev/null 2>&1
  ```

## 5. Verifikasi Kapasitas (Wajib Sebelum Go-Live)
Target **1.000 siswa aktif** adalah **target kualifikasi**. Sebelum ujian besar:
1. Minta batas resmi provider (CPU, RAM, Entry Processes, I/O, IOPS, max DB connections).
2. Minta izin tertulis sebelum menjalankan uji beban JMeter.
3. Jalankan uji bertahap 100 → 250 → 500 → 750 → 1.000 VU.
4. Jika paket shared hosting tidak lulus target P95 < 2s / error 5xx < 1%, aktifkan pembagian **gelombang/sesi** atau migrasi ke **VPS** (Nginx + PHP-FPM + Redis).
