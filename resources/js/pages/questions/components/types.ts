export interface SubjectItem {
    id: number;
    name: string;
    code: string;
}

export interface BankItem {
    id: number;
    uuid: string;
    name: string;
    grade_level: string | null;
    subject: { id: number; name: string };
    questions_count: number;
    is_shared: boolean;
}

export interface QuestionItem {
    id: number;
    uuid: string;
    question_type: string;
    stem: string;
    topic: string | null;
    difficulty: string;
    default_weight: number;
    status: string;
    expected_answer_text: string | null;
    options: Array<{
        option_key: string;
        content: string;
        is_correct: boolean;
    }>;
}

export const TYPE_LABELS: Record<string, string> = {
    single_choice: 'Pilihan Ganda',
    true_false: 'Benar / Salah',
    short_answer: 'Isian Singkat',
    essay: 'Esai / Uraian',
};
