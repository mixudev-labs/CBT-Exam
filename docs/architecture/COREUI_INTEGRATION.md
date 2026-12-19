# CoreUI Integration Plan — CBT Sekolah

## 1. Prinsip Integrasi
- **Mandiri penuh:** Zero runtime import atau symlink ke folder `coreui-react-v1.0.1/`.
- **Lisensi bersih:** File `LICENSE` (MIT) dari `coreui-react-v1.0.1/` disalin ke `resources/js/shared/ui/coreui/LICENSE-COREUI.txt`.
- **Teacher-first:** Tidak ada halaman demo, chart palsu, atau menu CoreUI template yang tampil ke pengguna.
- **Role-based navigation:** Konfigurasi menu tersentral di `resources/js/app/navigation/roleNavigation.ts` dan disaring sesuai `auth.user.role` dari backend.
- **Single CSS design system:** `resources/scss/cbt-coreui.scss` mengimpor CoreUI SCSS (dengan `$primary: #0f766e` teal yang tenang, kontras WCAG AA) + `simplebar-react` + styling fokus `exam-runner`. Tidak mencampur preflight Tailwind yang dapat merusak komponen Bootstrap/CoreUI.

## 2. Struktur Hasil Porting

```text
resources/
  scss/
    cbt-coreui.scss                 # Adaptasi dari coreui-react-v1.0.1/src/scss/style.scss
  js/
    app/
      layouts/
        DashboardLayout.tsx         # Shell CoreUI untuk Admin/Operator/Guru/Pengawas/Kepsek
        ExamFocusLayout.tsx         # Shell fokus tanpa sidebar untuk siswa mengerjakan ujian
        AuthLayout.tsx              # Shell autentikasi staf & siswa
      navigation/
        roleNavigation.ts           # Daftar menu per role (Bahasa Indonesia, teacher-first)
      providers/
        SidebarContext.tsx          # Pengganti ringan Redux store CoreUI (show/unfoldable)
    shared/
      ui/
        coreui/
          LICENSE-COREUI.txt        # Salinan lisensi MIT resmi CoreUI
          AppSidebar.tsx            # Port TypeScript dari CoreUI AppSidebar.jsx
          AppSidebarNav.tsx         # Port TypeScript memakai Inertia <Link>
          AppHeader.tsx             # Port TypeScript tanpa search modal dummy/demo badge
          AppBreadcrumb.tsx         # Port TypeScript menerima items eksplisit
          AppFooter.tsx             # Footer CBT Sekolah dengan atribusi ringan
          CbtBrandMark.tsx          # Identitas SVG CBT Sekolah pengganti logo CoreUI
          EmptyState.tsx            # State kosong konsisten dengan CTA Bahasa Indonesia
          StatusBadge.tsx           # Badge status (teks + warna kontras jelas)
```

## 3. Quality Gate Integrasi
1. `coreui-react-v1.0.1/` tidak pernah dimodifikasi atau diimpor saat build/runtime.
2. `npm run types:check` dan `npm run build` lulus tanpa error SCSS/asset/TypeScript.
3. Navigasi role hanya menampilkan menu sesuai hak akses.
4. Layar pengerjaan siswa memakai `ExamFocusLayout` tanpa sidebar admin.
5. Semua teks antarmuka memakai Bahasa Indonesia sesuai `UI_UX_GUIDELINES.md`.
