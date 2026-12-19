import { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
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
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilCloudUpload, cilPlus, cilPencil, cilTrash } from "@coreui/icons";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface BankItem {
    id: number;
    uuid: string;
    name: string;
    grade_level: string | null;
    subject: { id: number; name: string };
    questions_count: number;
    is_shared: boolean;
}

interface QuestionItem {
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

interface QuestionsPageProps {
    banks: BankItem[];
    selectedBankId: number | null;
    questions: { data: QuestionItem[] } | [];
    subjects: Array<{ id: number; name: string; code: string }>;
    filters: { search: string; type: string };
}

const TYPE_LABELS: Record<string, string> = {
    single_choice: "Pilihan Ganda",
    true_false: "Benar / Salah",
    short_answer: "Isian Singkat",
    essay: "Esai / Uraian",
};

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
        subject_id: subjects[0]?.id ? String(subjects[0].id) : "",
        name: "",
        grade_level: "X",
        description: "",
        is_shared: false,
    });

    const qForm = useForm({
        question_bank_id: selectedBankId ? String(selectedBankId) : "",
        question_type: "single_choice",
        stem: "",
        topic: "",
        difficulty: "medium",
        default_weight: "1",
        expected_answer_text: "",
        correct_option_key: "A",
        options: [
            { key: "A", content: "" },
            { key: "B", content: "" },
            { key: "C", content: "" },
            { key: "D", content: "" },
        ],
    });

    const editForm = useForm({
        stem: "",
        topic: "",
        difficulty: "medium",
        default_weight: "1",
        expected_answer_text: "",
        correct_option_key: "",
        options: [] as Array<{ key: string; content: string }>,
    });

    const rows = Array.isArray(questions) ? questions : questions.data;

    const openEditQuestion = (question: QuestionItem): void => {
        setEditQuestionId(question.id);
        editForm.setData({
            stem: question.stem,
            topic: question.topic ?? "",
            difficulty: question.difficulty,
            default_weight: String(question.default_weight),
            expected_answer_text: question.expected_answer_text ?? "",
            correct_option_key:
                question.options.find((option) => option.is_correct)
                    ?.option_key ?? "",
            options: question.options.map((option) => ({
                key: option.option_key,
                content: option.content,
            })),
        });
    };

    const handleCreateBank = (e: React.FormEvent) => {
        e.preventDefault();
        bankForm.post("/questions/banks", {
            onSuccess: () => {
                setBankModal(false);
                bankForm.reset("name", "description");
            },
        });
    };

    const handleCreateQuestion = (e: React.FormEvent) => {
        e.preventDefault();
        qForm.transform((data) => ({
            ...data,
            question_bank_id: selectedBankId
                ? String(selectedBankId)
                : data.question_bank_id,
        }));
        qForm.post("/questions", {
            onSuccess: () => {
                setQuestionModal(false);
                qForm.reset("stem", "topic", "expected_answer_text");
            },
        });
    };

    return (
        <DashboardLayout
            title="Bank Soal"
            breadcrumbs={[{ label: "Bank Soal" }]}
        >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h1 className="h4 fw-bold mb-1">Bank Soal</h1>
                    <p className="text-body-secondary small mb-0">
                        Buat soal secara manual atau unggah dokumen Word/Excel.
                    </p>
                </div>
                <div className="d-flex gap-2 flex-wrap">
                    <Link
                        href="/question-imports"
                        className="btn btn-outline-primary"
                    >
                        <CIcon icon={cilCloudUpload} className="me-1" />
                        Unggah Word / Excel
                    </Link>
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
                <CRow className="g-4">
                    <CCol lg={3}>
                        <CCard className="border-0 shadow-sm">
                            <CCardHeader className="bg-transparent fw-semibold small">
                                Daftar Bank Soal
                            </CCardHeader>
                            <div className="list-group list-group-flush">
                                {banks.map((bank) => (
                                    <Link
                                        key={bank.id}
                                        href={`/questions?bank_id=${bank.uuid}`}
                                        className={`list-group-item list-group-item-action ${
                                            selectedBankId === bank.id
                                                ? "active"
                                                : ""
                                        }`}
                                    >
                                        <div className="fw-semibold small">
                                            {bank.name}
                                        </div>
                                        <div
                                            className={`d-flex justify-content-between small ${
                                                selectedBankId === bank.id
                                                    ? "text-white-50"
                                                    : "text-body-secondary"
                                            }`}
                                        >
                                            <span>{bank.subject.name}</span>
                                            <span>
                                                {bank.questions_count} soal
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CCard>
                    </CCol>

                    <CCol lg={9}>
                        <CCard className="border-0 shadow-sm">
                            <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                                <span className="fw-semibold">Daftar Soal</span>
                                <CForm
                                    className="d-flex gap-2"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        router.get("/questions", {
                                            bank_id: selectedBankId,
                                            search,
                                        });
                                    }}
                                >
                                    <CFormInput
                                        size="sm"
                                        placeholder="Cari teks soal..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                    <CButton
                                        type="submit"
                                        size="sm"
                                        color="secondary"
                                        variant="outline"
                                    >
                                        Cari
                                    </CButton>
                                </CForm>
                            </CCardHeader>
                            <CCardBody>
                                {rows.length === 0 ? (
                                    <EmptyState
                                        title="Belum ada soal di bank ini"
                                        description="Tambahkan soal manual atau unggah file .docx/.xlsx untuk mulai mengisi bank soal."
                                    />
                                ) : (
                                    <CTable
                                        hover
                                        responsive
                                        className="align-middle mb-0"
                                    >
                                        <CTableHead>
                                            <CTableRow>
                                                <CTableHeaderCell>
                                                    Pertanyaan
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Tipe
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Kunci
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Bobot
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Status
                                                </CTableHeaderCell>
                                                <CTableHeaderCell className="text-end">
                                                    Aksi
                                                </CTableHeaderCell>
                                            </CTableRow>
                                        </CTableHead>
                                        <CTableBody>
                                            {rows.map((q) => {
                                                const correctOpt =
                                                    q.options.find(
                                                        (o) => o.is_correct,
                                                    );
                                                return (
                                                    <CTableRow key={q.id}>
                                                        <CTableDataCell>
                                                            <div
                                                                className="fw-medium"
                                                                style={{
                                                                    maxWidth:
                                                                        "340px",
                                                                }}
                                                            >
                                                                {q.stem}
                                                            </div>
                                                            {q.topic && (
                                                                <span className="text-body-secondary small">
                                                                    Topik:{" "}
                                                                    {q.topic}
                                                                </span>
                                                            )}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            <CBadge
                                                                color="light"
                                                                textColor="dark"
                                                            >
                                                                {TYPE_LABELS[
                                                                    q
                                                                        .question_type
                                                                ] ??
                                                                    q.question_type}
                                                            </CBadge>
                                                        </CTableDataCell>
                                                        <CTableDataCell className="fw-semibold">
                                                            {q.question_type ===
                                                            "essay"
                                                                ? "Manual"
                                                                : q.question_type ===
                                                                    "short_answer"
                                                                  ? (q.expected_answer_text ??
                                                                    "-")
                                                                  : (correctOpt?.option_key ??
                                                                    "-")}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            {q.default_weight}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            <StatusBadge
                                                                status={
                                                                    q.status
                                                                }
                                                            />
                                                        </CTableDataCell>
                                                        <CTableDataCell className="text-end">
                                                            <CButton
                                                                color="primary"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() =>
                                                                    openEditQuestion(
                                                                        q,
                                                                    )
                                                                }
                                                                aria-label="Edit soal"
                                                            >
                                                                <CIcon
                                                                    icon={
                                                                        cilPencil
                                                                    }
                                                                />
                                                            </CButton>
                                                            <CButton
                                                                color="danger"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setDeleteQuestionId(
                                                                        q.id,
                                                                    )
                                                                }
                                                                aria-label="Arsipkan soal"
                                                            >
                                                                <CIcon
                                                                    icon={
                                                                        cilTrash
                                                                    }
                                                                />
                                                            </CButton>
                                                        </CTableDataCell>
                                                    </CTableRow>
                                                );
                                            })}
                                        </CTableBody>
                                    </CTable>
                                )}
                            </CCardBody>
                        </CCard>
                    </CCol>
                </CRow>
            )}

            <CModal
                visible={editQuestionId !== null}
                onClose={() => setEditQuestionId(null)}
            >
                <CForm
                    onSubmit={(event) => {
                        event.preventDefault();
                        const question = rows.find(
                            (item) => item.id === editQuestionId,
                        );
                        if (!question) return;
                        editForm.put(`/questions/${question.uuid}`, {
                            onFinish: () => setEditQuestionId(null),
                        });
                    }}
                >
                    <CModalHeader>
                        <CModalTitle>Edit Soal</CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        {(() => {
                            const question = rows.find(
                                (item) => item.id === editQuestionId,
                            );
                            if (!question) return null;
                            return (
                                <>
                                    <CFormLabel>Teks pertanyaan</CFormLabel>
                                    <CFormTextarea
                                        rows={5}
                                        value={editForm.data.stem}
                                        onChange={(event) =>
                                            editForm.setData(
                                                "stem",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <CFormLabel className="mt-3">
                                        Topik / Bab
                                    </CFormLabel>
                                    <CFormInput
                                        value={editForm.data.topic}
                                        onChange={(event) =>
                                            editForm.setData(
                                                "topic",
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <CFormLabel className="mt-3">
                                        Bobot nilai
                                    </CFormLabel>
                                    <CFormInput
                                        type="number"
                                        min="0.5"
                                        step="0.5"
                                        value={editForm.data.default_weight}
                                        onChange={(event) =>
                                            editForm.setData(
                                                "default_weight",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </>
                            );
                        })()}
                    </CModalBody>
                    <CModalFooter>
                        <CButton
                            color="secondary"
                            variant="outline"
                            onClick={() => setEditQuestionId(null)}
                        >
                            Batal
                        </CButton>
                        <CButton type="submit" color="primary">
                            Simpan perubahan
                        </CButton>
                    </CModalFooter>
                </CForm>
            </CModal>

            <ConfirmDialog
                visible={deleteQuestionId !== null}
                title="Arsipkan soal?"
                message="Soal ini akan dipindahkan ke arsip dan tidak muncul sebagai soal aktif."
                confirmLabel="Ya, arsipkan"
                onCancel={() => setDeleteQuestionId(null)}
                onConfirm={() => {
                    if (deleteQuestionId !== null) {
                        router.delete(`/questions/${deleteQuestionId}`, {
                            onFinish: () => setDeleteQuestionId(null),
                        });
                    }
                }}
            />

            <CModal visible={bankModal} onClose={() => setBankModal(false)}>
                <CForm onSubmit={handleCreateBank}>
                    <CModalHeader>
                        <CModalTitle>Buat Bank Soal Baru</CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        <div className="mb-3">
                            <CFormLabel>Mata Pelajaran</CFormLabel>
                            <CFormSelect
                                value={bankForm.data.subject_id}
                                onChange={(e) =>
                                    bankForm.setData(
                                        "subject_id",
                                        e.target.value,
                                    )
                                }
                                required
                            >
                                {subjects.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} ({s.code})
                                    </option>
                                ))}
                            </CFormSelect>
                        </div>
                        <div className="mb-3">
                            <CFormLabel>Nama Bank Soal</CFormLabel>
                            <CFormInput
                                placeholder="Contoh: Soal PTS Matematika X"
                                value={bankForm.data.name}
                                onChange={(e) =>
                                    bankForm.setData("name", e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <CFormLabel>Tingkat Kelas</CFormLabel>
                            <CFormSelect
                                value={bankForm.data.grade_level}
                                onChange={(e) =>
                                    bankForm.setData(
                                        "grade_level",
                                        e.target.value,
                                    )
                                }
                            >
                                <option value="X">Kelas X</option>
                                <option value="XI">Kelas XI</option>
                                <option value="XII">Kelas XII</option>
                            </CFormSelect>
                        </div>
                    </CModalBody>
                    <CModalFooter>
                        <CButton
                            color="secondary"
                            variant="outline"
                            onClick={() => setBankModal(false)}
                        >
                            Batal
                        </CButton>
                        <CButton
                            type="submit"
                            color="primary"
                            disabled={bankForm.processing}
                        >
                            Simpan Bank Soal
                        </CButton>
                    </CModalFooter>
                </CForm>
            </CModal>

            <CModal
                size="lg"
                visible={questionModal}
                onClose={() => setQuestionModal(false)}
            >
                <CForm onSubmit={handleCreateQuestion}>
                    <CModalHeader>
                        <CModalTitle>Tambah Soal Manual</CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        <CRow className="g-3 mb-3">
                            <CCol md={5}>
                                <CFormLabel>Tipe Soal</CFormLabel>
                                <CFormSelect
                                    value={qForm.data.question_type}
                                    onChange={(e) =>
                                        qForm.setData(
                                            "question_type",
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
                                    value={qForm.data.default_weight}
                                    onChange={(e) =>
                                        qForm.setData(
                                            "default_weight",
                                            e.target.value,
                                        )
                                    }
                                />
                            </CCol>
                            <CCol md={4}>
                                <CFormLabel>Topik / Bab</CFormLabel>
                                <CFormInput
                                    placeholder="Opsional"
                                    value={qForm.data.topic}
                                    onChange={(e) =>
                                        qForm.setData("topic", e.target.value)
                                    }
                                />
                            </CCol>
                        </CRow>

                        <div className="mb-3">
                            <CFormLabel>Teks Pertanyaan</CFormLabel>
                            <CFormTextarea
                                rows={3}
                                value={qForm.data.stem}
                                onChange={(e) =>
                                    qForm.setData("stem", e.target.value)
                                }
                                required
                            />
                        </div>

                        {qForm.data.question_type === "single_choice" && (
                            <div className="mb-3">
                                <CFormLabel>
                                    Pilihan Jawaban &amp; Kunci
                                </CFormLabel>
                                {qForm.data.options.map((opt, idx) => (
                                    <div
                                        key={opt.key}
                                        className="d-flex gap-2 mb-2 align-items-center"
                                    >
                                        <span className="fw-bold px-2">
                                            {opt.key}
                                        </span>
                                        <CFormInput
                                            placeholder={`Teks pilihan ${opt.key}`}
                                            value={opt.content}
                                            onChange={(e) => {
                                                const next = [
                                                    ...qForm.data.options,
                                                ];
                                                next[idx] = {
                                                    ...opt,
                                                    content: e.target.value,
                                                };
                                                qForm.setData("options", next);
                                            }}
                                            required
                                        />
                                        <input
                                            type="radio"
                                            name="correct_opt"
                                            checked={
                                                qForm.data
                                                    .correct_option_key ===
                                                opt.key
                                            }
                                            onChange={() =>
                                                qForm.setData(
                                                    "correct_option_key",
                                                    opt.key,
                                                )
                                            }
                                            aria-label={`Tandai ${opt.key} benar`}
                                        />
                                    </div>
                                ))}
                                <div className="form-text">
                                    Pilih lingkaran di sebelah kanan untuk
                                    menentukan kunci jawaban benar.
                                </div>
                            </div>
                        )}

                        {qForm.data.question_type === "true_false" && (
                            <div className="mb-3">
                                <CFormLabel>Kunci Jawaban</CFormLabel>
                                <CFormSelect
                                    value={qForm.data.correct_option_key}
                                    onChange={(e) =>
                                        qForm.setData(
                                            "correct_option_key",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="T">Benar</option>
                                    <option value="F">Salah</option>
                                </CFormSelect>
                            </div>
                        )}

                        {(qForm.data.question_type === "short_answer" ||
                            qForm.data.question_type === "essay") && (
                            <div className="mb-3">
                                <CFormLabel>
                                    {qForm.data.question_type === "short_answer"
                                        ? "Jawaban Benar (pisahkan | jika ada beberapa variasi)"
                                        : "Panduan / Rubrik Penilaian Guru"}
                                </CFormLabel>
                                <CFormTextarea
                                    rows={2}
                                    value={qForm.data.expected_answer_text}
                                    onChange={(e) =>
                                        qForm.setData(
                                            "expected_answer_text",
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
                            onClick={() => setQuestionModal(false)}
                        >
                            Batal
                        </CButton>
                        <CButton
                            type="submit"
                            color="primary"
                            disabled={qForm.processing}
                        >
                            Simpan Soal
                        </CButton>
                    </CModalFooter>
                </CForm>
            </CModal>
        </DashboardLayout>
    );
}
