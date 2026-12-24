import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CButton } from '@coreui/react';
import { cilCloudUpload, cilPlus } from '@coreui/icons';
import CIcon from '@coreui/icons-react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { EmptyState } from '@/shared/ui/coreui/EmptyState';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';
import { BankList } from '@/pages/questions/components/BankList';
import { BankModal } from '@/pages/questions/components/BankModal';
import { EditQuestionModal } from '@/pages/questions/components/EditQuestionModal';
import { QuestionModal } from '@/pages/questions/components/QuestionModal';
import { QuestionTable } from '@/pages/questions/components/QuestionTable';
import type {
    BankItem,
    QuestionItem,
    SubjectItem,
} from '@/pages/questions/components/types';

interface QuestionsPageProps {
    banks: BankItem[];
    selectedBankId: number | null;
    questions: { data: QuestionItem[] } | [];
    subjects: SubjectItem[];
    filters: { search: string; type: string };
}

export default function QuestionsPage({
    banks,
    selectedBankId,
    questions,
    subjects,
    filters,
}: QuestionsPageProps) {
    const [bankModal, setBankModal] = useState(false);
    const [questionModal, setQuestionModal] = useState(false);
    const [search, setSearch] = useState(filters.search);
    const [deleteQuestionId, setDeleteQuestionId] = useState<number | null>(
        null,
    );
    const [editQuestionId, setEditQuestionId] = useState<number | null>(null);
    const bankForm = useForm({
        subject_id: subjects[0]?.id ? String(subjects[0].id) : '',
        name: '',
        grade_level: 'X',
        description: '',
        is_shared: false,
    });
    const questionForm = useForm({
        question_bank_id: selectedBankId ? String(selectedBankId) : '',
        question_type: 'single_choice',
        stem: '',
        topic: '',
        difficulty: 'medium',
        default_weight: '1',
        expected_answer_text: '',
        correct_option_key: 'A',
        options: [
            { key: 'A', content: '' },
            { key: 'B', content: '' },
            { key: 'C', content: '' },
            { key: 'D', content: '' },
        ],
    });
    const editForm = useForm({
        stem: '',
        topic: '',
        difficulty: 'medium',
        default_weight: '1',
        expected_answer_text: '',
        correct_option_key: '',
        options: [] as Array<{ key: string; content: string }>,
    });
    const rows = Array.isArray(questions) ? questions : questions.data;
    const editQuestion =
        rows.find((item) => item.id === editQuestionId) ?? null;

    const openEditQuestion = (question: QuestionItem) => {
        setEditQuestionId(question.id);
        editForm.setData({
            stem: question.stem,
            topic: question.topic ?? '',
            difficulty: question.difficulty,
            default_weight: String(question.default_weight),
            expected_answer_text: question.expected_answer_text ?? '',
            correct_option_key:
                question.options.find((o) => o.is_correct)?.option_key ?? '',
            options: question.options.map((o) => ({
                key: o.option_key,
                content: o.content,
            })),
        });
    };
    const createBank = (event: React.FormEvent) => {
        event.preventDefault();
        bankForm.post('/questions/banks', {
            onSuccess: () => {
                setBankModal(false);
                bankForm.reset('name', 'description');
            },
        });
    };
    const createQuestion = (event: React.FormEvent) => {
        event.preventDefault();
        questionForm.transform((data) => ({
            ...data,
            question_bank_id: selectedBankId
                ? String(selectedBankId)
                : data.question_bank_id,
        }));
        questionForm.post('/questions', {
            onSuccess: () => {
                setQuestionModal(false);
                questionForm.reset('stem', 'topic', 'expected_answer_text');
            },
        });
    };
    const searchQuestions = () =>
        router.get('/questions', { bank_id: selectedBankId, search });

    return (
        <DashboardLayout
            title="Bank Soal"
            breadcrumbs={[{ label: 'Bank Soal' }]}
        >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h1 className="h4 fw-bold mb-1">Bank Soal</h1>
                    <p className="text-body-secondary small mb-0">
                        Buat soal secara manual atau unggah dokumen Word/Excel.
                    </p>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                    <a
                        href="/question-imports"
                        className="btn btn-outline-primary"
                    >
                        <CIcon icon={cilCloudUpload} className="me-1" />
                        Unggah Word / Excel
                    </a>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => setBankModal(true)}
                    >
                        + Bank Soal Baru
                    </CButton>
                    {selectedBankId && (
                        <CButton
                            color="primary"
                            onClick={() => setQuestionModal(true)}
                        >
                            <CIcon icon={cilPlus} className="me-1" />
                            Tambah Soal
                        </CButton>
                    )}
                </div>
            </div>
            {banks.length === 0 ? (
                <EmptyState
                    title="Belum ada bank soal"
                    description="Buat bank soal pertama Anda berdasarkan mata pelajaran untuk mulai menyimpan butir soal."
                    action={
                        <CButton
                            color="primary"
                            onClick={() => setBankModal(true)}
                        >
                            Buat Bank Soal Pertama
                        </CButton>
                    }
                />
            ) : (
                <div className="row g-4">
                    <div className="col-lg-3">
                        <BankList
                            banks={banks}
                            selectedBankId={selectedBankId}
                        />
                    </div>
                    <div className="col-lg-9">
                        <QuestionTable
                            rows={rows}
                            selectedBankId={selectedBankId}
                            search={search}
                            onSearchChange={setSearch}
                            onSearch={searchQuestions}
                            onEdit={openEditQuestion}
                            onArchive={setDeleteQuestionId}
                        />
                    </div>
                </div>
            )}
            <EditQuestionModal
                visible={editQuestionId !== null}
                question={editQuestion}
                form={editForm}
                onClose={() => setEditQuestionId(null)}
                onSubmit={(event) => {
                    event.preventDefault();
                    if (editQuestion)
                        editForm.put(`/questions/${editQuestion.uuid}`, {
                            onFinish: () => setEditQuestionId(null),
                        });
                }}
            />
            <ConfirmDialog
                visible={deleteQuestionId !== null}
                title="Arsipkan soal?"
                message="Soal ini akan dipindahkan ke arsip dan tidak muncul sebagai soal aktif."
                confirmLabel="Ya, arsipkan"
                onCancel={() => setDeleteQuestionId(null)}
                onConfirm={() => {
                    if (deleteQuestionId !== null)
                        router.delete(`/questions/${deleteQuestionId}`, {
                            onFinish: () => setDeleteQuestionId(null),
                        });
                }}
            />
            <BankModal
                visible={bankModal}
                subjects={subjects}
                form={bankForm}
                onClose={() => setBankModal(false)}
                onSubmit={createBank}
            />
            <QuestionModal
                visible={questionModal}
                form={questionForm}
                onClose={() => setQuestionModal(false)}
                onSubmit={createQuestion}
            />
        </DashboardLayout>
    );
}
