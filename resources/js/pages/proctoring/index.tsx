import { Link } from "@inertiajs/react";
import {
    CBadge,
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

interface ProctoringIndexProps {
    sessions: Array<{
        id: number;
        uuid: string;
        name: string;
        access_code: string;
        starts_at: string;
        ends_at: string;
        candidates_count: number;
        incidents_count: number;
        exam: { title: string; subject: { name: string } };
        room: { name: string } | null;
    }>;
}

export default function ProctoringIndex({ sessions }: ProctoringIndexProps) {
    return (
        <DashboardLayout
            title="Pengawasan Ujian"
            breadcrumbs={[{ label: "Pengawasan Ujian" }]}
        >
            <h1 className="h4 fw-bold mb-1">Pengawasan Ujian</h1>
            <p className="text-body-secondary small mb-4">
                Pantau peserta, catat kehadiran, dan tangani permintaan bantuan
                atau kendala di ruang ujian.
            </p>

            {sessions.length === 0 ? (
                <EmptyState
                    title="Belum ada sesi yang ditugaskan"
                    description="Operator atau administrator perlu menugaskan sesi ujian kepada Anda terlebih dahulu."
                />
            ) : (
                <CCard className="border-0 shadow-sm">
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>
                                        Ujian &amp; Sesi
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Ruang</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Kode Akses
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Peserta</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Catatan Kejadian
                                    </CTableHeaderCell>
                                    <CTableHeaderCell className="text-end">
                                        Aksi
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {sessions.map((s) => (
                                    <CTableRow key={s.id}>
                                        <CTableDataCell>
                                            <div className="fw-semibold">
                                                {s.exam.title}
                                            </div>
                                            <div className="small text-body-secondary">
                                                {s.name} · {s.exam.subject.name}
                                            </div>
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {s.room?.name ?? "-"}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge color="dark">
                                                {s.access_code}
                                            </CBadge>
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {s.candidates_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {s.incidents_count > 0 ? (
                                                <CBadge color="warning">
                                                    {s.incidents_count}
                                                </CBadge>
                                            ) : (
                                                "0"
                                            )}
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end">
                                            <Link
                                                href={`/proctoring/sessions/${s.uuid}`}
                                                className="btn btn-sm btn-primary"
                                            >
                                                Pantau Sesi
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
