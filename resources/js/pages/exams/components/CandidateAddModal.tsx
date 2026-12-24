import {
    CButton,
    CForm,
    CFormLabel,
    CFormSelect,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from '@coreui/react';
import type { InertiaFormProps } from '@inertiajs/react';
import type { ExamSessionItem } from '@/pages/exams/components/types';

interface CandidateForm {
    class_group_id: string;
    exam_session_id: string;
}

interface CandidateAddModalProps {
    visible: boolean;
    sessions: ExamSessionItem[];
    classes: Array<{ id: number; name: string; students_count: number }>;
    form: InertiaFormProps<CandidateForm>;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function CandidateAddModal({
    visible,
    sessions,
    classes,
    form,
    onClose,
    onSubmit,
}: CandidateAddModalProps) {
    return (
        <CModal visible={visible} onClose={onClose}>
            <CForm onSubmit={onSubmit}>
                <CModalHeader>
                    <CModalTitle>Tambah siswa ke sesi</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <div className="mb-3">
                        <CFormLabel>Sesi aktif</CFormLabel>
                        <CFormSelect
                            value={form.data.exam_session_id}
                            onChange={(e) =>
                                form.setData('exam_session_id', e.target.value)
                            }
                            required
                        >
                            {sessions.map((session, index) => (
                                <option key={session.id} value={session.id}>
                                    {index + 1}. {session.name}
                                </option>
                            ))}
                        </CFormSelect>
                    </div>
                    <div>
                        <CFormLabel>Kelas siswa</CFormLabel>
                        <CFormSelect
                            value={form.data.class_group_id}
                            onChange={(e) =>
                                form.setData('class_group_id', e.target.value)
                            }
                            required
                        >
                            {classes.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name} ({item.students_count} siswa)
                                </option>
                            ))}
                        </CFormSelect>
                    </div>
                </CModalBody>
                <CModalFooter>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={onClose}
                    >
                        Batal
                    </CButton>
                    <CButton
                        color="primary"
                        type="submit"
                        disabled={form.processing}
                    >
                        {form.processing ? 'Menambahkan...' : 'Tambah siswa'}
                    </CButton>
                </CModalFooter>
            </CForm>
        </CModal>
    );
}
