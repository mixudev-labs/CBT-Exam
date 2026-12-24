import { useMemo, useState } from 'react';
import { CBadge, CButton, CCol, CRow, CSpinner } from '@coreui/react';
import CIconComponent from '@coreui/icons-react';
import {
    cilCheckCircle,
    cilClock,
    cilInfo,
    cilWarning,
    cilWifiSignalOff,
} from '@coreui/icons';
import { ExamFocusLayout } from '@/app/layouts/ExamFocusLayout';
import { HelpModal } from './exam-runner/HelpModal';
import { QuestionCard } from './exam-runner/QuestionCard';
import { QuestionNavigator } from './exam-runner/QuestionNavigator';
import { SubmitModal } from './exam-runner/SubmitModal';
import { formatCountdown } from './exam-runner/format';
import { useExamRunnerSync } from './exam-runner/useExamRunnerSync';
import type { ExamRunnerProps, StudentQuestion } from './exam-runner/types';

export default function ExamRunner({
    attempt,
    exam,
    student,
    questions: initialQuestions,
}: ExamRunnerProps) {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [submitModalOpen, setSubmitModalOpen] = useState(false);
    const [helpModalOpen, setHelpModalOpen] = useState(false);
    const {
        questions,
        saveStatus,
        saveMessage,
        pendingCount,
        isOnline,
        remainingSeconds,
        submitting,
        helpText,
        setHelpText,
        helpFeedback,
        setHelpFeedback,
        flushPendingOperations,
        updateLocalAnswer,
        handleSubmitExam,
        handleSendHelp,
    } = useExamRunnerSync({ attempt, initialQuestions });

    const isAnswered = (question: StudentQuestion): boolean => {
        if (
            question.question_type === 'single_choice' ||
            question.question_type === 'true_false'
        ) {
            return Boolean(question.answer.selected_option_key);
        }
        return Boolean(question.answer.answer_text?.trim());
    };

    const answeredCount = useMemo(
        () => questions.filter(isAnswered).length,
        [questions],
    );
    const unansweredCount = questions.length - answeredCount;
    const flaggedCount = useMemo(
        () => questions.filter((q) => q.answer.is_flagged).length,
        [questions],
    );
    const currentQuestion = questions[currentIdx];
    const timerUrgent = remainingSeconds <= 300;
    const statusBadgeColor =
        saveStatus === 'saved'
            ? 'success'
            : saveStatus === 'saving'
              ? 'info'
              : saveStatus === 'pending'
                ? 'warning'
                : 'danger';

    const previousQuestion = () =>
        setCurrentIdx((index) => Math.max(0, index - 1));
    const nextQuestion = () =>
        setCurrentIdx((index) => Math.min(questions.length - 1, index + 1));
    const openHelp = () => {
        setHelpFeedback(null);
        setHelpModalOpen(true);
    };

    return (
        <ExamFocusLayout
            title={exam.title}
            topbar={
                <div className="container-xl py-2 d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div className="d-flex flex-column">
                        <span className="fw-bold text-truncate">
                            {exam.title}
                        </span>
                        <span className="small text-body-secondary">
                            {student.name} ({student.nis})
                        </span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        {!isOnline && (
                            <CBadge
                                color="danger"
                                className="d-inline-flex align-items-center gap-1 px-2 py-2"
                            >
                                <CIconComponent icon={cilWifiSignalOff} />{' '}
                                Offline
                            </CBadge>
                        )}
                        <div
                            className={`px-3 py-1 rounded-pill border d-inline-flex align-items-center gap-2 ${
                                timerUrgent
                                    ? 'bg-danger bg-opacity-10 border-danger text-danger'
                                    : 'bg-body-tertiary border-secondary-subtle'
                            }`}
                            aria-live="polite"
                        >
                            <CIconComponent icon={cilClock} />
                            <span className="cbt-exam-timer fs-6">
                                {formatCountdown(remainingSeconds)}
                            </span>
                        </div>
                        <CButton
                            color="warning"
                            variant="outline"
                            size="sm"
                            onClick={openHelp}
                        >
                            <CIconComponent icon={cilInfo} className="me-1" />
                            <span className="d-none d-sm-inline">Bantuan</span>
                        </CButton>
                    </div>
                </div>
            }
            footer={
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 small">
                    <div className="d-flex align-items-center gap-2">
                        {saveStatus === 'saving' && <CSpinner size="sm" />}
                        <CBadge
                            color={statusBadgeColor}
                            shape="rounded-pill"
                            className="px-2 py-1"
                        >
                            {saveStatus === 'saved' && (
                                <CIconComponent
                                    icon={cilCheckCircle}
                                    className="me-1"
                                />
                            )}
                            {(saveStatus === 'offline' ||
                                saveStatus === 'error') && (
                                <CIconComponent
                                    icon={cilWarning}
                                    className="me-1"
                                />
                            )}
                            {saveMessage}
                        </CBadge>
                        {pendingCount > 0 && (
                            <CButton
                                color="link"
                                size="sm"
                                className="p-0 text-decoration-none"
                                onClick={() => void flushPendingOperations()}
                            >
                                Coba kirim ulang ({pendingCount})
                            </CButton>
                        )}
                    </div>
                    <span className="text-body-secondary">
                        Terjawab: <strong>{answeredCount}</strong> /{' '}
                        {questions.length}
                    </span>
                </div>
            }
        >
            <CRow className="g-4">
                <CCol lg={4} xl={3} className="order-lg-1 order-2">
                    <QuestionNavigator
                        questions={questions}
                        currentIdx={currentIdx}
                        navigationMode={exam.navigation_mode}
                        answeredCount={answeredCount}
                        unansweredCount={unansweredCount}
                        flaggedCount={flaggedCount}
                        onSelect={setCurrentIdx}
                        onSubmit={() => setSubmitModalOpen(true)}
                    />
                </CCol>
                <CCol lg={8} xl={9} className="order-lg-2 order-1">
                    {currentQuestion && (
                        <QuestionCard
                            question={currentQuestion}
                            currentIdx={currentIdx}
                            total={questions.length}
                            onUpdate={updateLocalAnswer}
                            onPrevious={previousQuestion}
                            onNext={nextQuestion}
                            onFinish={() => setSubmitModalOpen(true)}
                        />
                    )}
                </CCol>
            </CRow>

            <SubmitModal
                visible={submitModalOpen}
                answeredCount={answeredCount}
                unansweredCount={unansweredCount}
                flaggedCount={flaggedCount}
                submitting={submitting}
                onClose={() => setSubmitModalOpen(false)}
                onSubmit={() => void handleSubmitExam()}
            />
            <HelpModal
                visible={helpModalOpen}
                text={helpText}
                feedback={helpFeedback}
                onTextChange={setHelpText}
                onClose={() => setHelpModalOpen(false)}
                onSubmit={() => void handleSendHelp()}
            />
        </ExamFocusLayout>
    );
}
