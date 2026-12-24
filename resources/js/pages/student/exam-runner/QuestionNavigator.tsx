import { CBadge, CButton, CCard, CCardBody } from '@coreui/react';
import type { StudentQuestion } from './types';

interface QuestionNavigatorProps {
    questions: StudentQuestion[];
    currentIdx: number;
    navigationMode: 'free' | 'sequential';
    answeredCount: number;
    unansweredCount: number;
    flaggedCount: number;
    onSelect: (index: number) => void;
    onSubmit: () => void;
}

export function QuestionNavigator({
    questions,
    currentIdx,
    navigationMode,
    answeredCount,
    unansweredCount,
    flaggedCount,
    onSelect,
    onSubmit,
}: QuestionNavigatorProps) {
    const isAnswered = (question: StudentQuestion) =>
        question.question_type === 'single_choice' ||
        question.question_type === 'true_false'
            ? Boolean(question.answer.selected_option_key)
            : Boolean(question.answer.answer_text?.trim());

    return (
        <CCard
            className="border-0 shadow-sm sticky-lg-top"
            style={{ top: '5rem' }}
        >
            <CCardBody>
                <h2 className="h6 fw-semibold mb-3">Navigasi Nomor Soal</h2>
                <div className="d-flex flex-wrap gap-2 mb-3">
                    {questions.map((question, index) => {
                        const classes = ['cbt-question-nav-btn'];
                        if (index === currentIdx) classes.push('is-active');
                        if (question.answer.is_flagged)
                            classes.push('is-flagged');
                        else if (isAnswered(question))
                            classes.push('is-answered');

                        return (
                            <button
                                key={question.id}
                                type="button"
                                className={classes.join(' ')}
                                disabled={
                                    navigationMode === 'sequential' &&
                                    index > currentIdx
                                }
                                onClick={() => onSelect(index)}
                                aria-label={`Soal nomor ${index + 1}`}
                            >
                                {index + 1}
                            </button>
                        );
                    })}
                </div>
                <div className="small text-body-secondary d-flex flex-column gap-1 mb-3">
                    <span>
                        <CBadge color="success" className="me-1">
                            &nbsp;
                        </CBadge>{' '}
                        Terjawab ({answeredCount})
                    </span>
                    <span>
                        <CBadge color="warning" className="me-1">
                            &nbsp;
                        </CBadge>{' '}
                        Ditandai ({flaggedCount})
                    </span>
                    <span>
                        <CBadge color="secondary" className="me-1">
                            &nbsp;
                        </CBadge>{' '}
                        Belum dijawab ({unansweredCount})
                    </span>
                </div>
                <CButton
                    color="primary"
                    className="w-100 fw-semibold"
                    onClick={onSubmit}
                >
                    Selesai &amp; Kumpulkan
                </CButton>
            </CCardBody>
        </CCard>
    );
}
