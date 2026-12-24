import {
    CButton,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from '@coreui/react';
import { FlashAlert } from '@/shared/ui/coreui/FlashAlert';

interface SubmitModalProps {
    visible: boolean;
    answeredCount: number;
    unansweredCount: number;
    flaggedCount: number;
    submitting: boolean;
    onClose: () => void;
    onSubmit: () => void;
}

export function SubmitModal({
    visible,
    answeredCount,
    unansweredCount,
    flaggedCount,
    submitting,
    onClose,
    onSubmit,
}: SubmitModalProps) {
    return (
        <CModal visible={visible} onClose={onClose} alignment="center">
            <CModalHeader>
                <CModalTitle>Konfirmasi Pengumpulan Jawaban</CModalTitle>
            </CModalHeader>
            <CModalBody>
                <p className="mb-3">
                    Periksa ringkasan pengerjaan Anda sebelum mengumpulkan:
                </p>
                <ul className="mb-3">
                    <li>
                        Soal terjawab: <strong>{answeredCount}</strong>
                    </li>
                    <li>
                        Soal belum dijawab:{' '}
                        <strong
                            className={unansweredCount > 0 ? 'text-danger' : ''}
                        >
                            {unansweredCount}
                        </strong>
                    </li>
                    <li>
                        Soal ditandai ragu: <strong>{flaggedCount}</strong>
                    </li>
                </ul>
                {unansweredCount > 0 && (
                    <FlashAlert variant="warning">
                        Masih ada {unansweredCount} soal yang belum Anda jawab.
                        Setelah dikumpulkan, jawaban tidak dapat diubah.
                    </FlashAlert>
                )}
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" variant="outline" onClick={onClose}>
                    Kembali Mengerjakan
                </CButton>
                <CButton
                    color="primary"
                    disabled={submitting}
                    onClick={onSubmit}
                >
                    {submitting ? 'Mengumpulkan...' : 'Ya, Kumpulkan Jawaban'}
                </CButton>
            </CModalFooter>
        </CModal>
    );
}
