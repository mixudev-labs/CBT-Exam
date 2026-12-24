import {
    CButton,
    CForm,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from '@coreui/react';
import type { InertiaFormProps } from '@inertiajs/react';
import type { SubjectItem } from './types';

interface BankForm {
    subject_id: string;
    name: string;
    grade_level: string;
    description: string;
    is_shared: boolean;
}

interface BankModalProps {
    visible: boolean;
    subjects: SubjectItem[];
    form: InertiaFormProps<BankForm>;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function BankModal({
    visible,
    subjects,
    form,
    onClose,
    onSubmit,
}: BankModalProps) {
    return (
        <CModal visible={visible} onClose={onClose}>
            <CForm onSubmit={onSubmit}>
                <CModalHeader>
                    <CModalTitle>Buat Bank Soal Baru</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <div className="mb-3">
                        <CFormLabel>Mata Pelajaran</CFormLabel>
                        <CFormSelect
                            value={form.data.subject_id}
                            onChange={(e) =>
                                form.setData('subject_id', e.target.value)
                            }
                            required
                        >
                            {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                    {subject.name} ({subject.code})
                                </option>
                            ))}
                        </CFormSelect>
                    </div>
                    <div className="mb-3">
                        <CFormLabel>Nama Bank Soal</CFormLabel>
                        <CFormInput
                            placeholder="Contoh: Soal PTS Matematika X"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <CFormLabel>Tingkat Kelas</CFormLabel>
                        <CFormSelect
                            value={form.data.grade_level}
                            onChange={(e) =>
                                form.setData('grade_level', e.target.value)
                            }
                        >
                            <option value="X">Kelas X</option>
                            <option value="XI">Kelas XI</option>
                            <option value="XII">Kelas XII</option>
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
                        type="submit"
                        color="primary"
                        disabled={form.processing}
                    >
                        Simpan Bank Soal
                    </CButton>
                </CModalFooter>
            </CForm>
        </CModal>
    );
}
