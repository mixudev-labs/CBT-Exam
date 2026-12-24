import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CForm,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';
import {
    formatShortDateTime,
    type ExamSessionItem,
} from '@/pages/exams/components/types';

interface ExamSessionsTabProps {
    examUuid: string;
    sessions: ExamSessionItem[];
    rooms: Array<{ id: number; name: string }>;
    proctors: Array<{ id: number; name: string }>;
}

export function ExamSessionsTab({
    examUuid,
    sessions,
    rooms,
    proctors,
}: ExamSessionsTabProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [rotateId, setRotateId] = useState<string | null>(null);

    const form = useForm({
        name: `Sesi ${sessions.length + 1}`,
        room_id: rooms[0]?.id ? String(rooms[0].id) : '',
        access_code: '',
        starts_at: new Date().toISOString().slice(0, 16),
        ends_at: new Date(Date.now() + 2 * 3600 * 1000)
            .toISOString()
            .slice(0, 16),
        proctor_user_id: proctors[0]?.id ? String(proctors[0].id) : '',
        is_active: true,
    });

    const openCreate = () => {
        setEditingId(null);
        form.setData({
            name: `Sesi ${sessions.length + 1}`,
            room_id: rooms[0]?.id ? String(rooms[0].id) : '',
            access_code: '',
            starts_at: new Date().toISOString().slice(0, 16),
            ends_at: new Date(Date.now() + 2 * 3600 * 1000)
                .toISOString()
                .slice(0, 16),
            proctor_user_id: proctors[0]?.id ? String(proctors[0].id) : '',
            is_active: true,
        });
        setModalOpen(true);
    };

    const openEdit = (session: ExamSessionItem) => {
        setEditingId(session.id);
        form.setData({
            name: session.name,
            room_id: session.room ? String(session.room.id) : '',
            access_code: session.access_code,
            starts_at: session.starts_at.slice(0, 16),
            ends_at: session.ends_at.slice(0, 16),
            proctor_user_id: session.proctor_assignments[0]?.proctor
                ? String(session.proctor_assignments[0].proctor.id)
                : '',
            is_active: session.is_active,
        });
        setModalOpen(true);
    };

    return (
        <>
            <CCard className="border-0 shadow-sm">
                <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div>
                        <div className="fw-semibold">Daftar sesi ujian</div>
                        <div className="small text-body-secondary">
                            Atur waktu, ruang, pengawas, dan status aktif sesi.
                        </div>
                    </div>
                    <CButton color="primary" size="sm" onClick={openCreate}>
                        + Tambah sesi
                    </CButton>
                </CCardHeader>
                <CCardBody>
                    {sessions.length === 0 ? (
                        <div className="border rounded-2 p-4 text-center text-body-secondary small">
                            Belum ada sesi ujian. Tambahkan minimal 1 sesi
                            sebelum mengatur peserta.
                        </div>
                    ) : (
                        <CTable responsive hover className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>Sesi</CTableHeaderCell>
                                    <CTableHeaderCell>Waktu</CTableHeaderCell>
                                    <CTableHeaderCell>Ruang</CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Pengawas
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Kode</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                    <CTableHeaderCell className="text-end">
                                        Aksi
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {sessions.map((s) => (
                                    <CTableRow key={s.id}>
                                        <CTableDataCell className="fw-semibold">
                                            {s.name}
                                        </CTableDataCell>
                                        <CTableDataCell className="small text-body-secondary text-nowrap">
                                            {formatShortDateTime(s.starts_at)} –{' '}
                                            {formatShortDateTime(s.ends_at)}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {s.room?.name ?? '-'}
                                        </CTableDataCell>
                                        <CTableDataCell className="small">
                                            {s.proctor_assignments[0]?.proctor
                                                .name ?? 'Belum dipilih'}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge color="dark">
                                                {s.access_code}
                                            </CBadge>
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge
                                                color={
                                                    s.is_active
                                                        ? 'success'
                                                        : 'secondary'
                                                }
                                            >
                                                {s.is_active
                                                    ? 'Aktif'
                                                    : 'Nonaktif'}
                                            </CBadge>
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end text-nowrap">
                                            <CButton
                                                size="sm"
                                                color="secondary"
                                                variant="outline"
                                                className="me-1"
                                                onClick={() =>
                                                    setRotateId(s.uuid)
                                                }
                                            >
                                                Ganti kode
                                            </CButton>
                                            <CButton
                                                size="sm"
                                                color="primary"
                                                variant="outline"
                                                onClick={() => openEdit(s)}
                                            >
                                                Ubah
                                            </CButton>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    )}
                </CCardBody>
            </CCard>

            <CModal visible={modalOpen} onClose={() => setModalOpen(false)}>
                <CForm
                    onSubmit={(e) => {
                        e.preventDefault();
                        const url = editingId
                            ? `/exams/${examUuid}/sessions/${editingId}`
                            : `/exams/${examUuid}/sessions`;
                        const submitFn = editingId ? form.put : form.post;
                        submitFn(url, {
                            preserveScroll: true,
                            onSuccess: () => setModalOpen(false),
                        });
                    }}
                >
                    <CModalHeader>
                        <CModalTitle>
                            {editingId
                                ? 'Ubah sesi ujian'
                                : 'Tambah sesi ujian'}
                        </CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        <CFormLabel>Nama sesi</CFormLabel>
                        <CFormInput
                            className="mb-3"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                        <CFormLabel>Ruang</CFormLabel>
                        <CFormSelect
                            className="mb-3"
                            value={form.data.room_id}
                            onChange={(e) =>
                                form.setData('room_id', e.target.value)
                            }
                        >
                            <option value="">Tanpa ruang khusus</option>
                            {rooms.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name}
                                </option>
                            ))}
                        </CFormSelect>
                        <CFormLabel>Pengawas</CFormLabel>
                        <CFormSelect
                            className="mb-3"
                            value={form.data.proctor_user_id}
                            onChange={(e) =>
                                form.setData('proctor_user_id', e.target.value)
                            }
                        >
                            <option value="">Belum dipilih</option>
                            {proctors.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </CFormSelect>
                        {!editingId && (
                            <>
                                <CFormLabel>Kode akses (opsional)</CFormLabel>
                                <CFormInput
                                    className="mb-3"
                                    placeholder="Kosongkan untuk kode otomatis"
                                    value={form.data.access_code}
                                    onChange={(e) =>
                                        form.setData(
                                            'access_code',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                />
                            </>
                        )}
                        <CFormLabel>Mulai</CFormLabel>
                        <CFormInput
                            className="mb-3"
                            type="datetime-local"
                            value={form.data.starts_at}
                            onChange={(e) =>
                                form.setData('starts_at', e.target.value)
                            }
                            required
                        />
                        <CFormLabel>Selesai</CFormLabel>
                        <CFormInput
                            className="mb-3"
                            type="datetime-local"
                            value={form.data.ends_at}
                            onChange={(e) =>
                                form.setData('ends_at', e.target.value)
                            }
                            required
                        />
                        <CFormCheck
                            label="Sesi aktif (tampil pada pengaturan peserta)"
                            checked={form.data.is_active}
                            onChange={(e) =>
                                form.setData('is_active', e.target.checked)
                            }
                        />
                    </CModalBody>
                    <CModalFooter>
                        <CButton
                            color="secondary"
                            variant="outline"
                            onClick={() => setModalOpen(false)}
                        >
                            Batal
                        </CButton>
                        <CButton
                            color="primary"
                            type="submit"
                            disabled={form.processing}
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan sesi'}
                        </CButton>
                    </CModalFooter>
                </CForm>
            </CModal>
            <ConfirmDialog
                visible={rotateId !== null}
                title="Ganti kode akses?"
                message="Kode lama tidak akan dapat digunakan setelah kode baru dibuat."
                confirmLabel="Ganti kode"
                confirmColor="warning"
                onCancel={() => setRotateId(null)}
                onConfirm={() => {
                    if (rotateId)
                        router.post(
                            `/exams/${examUuid}/sessions/${rotateId}/rotate-code`,
                            {},
                            {
                                preserveScroll: true,
                                onFinish: () => setRotateId(null),
                            },
                        );
                }}
            />
        </>
    );
}
