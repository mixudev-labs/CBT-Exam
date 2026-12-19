import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';

interface ReportShowProps {
    exam: {
        id: number;
        title: string;
        subject_name: string | null;
        academic_year: string | null;
        passing_score: number;
        duration_minutes: number;
        status: string;
        results_published_at: string | null;
        publisher_name: string | null;
    };
    summary: {
        total_candidates: number;
        submitted_count: number;
        average_score: number | null;
        median_score: number | null;
        min_score: number | null;
        max_score: number | null;
        passed_count: number;
        pass_rate: number | null;
    };
    rows: Array<{
        nis: string;
        name: string;
        class_name: string;
        attendance_status: string;
        attempt_status: string;
        objective_score: number | null;
        essay_score: number | null;
        final_score_100: number | null;
        passed: boolean | null;
    }>;
    item_stats: Array<{
        order_number: number;
        question_type: string;
        stem_excerpt: string;
        responses: number;
        correct_count: number;
        facility_index: number | null;
        indicator_label: string;
    }>;
    incidents_count: number;
}

export default function ReportShowPage({
    exam,
    summary,
    rows,
    item_stats,
    incidents_count,
}: ReportShowProps) {
    return (
        <DashboardLayout
            title={`Laporan — ${exam.title}`}
            breadcrumbs={[
                { label: 'Nilai & Laporan', href: '/reports' },
                { label: exam.title },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4 no-print">
                <div>
                    <span className="small text-primary fw-semibold">
                        {exam.subject_name} · KKM {exam.passing_score}
                    </span>
                    <h1 className="h4 fw-bold mb-1">{exam.title}</h1>
                </div>
                <div className="d-flex gap-2">
                    <CButton color="secondary" variant="outline" onClick={() => window.print()}>
                        Cetak / Simpan PDF
                    </CButton>
                    <a
                        href={`/reports/exams/${exam.id}/export-xlsx`}
                        className="btn btn-success"
                    >
                        Unduh Rekap Excel (.xlsx)
                    </a>
                </div>
            </div>

            <CRow className="g-3 mb-4">
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Mengumpulkan</div>
                        <div className="fs-4 fw-bold">
                            {summary.submitted_count} / {summary.total_candidates}
                        </div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Rata-rata</div>
                        <div className="fs-4 fw-bold text-primary">
                            {summary.average_score ?? '-'}
                        </div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Ketuntasan</div>
                        <div className="fs-4 fw-bold text-success">
                            {summary.pass_rate !== null ? `${summary.pass_rate}%` : '-'}
                        </div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Catatan Kejadian</div>
                        <div className="fs-4 fw-bold">{incidents_count}</div>
                    </CCard>
                </CCol>
            </CRow>

            <CCard className="border-0 shadow-sm mb-4">
                <CCardHeader className="bg-transparent fw-semibold">
                    Rekap Nilai Peserta
                </CCardHeader>
                <CCardBody>
                    <CTable hover responsive className="align-middle mb-0">
                        <CTableHead>
                            <CTableRow>
                                <CTableHeaderCell>NIS</CTableHeaderCell>
                                <CTableHeaderCell>Nama Siswa</CTableHeaderCell>
                                <CTableHeaderCell>Kelas</CTableHeaderCell>
                                <CTableHeaderCell>Status</CTableHeaderCell>
                                <CTableHeaderCell>Objektif</CTableHeaderCell>
                                <CTableHeaderCell>Esai</CTableHeaderCell>
                                <CTableHeaderCell>Nilai Akhir</CTableHeaderCell>
                                <CTableHeaderCell>Keterangan</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {rows.map((r) => (
                                <CTableRow key={r.nis}>
                                    <CTableDataCell>{r.nis}</CTableDataCell>
                                    <CTableDataCell className="fw-medium">{r.name}</CTableDataCell>
                                    <CTableDataCell>{r.class_name}</CTableDataCell>
                                    <CTableDataCell><StatusBadge status={r.attempt_status} /></CTableDataCell>
                                    <CTableDataCell>{r.objective_score ?? '-'}</CTableDataCell>
                                    <CTableDataCell>{r.essay_score ?? '-'}</CTableDataCell>
                                    <CTableDataCell className="fw-bold">{r.final_score_100 ?? '-'}</CTableDataCell>
                                    <CTableDataCell>
                                        {r.passed === null ? (
                                            <CBadge color="secondary">Belum Selesai</CBadge>
                                        ) : r.passed ? (
                                            <CBadge color="success">Tuntas</CBadge>
                                        ) : (
                                            <CBadge color="danger">Belum Tuntas</CBadge>
                                        )}
                                    </CTableDataCell>
                                </CTableRow>
                            ))}
                        </CTableBody>
                    </CTable>
                </CCardBody>
            </CCard>

            <CCard className="border-0 shadow-sm">
                <CCardHeader className="bg-transparent fw-semibold">
                    Analisis Butir Soal Sederhana (Indikator Awal)
                </CCardHeader>
                <CCardBody>
                    <CTable responsive className="align-middle mb-0">
                        <CTableHead>
                            <CTableRow>
                                <CTableHeaderCell>No</CTableHeaderCell>
                                <CTableHeaderCell>Ringkasan Soal</CTableHeaderCell>
                                <CTableHeaderCell>Dijawab</CTableHeaderCell>
                                <CTableHeaderCell>Benar</CTableHeaderCell>
                                <CTableHeaderCell>Indikator</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {item_stats.map((it) => (
                                <CTableRow key={it.order_number}>
                                    <CTableDataCell>{it.order_number}</CTableDataCell>
                                    <CTableDataCell className="small">{it.stem_excerpt}</CTableDataCell>
                                    <CTableDataCell>{it.responses}</CTableDataCell>
                                    <CTableDataCell>{it.correct_count}</CTableDataCell>
                                    <CTableDataCell>
                                        <CBadge color="info">{it.indicator_label}</CBadge>
                                    </CTableDataCell>
                                </CTableRow>
                            ))}
                        </CTableBody>
                    </CTable>
                </CCardBody>
            </CCard>
        </DashboardLayout>
    );
}
