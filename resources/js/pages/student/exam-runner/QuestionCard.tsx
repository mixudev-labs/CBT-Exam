import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CFormTextarea,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilArrowLeft, cilArrowRight, cilFlagAlt } from '@coreui/icons';
import type { StudentQuestion } from './types';

interface QuestionCardProps {
    question: StudentQuestion;
    currentIdx: number;
    total: number;
    onUpdate: (
        id: number,
        patch: Partial<StudentQuestion['answer']>,
        debounceText?: boolean,
    ) => void;
    onPrevious: () => void;
    onNext: () => void;
    onFinish: () => void;
}

export function QuestionCard({
    question,
    currentIdx,
    total,
    onUpdate,
    onPrevious,
    onNext,
    onFinish,
}: QuestionCardProps) {
    return (
        <CCard className="border-0 shadow-sm rounded-4">
            <CCardBody className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <span className="fw-bold text-primary">
                        Soal Nomor {currentIdx + 1} dari {total}
                    </span>
                    <CBadge color="light" textColor="dark">
                        Bobot: {question.weight}
                    </CBadge>
                </div>
                <div className="fs-5 mb-4" style={{ whiteSpace: 'pre-line' }}>
                    {question.stem}
                </div>
                {question.media_url && (
                    <div className="mb-4">
                        <img
                            src={question.media_url}
                            alt={question.media_alt ?? 'Gambar soal'}
                            className="img-fluid rounded border"
                            style={{ maxHeight: '360px' }}
                        />
                    </div>
                )}
                {(question.question_type === 'single_choice' ||
                    question.question_type === 'true_false') && (
                    <div className="d-flex flex-column gap-2 mb-4">
                        {question.options.map((option) => {
                            const selected =
                                question.answer.selected_option_key ===
                                option.key;
                            return (
                                <button
                                    key={option.key}
                                    type="button"
                                    className={`cbt-option-card${selected ? ' is-selected' : ''}`}
                                    onClick={() =>
                                        onUpdate(question.id, {
                                            selected_option_key: option.key,
                                        })
                                    }
                                >
                                    <span className="cbt-option-key">
                                        {option.key}
                                    </span>
                                    <span className="pt-1">
                                        {option.content}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
                {(question.question_type === 'short_answer' ||
                    question.question_type === 'essay') && (
                    <div className="mb-4">
                        <CFormTextarea
                            rows={question.question_type === 'essay' ? 6 : 2}
                            placeholder={
                                question.question_type === 'essay'
                                    ? 'Tuliskan jawaban lengkap Anda di sini...'
                                    : 'Ketik jawaban singkat Anda...'
                            }
                            value={question.answer.answer_text ?? ''}
                            onChange={(e) =>
                                onUpdate(
                                    question.id,
                                    { answer_text: e.target.value },
                                    true,
                                )
                            }
                        />
                        <div className="form-text">
                            Jawaban disimpan otomatis beberapa saat setelah Anda
                            berhenti mengetik.
                        </div>
                    </div>
                )}
                <div className="d-flex justify-content-between align-items-center pt-3 border-top flex-wrap gap-2">
                    <CButton
                        color="secondary"
                        variant="outline"
                        disabled={currentIdx === 0}
                        onClick={onPrevious}
                    >
                        <CIcon icon={cilArrowLeft} className="me-1" />{' '}
                        Sebelumnya
                    </CButton>
                    <CButton
                        color="warning"
                        variant={
                            question.answer.is_flagged ? undefined : 'outline'
                        }
                        onClick={() =>
                            onUpdate(question.id, {
                                is_flagged: !question.answer.is_flagged,
                            })
                        }
                    >
                        <CIcon icon={cilFlagAlt} className="me-1" />
                        {question.answer.is_flagged
                            ? 'Lepas Tanda'
                            : 'Tandai Ragu'}
                    </CButton>
                    {currentIdx < total - 1 ? (
                        <CButton color="primary" onClick={onNext}>
                            Berikutnya{' '}
                            <CIcon icon={cilArrowRight} className="ms-1" />
                        </CButton>
                    ) : (
                        <CButton color="success" onClick={onFinish}>
                            Periksa &amp; Selesai
                        </CButton>
                    )}
                </div>
            </CCardBody>
        </CCard>
    );
}
