import { Link } from "@inertiajs/react";
import {
    CCard,
    CCardBody,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ReportsIndexProps {
    exams: Array<{
        id: number;
        uuid: string;
        title: string;
        status: string;
        candidates_count: number;
        attempts_count: number;
        subject: { name: string };
    }>;
}

export default function ReportsIndexPage({ exams }: ReportsIndexProps) {
    return (
        <DashboardLayout
            title="Nilai & Laporan"
            breadcrumbs={[{ label: "Nilai & Laporan" }]}
        >
            <h1 className="h4 fw-bold mb-1">Nilai &amp; Laporan Ujian</h1>
            <p className="text-body-secondary small mb-4">
                Lihat rekap nilai, ketuntasan, analisis butir soal, dan unduh
                file Excel.
            </p>
            {exams.length === 0 ? (
                <EmptyState
                    title="Belum ada laporan ujian"
                    description="Buat dan jalankan ujian untuk melihat rekap nilai dan statistik pelaksanaan."
                />
            ) : (
                <CCard className="border-0 shadow-sm">
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>Ujian</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Mata Pelajaran
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Peserta</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                    <CTableHeaderCell className="text-end">
                                        Aksi
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {exams.map((e) => (
                                    <CTableRow key={e.id}>
                                        <CTableDataCell className="fw-semibold">
                                            {e.title}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {e.subject.name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {e.attempts_count} /{" "}
                                            {e.candidates_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <StatusBadge status={e.status} />
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end d-flex gap-1 justify-content-end">
                                            <Link
                                                href={`/reports/exams/${e.uuid}`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Lihat Laporan
                                            </Link>
                                            <a
                                                href={`/reports/exams/${e.uuid}/export-xlsx`}
                                                className="btn btn-sm btn-outline-success"
                                            >
                                                Unduh Excel
                                            </a>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </CCardBody>
                </CCard>
            )}
        </DashboardLayout>
    );
}
