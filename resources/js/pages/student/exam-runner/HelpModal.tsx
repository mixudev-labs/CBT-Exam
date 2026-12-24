import {
    CButton,
    CFormTextarea,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from '@coreui/react';
import { FlashAlert } from '@/shared/ui/coreui/FlashAlert';

interface HelpModalProps {
    visible: boolean;
    text: string;
    feedback: string | null;
    onTextChange: (value: string) => void;
    onClose: () => void;
    onSubmit: () => void;
}

export function HelpModal({
    visible,
    text,
    feedback,
    onTextChange,
    onClose,
    onSubmit,
}: HelpModalProps) {
    return (
        <CModal visible={visible} onClose={onClose} alignment="center">
            <CModalHeader>
                <CModalTitle>Minta Bantuan Pengawas</CModalTitle>
            </CModalHeader>
            <CModalBody>
                {feedback && <FlashAlert variant="info">{feedback}</FlashAlert>}
                <CFormTextarea
                    rows={3}
                    placeholder="Tuliskan kendala singkat (contoh: gambar soal nomor 3 belum tampil)."
                    value={text}
                    onChange={(e) => onTextChange(e.target.value)}
                />
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" variant="outline" onClick={onClose}>
                    Tutup
                </CButton>
                <CButton color="primary" onClick={onSubmit}>
                    Kirim Permintaan
                </CButton>
            </CModalFooter>
        </CModal>
    );
}
