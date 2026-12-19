import {
    CCard,
    CCardBody,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { EmptyState } from '@/shared/ui/coreui/EmptyState';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';

interface IncidentsPageProps {
    incidents: {
        data: Array<{
            id: number;
            category: string;
            description: string;
            status: string;
            student: { name: string; nis: string } | null;
            session: { name: string; exam: { title: string } };
        }>;
    };
}

export default function IncidentsPage({ incidents }: IncidentsPageProps) {
    return (
        <DashboardLayout
            title="Catatan Kejadian"
            breadcrumbs={[
                { label: 'Pengawasan', href: '/proctoring' },
                { label: 'Catatan Kejadian' },
            ]}
        >
            <h1 className="h4 fw-bold mb-4">Riwayat Catatan Kejadian</h1>
            {incidents.data.length === 0 ? (
                <EmptyState
                    title="Belum ada catatan kejadian"
                    description="Seluruh permintaan bantuan siswa dan insiden pengawasan akan tampil di sini."
                />
            ) : (
                <CCard className="border-0 shadow-sm">
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>Ujian / Sesi</CTableHeaderCell>
                                    <CTableHeaderCell>Siswa</CTableHeaderCell>
                                    <CTableHeaderCell>Kategori</CTableHeaderCell>
                                    <CTableHeaderCell>Uraian</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {incidents.data.map((i) => (
                                    <CTableRow key={i.id}>
                                        <CTableDataCell>
                                            <div className="fw-medium">{i.session.exam.title}</div>
                                            <div className="small text-body-secondary">{i.session.name}</div>
                                        </CTableDataCell>
                                        <CTableDataCell>{i.student?.name ?? 'Umum'}</CTableDataCell>
                                        <CTableDataCell className="small">{i.category}</CTableDataCell>
                                        <CTableDataCell>{i.description}</CTableDataCell>
                                        <CTableDataCell><StatusBadge status={i.status} /></CTableDataCell>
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
