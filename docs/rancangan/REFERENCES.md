# REFERENCES — CBT Sekolah

Daftar ini menggabungkan referensi standar, dokumentasi resmi, penelitian, dan sumber terbuka yang digunakan sebagai dasar rancangan PRD/SRS. Periksa kembali versi dokumentasi dan ketersediaan URL pada saat implementasi karena versi framework dan dokumentasi dapat berubah.

## A. Standar dan pedoman

1. ISO. **ISO 9241-210:2019 — Human-centred design for interactive systems.** https://www.iso.org/standard/9241-210
2. ISO. **ISO/IEC 25010:2023 — Product quality model.** https://www.iso.org/standard/78176.html
3. ISO/IEC/IEEE. **29148 — Requirements Engineering.** https://standards.ieee.org/ieee/29148/6937/
4. W3C. **Web Content Accessibility Guidelines (WCAG) 2.2.** https://www.w3.org/TR/WCAG22/
5. OWASP. **Application Security Verification Standard (ASVS) 5.0.** https://asvs.owasp.org/
6. OWASP. **File Upload Cheat Sheet.** https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
7. Republik Indonesia. **Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.** https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022

## B. Dokumentasi framework dan library

1. Laravel. **Deployment — Laravel 13.x.** https://laravel.com/docs/13.x/deployment
2. Laravel. **Sanctum — Laravel 13.x.** https://laravel.com/docs/13.x/sanctum
3. Laravel. **Queues — Laravel 13.x.** https://laravel.com/docs/13.x/queues
4. Laravel. **Rate Limiting — Laravel 13.x.** https://laravel.com/docs/13.x/rate-limiting
5. Laravel. **Task Scheduling — Laravel 13.x.** https://laravel.com/docs/13.x/scheduling
6. Vite. **Building for Production.** https://vite.dev/guide/build
7. PHPWord. **Introduction and supported document formats.** https://phpword.readthedocs.io/en/stable/intro.html
8. PhpSpreadsheet. **Documentation and supported file formats.** https://phpspreadsheet.readthedocs.io/en/master/
9. CloudLinux. **LVE Limits.** https://docs.cloudlinux.com/cloudlinuxos/limits/
10. Moodle Docs. **Import questions.** https://docs.moodle.org/500/en/Import_questions
11. Moodle Docs. **Quiz settings.** https://docs.moodle.org/503/en/mod/quiz/mod
12. Moodle Docs. **Quiz reports.** https://docs.moodle.org/503/en/Quiz_reports
13. Moodle Docs. **Word table format plugin.** https://docs.moodle.org/501/en/Word_table_format

## C. Penelitian dan studi terkait

1. Yanti, R. N., & Indriyanti, A. D. (2023). **Usability Evaluation of CBT Systems Using SERVQUAL, Gap Analysis, and IPA Models (Case Study: SMA Dr. Soetomo Surabaya).** JEISBI. https://doi.org/10.26740/jeisbi.v4i4.55855
2. Anang, Y., Utama, R. J. Y., Takahashi, M., & Watanabe, Y. (2022). **An Improvement of Computer Based Test System Based on TCExam for Usage with A Large Number of Concurrent Users.** EMITTER International Journal of Engineering Technology, 10(1). https://doi.org/10.24003/emitter.v10i1.667
3. Yılmaz Kaya, B., Kaya, G., & Dağdeviren, M. (2014). **A Sample Application of Web Based Examination System for Distance and Formal Education.** Procedia - Social and Behavioral Sciences. https://doi.org/10.1016/j.sbspro.2014.05.234
4. **Perancangan UI/UX Aplikasi Computer Based Test (CBT) Berbasis Website Menggunakan Metode Goal-Directed Design.** Repository Universitas Negeri Jakarta. https://repository.unj.ac.id/56713/
5. **Evaluating Learning Management System Usability for In-Service STEM Teacher Training.** Jurnal Penelitian Kebijakan Pendidikan, Kemendikdasmen. https://jpkp.kemendikdasmen.go.id/index.php/litjak/article/view/1390

## D. Cara menggunakan referensi

- Standar rekayasa kebutuhan digunakan sebagai pedoman penulisan requirement dan traceability, bukan klaim sertifikasi.
- WCAG digunakan sebagai target aksesibilitas antarmuka.
- OWASP digunakan sebagai checklist keamanan aplikasi dan upload file.
- Dokumentasi Laravel/Vite/library digunakan untuk memverifikasi cara implementasi sesuai versi yang benar-benar dipakai.
- Moodle dipakai sebagai referensi pola fitur kuis dan impor soal; bukan berarti sistem harus menyalin seluruh desain Moodle.
- Penelitian CBT dipakai untuk memahami risiko operasional, performa, serta usability dalam konteks pendidikan; hasil penelitian tidak boleh dianggap sebagai jaminan performa produk ini.

## E. Catatan validitas

Sebelum implementasi produksi:

1. Verifikasi semua URL dan versi dokumentasi.
2. Pastikan setiap library masih mendukung versi PHP/Laravel yang dipakai.
3. Baca lisensi library dan dependency.
4. Catat tanggal akses pada dokumen riset final jika dipakai untuk laporan akademik.
5. Uji hasil implementasi di lingkungan nyata; dokumentasi vendor tidak menggantikan pengujian.
