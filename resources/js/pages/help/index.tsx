import {
    CAccordion,
    CAccordionBody,
    CAccordionHeader,
    CAccordionItem,
    CCard,
    CCardBody,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';

export default function HelpPage() {
    return (
        <DashboardLayout
            title="Panduan Penggunaan"
            breadcrumbs={[{ label: 'Bantuan' }]}
        >
            <h1 className="h4 fw-bold mb-1">Pusat Bantuan CBT Sekolah</h1>
            <p className="text-body-secondary small mb-4">
                Panduan singkat berbahasa sederhana untuk guru, operator, dan
                pengawas.
            </p>

            <CCard className="border-0 shadow-sm">
                <CCardBody>
                    <CAccordion activeItemKey={1}>
                        <CAccordionItem itemKey={1}>
                            <CAccordionHeader>
                                Bagaimana cara mengunggah soal dari Word atau
                                Excel?
                            </CAccordionHeader>
                            <CAccordionBody>
                                Buka menu <strong>Unggah Soal</strong>, pilih
                                bank soal tujuan, unduh contoh file{' '}
                                <code>.xlsx</code> atau <code>.docx</code>, lalu
                                unggah dokumen Anda. Semua hasil pembacaan akan
                                masuk ke halaman pemeriksaan (preview) terlebih
                                dahulu. Sistem tidak pernah menebak kunci
                                jawaban — Anda tetap memeriksa dan mengonfirmasi
                                sebelum soal disimpan.
                            </CAccordionBody>
                        </CAccordionItem>
                        <CAccordionItem itemKey={2}>
                            <CAccordionHeader>
                                Bagaimana langkah membuat dan menerbitkan ujian?
                            </CAccordionHeader>
                            <CAccordionBody>
                                Buka <strong>Ujian &amp; Jadwal</strong>, buat
                                draft ujian, pilih soal dari bank soal, buat
                                sesi/gelombang beserta kode akses, tambahkan
                                peserta per kelas, lalu periksa indikator
                                kesiapan. Setelah semua tanda centang hijau,
                                tekan <strong>Terbitkan Ujian</strong>.
                            </CAccordionBody>
                        </CAccordionItem>
                        <CAccordionItem itemKey={3}>
                            <CAccordionHeader>
                                Apa yang terjadi jika koneksi internet siswa
                                terputus saat ujian?
                            </CAccordionHeader>
                            <CAccordionBody>
                                Pengerjaan siswa tidak otomatis dibatalkan.
                                Jawaban yang belum sempat diterima server akan
                                disimpan sementara di perangkat siswa dan status
                                layar secara jujur menampilkan{' '}
                                <em>Koneksi terputus</em>. Begitu jaringan pulih,
                                aplikasi mengirim ulang jawaban otomatis dan
                                baru menampilkan <strong>Tersimpan</strong>{' '}
                                setelah server mengonfirmasi.
                            </CAccordionBody>
                        </CAccordionItem>
                        <CAccordionItem itemKey={4}>
                            <CAccordionHeader>
                                Kapan siswa dapat melihat nilai ujian?
                            </CAccordionHeader>
                            <CAccordionBody>
                                Siswa tidak pernah dapat melihat kunci jawaban
                                maupun nilai sementara selama ujian berlangsung.
                                Nilai hanya muncul di portal siswa setelah guru
                                atau admin menekan{' '}
                                <strong>Terbitkan Nilai</strong> di menu Koreksi
                                Jawaban.
                            </CAccordionBody>
                        </CAccordionItem>
                    </CAccordion>
                </CCardBody>
            </CCard>
        </DashboardLayout>
    );
}
