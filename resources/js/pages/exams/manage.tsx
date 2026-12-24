import { useState } from 'react';
import CIcon from '@coreui/icons-react';
import {
    cilCalendar,
    cilCheckCircle,
    cilList,
    cilPeople,
    cilSettings,
} from '@coreui/icons';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { ExamCandidatesTab } from '@/pages/exams/components/ExamCandidatesTab';
import { ExamPublishTab } from '@/pages/exams/components/ExamPublishTab';
import { ExamQuestionsTab } from '@/pages/exams/components/ExamQuestionsTab';
import { ExamSessionsTab } from '@/pages/exams/components/ExamSessionsTab';
import { ExamSettingsTab } from '@/pages/exams/components/ExamSettingsTab';
import type { ExamManageProps } from '@/pages/exams/components/types';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';

type ManageTab =
    | 'questions'
    | 'sessions'
    | 'candidates'
    | 'settings'
    | 'publish';

export default function ExamManagePage({
    exam,
    subjects,
    questionBanks,
    selectedQuestionsSummary,
    classes,
    rooms,
    proctors,
    readiness,
    hasAttempts,
}: ExamManageProps) {
    const [tab, setTab] = useState<ManageTab>('questions');
    const [selectedIds, setSelectedIds] = useState<number[]>(() =>
        exam.selected_questions.map((sq) => sq.question_id),
    );

    const passedReadinessCount = readiness.checks.filter(
        (c) => c.passed,
    ).length;

    return (
        <DashboardLayout
            title={exam.title}
            breadcrumbs={[
                { label: 'Ujian & Jadwal', href: '/exams' },
                { label: exam.title },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                    <span className="small text-primary fw-semibold">
                        {exam.subject.name}
                    </span>
                    <h1 className="h4 fw-bold mb-1">{exam.title}</h1>
                </div>
                <StatusBadge status={exam.status} />
            </div>

            <div className="cbt-exam-manage-tabs">
                <aside
                    className="cbt-exam-manage-nav"
                    aria-label="Menu pengaturan ujian"
                >
                    <div className="cbt-exam-manage-nav-title">
                        Pengaturan ujian
                    </div>
                    <button
                        type="button"
                        className={tab === 'questions' ? 'is-active' : ''}
                        onClick={() => setTab('questions')}
                    >
                        <CIcon icon={cilList} />
                        <span>
                            <strong>Pilih soal</strong>
                            <small>{selectedIds.length} soal dipilih</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === 'sessions' ? 'is-active' : ''}
                        onClick={() => setTab('sessions')}
                    >
                        <CIcon icon={cilCalendar} />
                        <span>
                            <strong>Jadwal ujian</strong>
                            <small>{exam.sessions.length} sesi dibuat</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === 'candidates' ? 'is-active' : ''}
                        onClick={() => setTab('candidates')}
                    >
                        <CIcon icon={cilPeople} />
                        <span>
                            <strong>Peserta ujian</strong>
                            <small>{exam.candidates.length} peserta</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === 'settings' ? 'is-active' : ''}
                        onClick={() => setTab('settings')}
                    >
                        <CIcon icon={cilSettings} />
                        <span>
                            <strong>Aturan ujian</strong>
                            <small>Durasi dan cara mengerjakan</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === 'publish' ? 'is-active' : ''}
                        onClick={() => setTab('publish')}
                    >
                        <CIcon icon={cilCheckCircle} />
                        <span>
                            <strong>Periksa &amp; terbitkan</strong>
                            <small>
                                {passedReadinessCount}/{readiness.checks.length}{' '}
                                siap
                            </small>
                        </span>
                    </button>
                </aside>

                <section className="cbt-exam-manage-panel">
                    {tab === 'questions' && (
                        <ExamQuestionsTab
                            examUuid={exam.uuid}
                            examSubjectId={exam.subject_id}
                            subjects={subjects}
                            questionBanks={questionBanks}
                            selectedQuestionsSummary={selectedQuestionsSummary}
                            selectedIds={selectedIds}
                            onChangeSelectedIds={setSelectedIds}
                            hasAttempts={hasAttempts}
                        />
                    )}
                    {tab === 'sessions' && (
                        <ExamSessionsTab
                            examUuid={exam.uuid}
                            sessions={exam.sessions}
                            rooms={rooms}
                            proctors={proctors}
                        />
                    )}
                    {tab === 'candidates' && (
                        <ExamCandidatesTab
                            examUuid={exam.uuid}
                            sessions={exam.sessions}
                            candidates={exam.candidates}
                            classes={classes}
                            hasAttempts={hasAttempts}
                        />
                    )}
                    {tab === 'settings' && <ExamSettingsTab exam={exam} />}
                    {tab === 'publish' && (
                        <ExamPublishTab
                            examUuid={exam.uuid}
                            readiness={readiness}
                            hasAttempts={hasAttempts}
                        />
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
