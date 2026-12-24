import {
    CButton,
    CForm,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CFormTextarea,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from '@coreui/react';
import type { InertiaFormProps } from '@inertiajs/react';
import type { QuestionItem } from './types';

interface EditForm {
    stem: string;
    topic: string;
    difficulty: string;
    default_weight: string;
    expected_answer_text: string;
    correct_option_key: string;
    options: Array<{ key: string; content: string }>;
}

interface EditQuestionModalProps {
    visible: boolean;
    question: QuestionItem | null;
    form: InertiaFormProps<EditForm>;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function EditQuestionModal({
    visible,
    question,
    form,
    onClose,
    onSubmit,
}: EditQuestionModalProps) {
    return (
        <CModal visible={visible} onClose={onClose}>
            <CForm onSubmit={onSubmit}>
                <CModalHeader>
                    <CModalTitle>Edit Soal</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    {question && (
                        <>
                            <CFormLabel>Teks pertanyaan</CFormLabel>
                            <CFormTextarea
                                rows={5}
                                value={form.data.stem}
                                onChange={(e) =>
                                    form.setData('stem', e.target.value)
                                }
                            />
                            <CFormLabel className="mt-3">
                                Topik / Bab
                            </CFormLabel>
                            <CFormInput
                                value={form.data.topic}
                                onChange={(e) =>
                                    form.setData('topic', e.target.value)
                                }
                            />
                            <CFormLabel className="mt-3">
                                Bobot nilai
                            </CFormLabel>
                            <CFormInput
                                type="number"
                                min="0.5"
                                step="0.5"
                                value={form.data.default_weight}
                                onChange={(e) =>
                                    form.setData(
                                        'default_weight',
                                        e.target.value,
                                    )
                                }
                            />
                        </>
                    )}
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
                        Simpan perubahan
                    </CButton>
                </CModalFooter>
            </CForm>
        </CModal>
    );
}
