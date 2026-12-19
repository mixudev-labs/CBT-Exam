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

interface GradingIndexProps {
    exams: Array<{
        id: number;
        uuid: string;
        title: string;
        status: string;
        attempts_count: number;
        candidates_count: number;
        subject: { name: string };
    }>;
}

export default function GradingIndex({ exams }: GradingIndexProps) {
    return (
        <DashboardLayout
            title="Koreksi Jawaban"
            breadcrumbs={[{ label: "Koreksi Jawaban" }]}
        >
            <h1 className="h4 fw-bold mb-1">
                Koreksi Jawaban &amp; Publikasi Nilai
            </h1>
            <p className="text-body-secondary small mb-4">
                Soal objektif dikoreksi otomatis. Guru memeriksa jawaban esai
                lalu menerbitkan nilai agar terlihat siswa.
            </p>
            {exams.length === 0 ? (
                <EmptyState
                    title="Belum ada ujian untuk dikoreksi"
                    description="Setelah siswa mengumpulkan ujian, daftar koreksi akan muncul di halaman ini."
                />
            ) : (
                <CCard className="border-0 shadow-sm">
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>
                                        Judul Ujian
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Mata Pelajaran
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Pengerjaan
                                    </CTableHeaderCell>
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
                                        <CTableDataCell className="text-end">
                                            <Link
                                                href={`/grading/exams/${e.uuid}`}
                                                className="btn btn-sm btn-primary"
                                            >
                                                Periksa Jawaban
                                            </Link>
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
