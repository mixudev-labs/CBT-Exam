import type { Dispatch, SetStateAction } from 'react';

export interface StudentQuestionOption {
    key: string;
    content: string;
}

export interface StudentQuestion {
    id: number;
    uuid: string;
    order_number: number;
    question_type: 'single_choice' | 'true_false' | 'short_answer' | 'essay';
    stem: string;
    media_url: string | null;
    media_alt: string | null;
    weight: number;
    options: StudentQuestionOption[];
    answer: {
        selected_option_key: string | null;
        answer_text: string | null;
        is_flagged: boolean;
        answer_version: number;
        server_received_at: string | null;
    };
}

export interface AttemptProps {
    id: number;
    uuid: string;
    status: string;
    started_at: string;
    deadline_at: string;
    server_now: string;
    remaining_seconds: number;
}

export interface ExamProps {
    id: number;
    title: string;
    subject_name: string | null;
    duration_minutes: number;
    navigation_mode: 'free' | 'sequential';
    total_questions: number;
}

export interface StudentProps {
    name: string;
    nis: string;
    class_name: string | null;
}

export interface ExamRunnerProps {
    attempt: AttemptProps;
    exam: ExamProps;
    student: StudentProps;
    questions: StudentQuestion[];
}

export type SaveStatus = 'saved' | 'saving' | 'pending' | 'offline' | 'error';
export type SetQuestions = Dispatch<SetStateAction<StudentQuestion[]>>;
