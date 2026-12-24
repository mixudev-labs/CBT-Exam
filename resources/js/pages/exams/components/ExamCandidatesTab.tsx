import { useEffect, useMemo, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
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
import CIcon from '@coreui/icons-react';
import { cilTrash } from '@coreui/icons';
import { CandidateAddModal } from '@/pages/exams/components/CandidateAddModal';
import {
    formatShortDateTime,
    type ExamCandidateItem,
    type ExamSessionItem,
} from '@/pages/exams/components/types';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';

interface ExamCandidatesTabProps {
    examUuid: string;
    sessions: ExamSessionItem[];
    candidates: ExamCandidateItem[];
    classes: Array<{
        id: number;
        name: string;
        grade_level: string;
        students_count: number;
    }>;
    hasAttempts: boolean;
}

export function ExamCandidatesTab({
    examUuid,
    sessions,
    candidates,
    classes,
    hasAttempts,
}: ExamCandidatesTabProps) {
    const activeSessions = useMemo(
        () => sessions.filter((s) => s.is_active),
        [sessions],
    );
    const [selectedSessionId, setSelectedSessionId] = useState<string>(() =>
        String(activeSessions[0]?.id ?? ''),
    );
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    useEffect(() => {
        if (!activeSessions.some((s) => String(s.id) === selectedSessionId)) {
            setSelectedSessionId(String(activeSessions[0]?.id ?? ''));
        }
    }, [activeSessions, selectedSessionId]);

    const selectedSession =
        activeSessions.find((s) => String(s.id) === selectedSessionId) ?? null;
    const form = useForm({
        class_group_id: classes[0]?.id ? String(classes[0].id) : '',
        exam_session_id: selectedSessionId,
    });
    const visibleCandidates = candidates.filter(
        (c) => String(c.exam_session_id ?? '') === selectedSessionId,
    );

    return (
        <>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Sesi aktif
                        </CCardHeader>
                        <CCardBody>
                            {activeSessions.length === 0 ? (
                                <div className="small text-body-secondary">
                                    Belum ada sesi aktif.
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-2">
                                    {activeSessions.map((session, index) => {
                                        const selected =
                                            String(session.id) ===
                                            selectedSessionId;
                                        const count =
                                            session.candidates_count ??
                                            candidates.filter(
                                                (c) =>
                                                    c.exam_session_id ===
                                                    session.id,
                                            ).length;
                                        return (
                                            <button
                                                key={session.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedSessionId(
                                                        String(session.id),
                                                    )
                                                }
                                                className={`text-start rounded-2 p-2 border ${selected ? 'border-primary bg-primary bg-opacity-10' : 'bg-body'}`}
                                            >
                                                <div className="d-flex justify-content-between align-items-center gap-2">
                                                    <span className="fw-semibold small">
                                                        {index + 1}.{' '}
                                                        {session.name}
                                                    </span>
                                                    <CBadge
                                                        color={
                                                            selected
                                                                ? 'primary'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {count} siswa
                                                    </CBadge>
                                                </div>
                                                <div className="small text-body-secondary mt-1">
                                                    {formatShortDateTime(
                                                        session.starts_at,
                                                    )}{' '}
                                                    ·{' '}
                                                    {session.room?.name ??
                                                        'Tanpa ruang'}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>
                <CCol lg={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <span className="fw-semibold">
                                Peserta{' '}
                                {selectedSession
                                    ? `— ${selectedSession.name}`
                                    : ''}{' '}
                                ({visibleCandidates.length})
                            </span>
                            <CButton
                                color="primary"
                                size="sm"
                                disabled={
                                    !selectedSession || classes.length === 0
                                }
                                onClick={() => {
                                    form.setData(
                                        'exam_session_id',
                                        selectedSessionId,
                                    );
                                    setModalOpen(true);
                                }}
                            >
                                + Tambah siswa
                            </CButton>
                        </CCardHeader>
                        <CCardBody>
                            {visibleCandidates.length === 0 ? (
                                <div className="border rounded-2 p-4 text-center text-body-secondary small">
                                    Belum ada peserta pada sesi ini.
                                </div>
                            ) : (
                                <CTable
                                    hover
                                    responsive
                                    className="align-middle mb-0"
                                >
                                    <CTableHead>
                                        <CTableRow>
                                            <CTableHeaderCell>
                                                #
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                NIS
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                Nama
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                Kelas
                                            </CTableHeaderCell>
                                            {!hasAttempts && (
                                                <CTableHeaderCell className="text-end">
                                                    Aksi
                                                </CTableHeaderCell>
                                            )}
                                        </CTableRow>
                                    </CTableHead>
                                    <CTableBody>
                                        {visibleCandidates.map(
                                            (candidate, index) => (
                                                <CTableRow key={candidate.id}>
                                                    <CTableDataCell>
                                                        {index + 1}
                                                    </CTableDataCell>
                                                    <CTableDataCell>
                                                        {candidate.student.nis}
                                                    </CTableDataCell>
                                                    <CTableDataCell className="fw-medium">
                                                        {candidate.student.name}
                                                    </CTableDataCell>
                                                    <CTableDataCell>
                                                        {candidate.student
                                                            .class_group
                                                            ?.name ?? '-'}
                                                    </CTableDataCell>
                                                    {!hasAttempts && (
                                                        <CTableDataCell className="text-end">
                                                            <CButton
                                                                size="sm"
                                                                color="danger"
                                                                variant="ghost"
                                                                onClick={() =>
                                                                    setDeleteId(
                                                                        candidate.id,
                                                                    )
                                                                }
                                                                aria-label={`Hapus ${candidate.student.name}`}
                                                            >
                                                                <CIcon
                                                                    icon={
                                                                        cilTrash
                                                                    }
                                                                />
                                                            </CButton>
                                                        </CTableDataCell>
                                                    )}
                                                </CTableRow>
                                            ),
                                        )}
                                    </CTableBody>
                                </CTable>
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>
            <CandidateAddModal
                visible={modalOpen}
                sessions={activeSessions}
                classes={classes}
                form={form}
                onClose={() => setModalOpen(false)}
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post(`/exams/${examUuid}/candidates/by-class`, {
                        preserveScroll: true,
                        onSuccess: () => setModalOpen(false),
                    });
                }}
            />
            <ConfirmDialog
                visible={deleteId !== null}
                title="Hapus peserta?"
                message="Peserta akan dikeluarkan dari sesi ujian ini."
                confirmLabel="Hapus peserta"
                onCancel={() => setDeleteId(null)}
                onConfirm={() => {
                    if (deleteId !== null)
                        router.delete(
                            `/exams/${examUuid}/candidates/${deleteId}`,
                            {
                                preserveScroll: true,
                                onFinish: () => setDeleteId(null),
                            },
                        );
                }}
            />
        </>
    );
}
