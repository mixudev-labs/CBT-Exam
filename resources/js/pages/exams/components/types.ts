export interface QuestionBankItem {
    id: number;
    uuid: string;
    subject_id: number;
    name: string;
    grade_level: string | null;
    is_shared: boolean;
    active_questions_count: number;
}

export interface BankQuestionItem {
    id: number;
    uuid: string;
    question_bank_id: number;
    question_type: string;
    stem: string;
    difficulty: string;
    default_weight: number;
    status: string;
}

export interface SelectedQuestionSummaryItem {
    question_id: number;
    question_bank_id: number;
    subject_id: number | null;
    bank_name: string;
    subject_name: string;
    question_type: string;
    stem: string;
    default_weight: number;
    status: string;
}

export interface ExamSessionItem {
    id: number;
    uuid: string;
    name: string;
    access_code: string;
    starts_at: string;
    ends_at: string;
    is_active: boolean;
    candidates_count?: number;
    room: { id: number; name: string } | null;
    proctor_assignments: Array<{
        proctor: { id: number; name: string };
    }>;
}

export interface ExamCandidateItem {
    id: number;
    exam_session_id: number | null;
    session: {
        id: number;
        uuid: string;
        name: string;
        starts_at: string;
        ends_at: string;
        is_active: boolean;
    } | null;
    student: {
        nis: string;
        name: string;
        class_group: { name: string } | null;
    };
}

export interface ReadinessCheckItem {
    key: string;
    label: string;
    passed: boolean;
    message: string;
}

export interface ExamManageProps {
    exam: {
        id: number;
        uuid: string;
        subject_id: number;
        title: string;
        instructions: string | null;
        duration_minutes: number;
        shuffle_questions: boolean;
        shuffle_options: boolean;
        navigation_mode: string;
        passing_score: number;
        show_result_immediately: boolean;
        track_focus_events: boolean;
        status: string;
        subject: { id: number; name: string; code?: string };
        selected_questions: Array<{ question_id: number }>;
        snapshot_questions: Array<{
            id: number;
            order_number: number;
            stem: string;
        }>;
        sessions: ExamSessionItem[];
        candidates: ExamCandidateItem[];
    };
    subjects: Array<{ id: number; name: string; code: string }>;
    questionBanks: QuestionBankItem[];
    selectedQuestionsSummary: SelectedQuestionSummaryItem[];
    classes: Array<{
        id: number;
        name: string;
        grade_level: string;
        students_count: number;
    }>;
    rooms: Array<{ id: number; name: string }>;
    proctors: Array<{ id: number; name: string }>;
    readiness: {
        ready: boolean;
        checks: ReadinessCheckItem[];
        warnings: string[];
    };
    hasAttempts: boolean;
}

export const QUESTION_TYPE_LABELS: Record<string, string> = {
    single_choice: 'Pilihan ganda',
    true_false: 'Benar / salah',
    short_answer: 'Isian singkat',
    essay: 'Esai',
};

export function formatShortDateTime(iso: string): string {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) {
        return iso;
    }

    return parsed.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}
