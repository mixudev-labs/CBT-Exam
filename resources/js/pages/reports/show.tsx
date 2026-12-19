import { useMemo, useState } from "react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CFormInput,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ReportShowProps {
    exam: {
        id: number;
        uuid: string;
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
    const [search, setSearch] = useState("");
    const visibleRows = useMemo(
        () =>
            rows.filter((row) =>
                `${row.nis} ${row.name} ${row.class_name}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
            ),
        [rows, search],
    );

    return (
        <DashboardLayout
            title={`Laporan — ${exam.title}`}
            breadcrumbs={[
                { label: "Nilai & Laporan", href: "/reports" },
                { label: exam.title },
            ]}
        >
            <div className="cbt-report-shell">
                <div className="cbt-report-heading no-print">
                    <div>
                        <span className="text-primary text-uppercase small fw-semibold">
                            LAPORAN UJIAN
                        </span>
                        <h1 className="h3 fw-bold mb-1">{exam.title}</h1>
                        <p className="text-body-secondary mb-0">
                            {exam.subject_name ?? "Mata pelajaran"} ·{" "}
                            {exam.academic_year ?? "Tahun ajaran"} · KKM{" "}
                            {exam.passing_score}
                        </p>
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                        <CButton
                            size="sm"
                            color="secondary"
                            variant="outline"
                            onClick={() => window.print()}
                        >
                            Cetak / PDF
                        </CButton>
                        <a
                            href={`/reports/exams/${exam.uuid}/export-xlsx`}
                            className="btn btn-sm cbt-report-export-button"
                        >
                            Unduh Excel
                        </a>
                    </div>
                </div>

                <CRow className="g-2 mb-4">
                    <CCol xs={6} md={3}>
                        <div className="cbt-report-stat">
                            <span>Peserta</span>
                            <strong>
                                {summary.submitted_count}/
                                {summary.total_candidates}
                            </strong>
                            <small>mengumpulkan</small>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-report-stat is-primary">
                            <span>Rata-rata</span>
                            <strong>{summary.average_score ?? "-"}</strong>
                            <small>nilai akhir</small>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-report-stat is-success">
                            <span>Ketuntasan</span>
                            <strong>
                                {summary.pass_rate !== null
                                    ? `${summary.pass_rate}%`
                                    : "-"}
                            </strong>
                            <small>{summary.passed_count} siswa tuntas</small>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-report-stat is-warning">
                            <span>Catatan</span>
                            <strong>{incidents_count}</strong>
                            <small>kejadian tercatat</small>
                        </div>
                    </CCol>
                </CRow>

                <CCard className="cbt-report-card mb-4">
                    <CCardHeader className="cbt-report-card-header">
                        <div>
                            <strong>Rekap nilai peserta</strong>
                            <small>
                                Gunakan pencarian untuk menemukan siswa.
                            </small>
                        </div>
                        <CFormInput
                            size="sm"
                            className="cbt-report-search"
                            placeholder="Cari nama, NIS, atau kelas..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </CCardHeader>
                    <CCardBody className="p-0">
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>NIS</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Nama siswa
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Kelas</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Objektif
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Esai</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Nilai akhir
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Keterangan
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {visibleRows.map((row) => (
                                    <CTableRow key={row.nis}>
                                        <CTableDataCell>
                                            {row.nis}
                                        </CTableDataCell>
                                        <CTableDataCell className="fw-semibold">
                                            {row.name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {row.class_name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <StatusBadge
                                                status={row.attempt_status}
                                            />
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {row.objective_score ?? "-"}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {row.essay_score ?? "-"}
                                        </CTableDataCell>
                                        <CTableDataCell className="fw-bold text-primary">
                                            {row.final_score_100 ?? "-"}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {row.passed === null ? (
                                                <CBadge color="secondary">
                                                    Belum selesai
                                                </CBadge>
                                            ) : row.passed ? (
                                                <CBadge color="success">
                                                    Tuntas
                                                </CBadge>
                                            ) : (
                                                <CBadge color="danger">
                                                    Belum tuntas
                                                </CBadge>
                                            )}
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </CCardBody>
                </CCard>

                <CCard className="cbt-report-card">
                    <CCardHeader className="cbt-report-card-header">
                        <div>
                            <strong>Analisis butir soal</strong>
                            <small>
                                Ringkasan awal untuk membantu guru meninjau
                                tingkat kesulitan soal.
                            </small>
                        </div>
                    </CCardHeader>
                    <CCardBody className="p-0">
                        <CTable responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>No</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Ringkasan soal
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Dijawab</CTableHeaderCell>
                                    <CTableHeaderCell>Benar</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Indikator
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {item_stats.map((item) => (
                                    <CTableRow key={item.order_number}>
                                        <CTableDataCell className="fw-semibold">
                                            {item.order_number}
                                        </CTableDataCell>
                                        <CTableDataCell className="small">
                                            {item.stem_excerpt}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {item.responses}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {item.correct_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge color="info">
                                                {item.indicator_label}
                                            </CBadge>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </CCardBody>
                </CCard>
            </div>
        </DashboardLayout>
    );
}
