# CoreUI Template Inventory

**Path absolut sumber:** `D:\WEBSITE\LARAVEL\UJIAN-CBT-v1\coreui-react-v1.0.1`  
**Path relatif sumber:** `coreui-react-v1.0.1/` (salinan identik juga ada di `docs/coreui-react-v1.0.1/`, tidak diubah)  
**Nama paket:** `@coreui/coreui-free-react-admin-template` v5.7.0  
**Lisensi:** MIT License (`coreui-react-v1.0.1/LICENSE` — Copyright © 2026 creativeLabs Łukasz Holeczek). **Tidak ditemukan komponen CoreUI PRO berbayar.**

## 1. Inventaris Teknis

| Area | Temuan Audit | Keputusan Integrasi |
|---|---|---|
| Build/tooling | Vite ^8.3.0, `@vitejs/plugin-react` ^6.1.1, `sass` ^1.105.0, ESLint 9, Prettier 3 | Proyek CBT sudah memakai Vite+ 8.3 & React 19. Hanya menambahkan `sass` sebagai devDependency. Tidak memakai config build kedua. |
| Dependency inti UI | `@coreui/coreui` ^5.9.0, `@coreui/react` ^5.13.0, `@coreui/icons` ^3.1.0, `@coreui/icons-react` ^2.3.0, `@popperjs/core` ^2.11.8, `simplebar-react` ^3.3.2 | Dipasang di `package.json` root proyek CBT. |
| Dependency state/router template | `redux` 5.0.1, `react-redux` ^9.3.0, `react-router-dom` ^7.18.4, `prop-types` ^15.8.1, `core-js` ^3.50.0 | **Tidak dipasang.** Digantikan React Context (`SidebarProvider`) untuk state sidebar, Inertia v3 `<Link>` untuk navigasi, dan TypeScript strict untuk validasi props. |
| Dependency chart demo | `chart.js`, `@coreui/chartjs`, `@coreui/react-chartjs` | **Ditunda (P1).** Dashboard MVP guru/operator/pengawas berfokus pada tindakan berikutnya sesuai `UI_UX_GUIDELINES.md`. |
| Layout | `DefaultLayout.jsx`, `AppSidebar.jsx`, `AppSidebarNav.jsx`, `AppHeader.jsx`, `AppHeaderDropdown.jsx`, `AppBreadcrumb.jsx`, `AppFooter.jsx` | Diport ke TypeScript di `resources/js/app/layouts/` dan `resources/js/shared/ui/coreui/`. |
| Komponen UI generik | Button, Card, Table, Form, Select, Check/Radio, Modal, Dropdown, Tabs, Alert, Badge, Toast, Spinner, Placeholder, Progress, Pagination, Breadcrumb, ListGroup, Accordion | Digunakan langsung dari `@coreui/react` dan dibungkus helper tipis CBT bila berulang. |
| Styles | `src/scss/style.scss`, `src/scss/vendors/simplebar.scss` | Diadaptasi ke `resources/scss/cbt-coreui.scss` dengan token warna teacher-first (aksen teal `#0f766e`). |
| Assets | Brand SVG CoreUI, avatars demo (`1.jpg`–`9.jpg`), gambar framework demo (`angular.jpg`, `react.jpg`, `vue.jpg`) | **Tidak disalin.** Diganti dengan identitas CBT Sekolah (`CbtBrandMark` SVG) dan avatar inisial pengguna. |
| Halaman demo | `views/components/*`, `views/forms/*`, `views/icons/*`, `views/charts/*`, `views/widgets/*`, `views/dashboard/MainChart.jsx` | **Tidak disalin.** Dihindari agar bundle ramping dan tidak menampilkan menu/statistik palsu. |
| Lisensi | `LICENSE` (MIT) | Disalin ke `resources/js/shared/ui/coreui/LICENSE-COREUI.txt` untuk menjaga atribusi wajib. |

## 2. Matriks Pemetaan ke Kebutuhan CBT

| Komponen Template | Penggunaan pada CBT Sekolah | Peran |
|---|---|---|
| `DefaultLayout` (`CSidebar` + `CHeader` + `CFooter`) | Shell utama dashboard administrasi (`DashboardLayout.tsx`) | Admin, Operator, Guru, Pengawas, Kepala Sekolah |
| `AppSidebar` + `AppSidebarNav` | Menu dinamis berbasis `role` & `permissions` dari server | Semua peran staf |
| `AppHeader` + `AppHeaderDropdown` | Judul/breadcrumb, info semester aktif, toggle tema terang/gelap, profil & logout | Semua peran staf |
| `CCard`, `CAlert`, `CBadge`, `CButton` | Ringkasan tindakan cepat, status kesiapan, status impor, status ujian | Semua peran staf |
| `CTable`, `CPagination`, `CFormInput`, `CFormSelect` | Data sekolah, bank soal, daftar peserta, koreksi, rekap nilai | Admin, Operator, Guru, Pengawas, Kepsek |
| `CModal` | Konfirmasi publish ujian, konfirmasi hapus/arsip, catatan insiden | Admin, Operator, Guru, Pengawas |
| Halaman Login CoreUI (`CCardGroup` / split card) | Form login staf & login peserta (NIS + kode ujian) | Semua pengguna |
| `exam-runner` | **Tidak memakai sidebar dashboard CoreUI.** Memakai `ExamFocusLayout.tsx` (header fokus timer + koneksi + status simpan). | Siswa |
