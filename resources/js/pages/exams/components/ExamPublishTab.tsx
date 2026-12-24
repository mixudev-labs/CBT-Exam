import { useState } from 'react';
import { router } from '@inertiajs/react';
import { CBadge, CButton, CCard, CCardBody, CCardHeader } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilCheckCircle, cilWarning } from '@coreui/icons';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';
import type { ReadinessCheckItem } from '@/pages/exams/components/types';

interface ExamPublishTabProps {
    examUuid: string;
    readiness: {
        ready: boolean;
        checks: ReadinessCheckItem[];
        warnings: string[];
    };
    hasAttempts: boolean;
}

export function ExamPublishTab({
    examUuid,
    readiness,
    hasAttempts,
}: ExamPublishTabProps) {
    const [confirmVisible, setConfirmVisible] = useState(false);
    const passedCount = readiness.checks.filter((c) => c.passed).length;
    const publish = () =>
        router.post(
            `/exams/${examUuid}/publish`,
            {},
            { preserveScroll: true, onFinish: () => setConfirmVisible(false) },
        );

    return (
        <>
            <CCard className="border-0 shadow-sm">
                <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span className="fw-semibold">Pemeriksaan Kesiapan</span>
                    <CBadge color={readiness.ready ? 'success' : 'warning'}>
                        {passedCount}/{readiness.checks.length} siap
                    </CBadge>
                </CCardHeader>
                <CCardBody className="p-0">
                    {readiness.checks.map((check, index) => (
                        <div
                            key={check.key}
                            className={`d-flex justify-content-between align-items-center gap-3 px-4 py-3 ${index < readiness.checks.length - 1 ? 'border-bottom' : ''}`}
                        >
                            <div className="d-flex align-items-start gap-3 min-w-0">
                                <CIcon
                                    icon={
                                        check.passed
                                            ? cilCheckCircle
                                            : cilWarning
                                    }
                                    className={`flex-shrink-0 mt-1 ${check.passed ? 'text-success' : 'text-danger'}`}
                                />
                                <div className="min-w-0">
                                    <div className="fw-semibold">
                                        {check.label}
                                    </div>
                                    <div className="small text-body-secondary">
                                        {check.message}
                                    </div>
                                </div>
                            </div>
                            <CBadge
                                color={check.passed ? 'success' : 'danger'}
                                className="flex-shrink-0"
                            >
                                {check.passed ? 'Siap' : 'Belum siap'}
                            </CBadge>
                        </div>
                    ))}
                    {readiness.warnings.length > 0 && (
                        <div className="px-4 py-3 border-top small text-body-secondary">
                            {readiness.warnings.map((w, idx) => (
                                <div key={idx}>• {w}</div>
                            ))}
                        </div>
                    )}
                    <div className="px-4 py-3 border-top d-flex align-items-center flex-wrap gap-3">
                        <CButton
                            color="primary"
                            disabled={!readiness.ready || hasAttempts}
                            onClick={() => setConfirmVisible(true)}
                        >
                            {hasAttempts ? 'Ujian terkunci' : 'Terbitkan ujian'}
                        </CButton>
                        {hasAttempts && (
                            <span className="small text-body-secondary">
                                Ujian sudah dimulai. Pengaturan tidak dapat
                                diubah.
                            </span>
                        )}
                    </div>
                </CCardBody>
            </CCard>
            <ConfirmDialog
                visible={confirmVisible}
                title="Terbitkan ujian?"
                message="Pastikan soal, sesi, dan peserta sudah benar. Setelah diterbitkan, snapshot soal akan dikunci."
                confirmLabel="Terbitkan"
                confirmColor="primary"
                onCancel={() => setConfirmVisible(false)}
                onConfirm={publish}
            />
        </>
    );
}
