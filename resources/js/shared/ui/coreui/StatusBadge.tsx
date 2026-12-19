import { CBadge } from '@coreui/react';

export type CbtStatusColor =
    | 'primary'
    | 'secondary'
    | 'success'
    | 'danger'
    | 'warning'
    | 'info'
    | 'dark'
    | 'light';

const STATUS_MAP: Record<string, { label: string; color: CbtStatusColor }> = {
    draft: { label: 'Draft', color: 'secondary' },
    review: { label: 'Perlu Ditinjau', color: 'warning' },
    scheduled: { label: 'Terjadwal', color: 'info' },
    published: { label: 'Terbit', color: 'primary' },
    open: { label: 'Sedang Berjalan', color: 'success' },
    closed: { label: 'Ditutup', color: 'dark' },
    grading: { label: 'Sedang Dikoreksi', color: 'warning' },
    results_published: { label: 'Nilai Diterbitkan', color: 'success' },
    archived: { label: 'Arsip', color: 'secondary' },
    active: { label: 'Aktif', color: 'success' },
    inactive: { label: 'Nonaktif', color: 'secondary' },
    valid: { label: 'Siap Disimpan', color: 'success' },
    needs_review: { label: 'Perlu Diperiksa', color: 'warning' },
    failed: { label: 'Gagal Dibaca', color: 'danger' },
    ready: { label: 'Belum Mulai', color: 'secondary' },
    in_progress: { label: 'Sedang Mengerjakan', color: 'primary' },
    submitted: { label: 'Selesai', color: 'success' },
    auto_submitted: { label: 'Selesai Otomatis', color: 'info' },
    invalidated: { label: 'Dibatalkan', color: 'danger' },
    present: { label: 'Hadir', color: 'success' },
    absent: { label: 'Tidak Hadir', color: 'danger' },
    excused: { label: 'Izin', color: 'warning' },
    pending: { label: 'Menunggu', color: 'warning' },
    in_handling: { label: 'Ditangani', color: 'info' },
    resolved: { label: 'Selesai', color: 'success' },
    confirmed: { label: 'Tersimpan', color: 'success' },
};

export function StatusBadge({
    status,
    label,
}: {
    status: string;
    label?: string;
}) {
    const entry = STATUS_MAP[status.toLowerCase()] ?? {
        label: status,
        color: 'secondary' as CbtStatusColor,
    };

    return (
        <CBadge color={entry.color} shape="rounded-pill" className="px-2 py-1">
            {label ?? entry.label}
        </CBadge>
    );
}
