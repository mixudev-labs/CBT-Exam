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
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';

interface AuditLogsProps {
    logs: {
        data: Array<{
            id: number;
            action: string;
            description: string | null;
            actor_role: string | null;
            ip_address: string | null;
            created_at: string;
            actor: { name: string } | null;
        }>;
    };
}

export default function AuditLogsPage({ logs }: AuditLogsProps) {
    return (
        <DashboardLayout
            title="Riwayat Aktivitas"
            breadcrumbs={[{ label: 'Riwayat Aktivitas' }]}
        >
            <h1 className="h4 fw-bold mb-1">Riwayat Aktivitas (Audit Log)</h1>
            <p className="text-body-secondary small mb-4">
                Catatan perubahan penting seperti login, penerbitan ujian,
                perubahan kode akses, tambahan waktu, dan publikasi nilai.
            </p>
            <CCard className="border-0 shadow-sm">
                <CCardBody>
                    <CTable hover responsive className="align-middle mb-0 small">
                        <CTableHead>
                            <CTableRow>
                                <CTableHeaderCell>Waktu</CTableHeaderCell>
                                <CTableHeaderCell>Aktor</CTableHeaderCell>
                                <CTableHeaderCell>Aksi</CTableHeaderCell>
                                <CTableHeaderCell>Keterangan</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {logs.data.map((log) => (
                                <CTableRow key={log.id}>
                                    <CTableDataCell className="text-nowrap">
                                        {new Date(log.created_at).toLocaleString('id-ID')}
                                    </CTableDataCell>
                                    <CTableDataCell>
                                        {log.actor?.name ?? 'Sistem'}{' '}
                                        {log.actor_role && (
                                            <span className="text-body-secondary">
                                                ({log.actor_role})
                                            </span>
                                        )}
                                    </CTableDataCell>
                                    <CTableDataCell>
                                        <CBadge color="secondary">{log.action}</CBadge>
                                    </CTableDataCell>
                                    <CTableDataCell>{log.description ?? '-'}</CTableDataCell>
                                </CTableRow>
                            ))}
                        </CTableBody>
                    </CTable>
                </CCardBody>
            </CCard>
        </DashboardLayout>
    );
}
