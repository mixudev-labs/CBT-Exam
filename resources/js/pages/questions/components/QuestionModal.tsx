import {
    CButton,
    CCol,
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
    CRow,
} from '@coreui/react';
import type { InertiaFormProps } from '@inertiajs/react';

interface QuestionForm {
    question_bank_id: string;
    question_type: string;
    stem: string;
    topic: string;
    difficulty: string;
    default_weight: string;
    expected_answer_text: string;
    correct_option_key: string;
    options: Array<{ key: string; content: string }>;
}

interface QuestionModalProps {
    visible: boolean;
    form: InertiaFormProps<QuestionForm>;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function QuestionModal({
    visible,
    form,
    onClose,
    onSubmit,
}: QuestionModalProps) {
    return (
        <CModal size="lg" visible={visible} onClose={onClose}>
            <CForm onSubmit={onSubmit}>
                <CModalHeader>
                    <CModalTitle>Tambah Soal Manual</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <CRow className="g-3 mb-3">
                        <CCol md={5}>
                            <CFormLabel>Tipe Soal</CFormLabel>
                            <CFormSelect
                                value={form.data.question_type}
                                onChange={(e) =>
                                    form.setData(
                                        'question_type',
                                        e.target.value,
                                    )
                                }
                            >
                                <option value="single_choice">
                                    Pilihan Ganda Tunggal
                                </option>
                                <option value="true_false">
                                    Benar / Salah
                                </option>
                                <option value="short_answer">
                                    Isian Singkat
                                </option>
                                <option value="essay">Esai / Uraian</option>
                            </CFormSelect>
                        </CCol>
                        <CCol md={3}>
                            <CFormLabel>Bobot Nilai</CFormLabel>
                            <CFormInput
                                type="number"
                                step="0.5"
                                min="0.5"
                                value={form.data.default_weight}
                                onChange={(e) =>
                                    form.setData(
                                        'default_weight',
                                        e.target.value,
                                    )
                                }
                            />
                        </CCol>
                        <CCol md={4}>
                            <CFormLabel>Topik / Bab</CFormLabel>
                            <CFormInput
                                placeholder="Opsional"
                                value={form.data.topic}
                                onChange={(e) =>
                                    form.setData('topic', e.target.value)
                                }
                            />
                        </CCol>
                    </CRow>
                    <div className="mb-3">
                        <CFormLabel>Teks Pertanyaan</CFormLabel>
                        <CFormTextarea
                            rows={3}
                            value={form.data.stem}
                            onChange={(e) =>
                                form.setData('stem', e.target.value)
                            }
                            required
                        />
                    </div>
                    {form.data.question_type === 'single_choice' && (
                        <div className="mb-3">
                            <CFormLabel>Pilihan Jawaban &amp; Kunci</CFormLabel>
                            {form.data.options.map((option, index) => (
                                <div
                                    key={option.key}
                                    className="d-flex gap-2 mb-2 align-items-center"
                                >
                                    <span className="fw-bold px-2">
                                        {option.key}
                                    </span>
                                    <CFormInput
                                        placeholder={`Teks pilihan ${option.key}`}
                                        value={option.content}
                                        onChange={(e) => {
                                            const options = [
                                                ...form.data.options,
                                            ];
                                            options[index] = {
                                                ...option,
                                                content: e.target.value,
                                            };
                                            form.setData('options', options);
                                        }}
                                        required
                                    />
                                    <input
                                        type="radio"
                                        name="correct_opt"
                                        checked={
                                            form.data.correct_option_key ===
                                            option.key
                                        }
                                        onChange={() =>
                                            form.setData(
                                                'correct_option_key',
                                                option.key,
                                            )
                                        }
                                        aria-label={`Tandai ${option.key} benar`}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                    {form.data.question_type === 'true_false' && (
                        <div className="mb-3">
                            <CFormLabel>Kunci Jawaban</CFormLabel>
                            <CFormSelect
                                value={form.data.correct_option_key}
                                onChange={(e) =>
                                    form.setData(
                                        'correct_option_key',
                                        e.target.value,
                                    )
                                }
                            >
                                <option value="T">Benar</option>
                                <option value="F">Salah</option>
                            </CFormSelect>
                        </div>
                    )}
                    {(form.data.question_type === 'short_answer' ||
                        form.data.question_type === 'essay') && (
                        <div className="mb-3">
                            <CFormLabel>
                                {form.data.question_type === 'short_answer'
                                    ? 'Jawaban Benar (pisahkan | jika ada beberapa variasi)'
                                    : 'Panduan / Rubrik Penilaian Guru'}
                            </CFormLabel>
                            <CFormTextarea
                                rows={2}
                                value={form.data.expected_answer_text}
                                onChange={(e) =>
                                    form.setData(
                                        'expected_answer_text',
                                        e.target.value,
                                    )
                                }
                            />
                        </div>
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
                        Simpan Soal
                    </CButton>
                </CModalFooter>
            </CForm>
        </CModal>
    );
}
