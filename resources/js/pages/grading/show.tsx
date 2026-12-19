import { useState } from "react";
import { router } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CFormInput,
    CRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface EssayItem {
    answer_id: number;
    order_number: number;
    stem: string;
    rubric_note: string | null;
    max_weight: number;
    answer_text: string | null;
    score: number | null;
    grader_note: string | null;
    graded_at: string | null;
}

interface AttemptGrade {
    id: number;
    student_name: string;
    nis: string;
    class_name: string;
    status: string;
    objective_score: number | null;
    essay_score: number | null;
    final_score_100: number | null;
    is_fully_graded: boolean;
    essays: EssayItem[];
}

interface GradingShowProps {
    exam: {
        id: number;
        title: string;
        status: string;
        subject: { name: string };
        publication: { published_at: string } | null;
    };
    attempts: AttemptGrade[];
}

export default function GradingShowPage({ exam, attempts }: GradingShowProps) {
    const [scores, setScores] = useState<Record<number, string>>({});
    const [notes, setNotes] = useState<Record<number, string>>({});
    const [publishDialogVisible, setPublishDialogVisible] = useState(false);

    return (
        <DashboardLayout
            title={`Koreksi — ${exam.title}`}
            breadcrumbs={[
                { label: "Koreksi Jawaban", href: "/grading" },
                { label: exam.title },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
                <div>
                    <span className="small text-primary fw-semibold">
                        {exam.subject.name}
                    </span>
                    <h1 className="h4 fw-bold mb-1">{exam.title}</h1>
                </div>
                <div className="d-flex gap-2 align-items-center">
                    <StatusBadge status={exam.status} />
                    <CButton
                        color="success"
                        disabled={attempts.length === 0}
                        onClick={() => setPublishDialogVisible(true)}
                    >
                        {exam.publication
                            ? "Perbarui Publikasi Nilai"
                            : "Terbitkan Nilai"}
                    </CButton>
                </div>
            </div>

            <ConfirmDialog
                visible={publishDialogVisible}
                title="Terbitkan nilai?"
                message={`Nilai untuk ${attempts.length} peserta akan dapat dilihat oleh siswa setelah diterbitkan.`}
                confirmLabel="Ya, terbitkan"
                confirmColor="success"
                onCancel={() => setPublishDialogVisible(false)}
                onConfirm={() => {
                    router.post(
                        `/grading/exams/${exam.id}/publish`,
                        {},
                        {
                            onFinish: () => setPublishDialogVisible(false),
                        },
                    );
                }}
            />

            {exam.publication && (
                <FlashAlert variant="success">
                    Nilai ujian ini sudah diterbitkan dan dapat dilihat oleh
                    siswa.
                </FlashAlert>
            )}

            {attempts.length === 0 ? (
                <EmptyState
                    title="Belum ada jawaban yang dikumpulkan"
                    description="Setelah siswa menekan tombol Selesai atau waktu ujian berakhir, hasil pengerjaan akan tampil di sini."
                />
            ) : (
                <div className="d-flex flex-column gap-3">
                    {attempts.map((a) => (
                        <CCard key={a.id} className="border-0 shadow-sm">
                            <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                                <div>
                                    <strong>{a.student_name}</strong>{" "}
                                    <span className="small text-body-secondary">
                                        ({a.nis} · {a.class_name})
                                    </span>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <CBadge color="light" textColor="dark">
                                        Objektif: {a.objective_score ?? 0}
                                    </CBadge>
                                    <CBadge color="light" textColor="dark">
                                        Esai: {a.essay_score ?? 0}
                                    </CBadge>
                                    <CBadge color="primary" className="fs-6">
                                        Nilai: {a.final_score_100 ?? 0}
                                    </CBadge>
                                    <CBadge
                                        color={
                                            a.is_fully_graded
                                                ? "success"
                                                : "warning"
                                        }
                                    >
                                        {a.is_fully_graded
                                            ? "Lengkap"
                                            : "Perlu Koreksi Esai"}
                                    </CBadge>
                                </div>
                            </CCardHeader>
                            {a.essays.length > 0 && (
                                <CCardBody className="d-flex flex-column gap-3">
                                    {a.essays.map((es) => (
                                        <div
                                            key={es.answer_id}
                                            className="border rounded-3 p-3"
                                        >
                                            <div className="small fw-semibold text-primary mb-1">
                                                Esai No. {es.order_number}{" "}
                                                (Maks: {es.max_weight})
                                            </div>
                                            <div className="mb-2">
                                                {es.stem}
                                            </div>
                                            {es.rubric_note && (
                                                <div className="small text-body-secondary mb-2">
                                                    <strong>Rubrik:</strong>{" "}
                                                    {es.rubric_note}
                                                </div>
                                            )}
                                            <div className="bg-body-tertiary rounded p-2 mb-3 small">
                                                <strong>Jawaban Siswa:</strong>{" "}
                                                {es.answer_text || (
                                                    <em>(Kosong)</em>
                                                )}
                                            </div>
                                            <CRow className="g-2 align-items-end">
                                                <CCol sm={3}>
                                                    <label className="form-label small mb-1">
                                                        Skor (0–{es.max_weight})
                                                    </label>
                                                    <CFormInput
                                                        size="sm"
                                                        type="number"
                                                        step="0.5"
                                                        min="0"
                                                        max={es.max_weight}
                                                        value={
                                                            scores[
                                                                es.answer_id
                                                            ] ??
                                                            String(
                                                                es.score ?? "",
                                                            )
                                                        }
                                                        onChange={(e) =>
                                                            setScores(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [es.answer_id]:
                                                                        e.target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                    />
                                                </CCol>
                                                <CCol sm={6}>
                                                    <label className="form-label small mb-1">
                                                        Catatan Guru
                                                    </label>
                                                    <CFormInput
                                                        size="sm"
                                                        placeholder="Opsional"
                                                        value={
                                                            notes[
                                                                es.answer_id
                                                            ] ??
                                                            es.grader_note ??
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            setNotes(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [es.answer_id]:
                                                                        e.target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                    />
                                                </CCol>
                                                <CCol sm={3}>
                                                    <CButton
                                                        color="primary"
                                                        size="sm"
                                                        className="w-100"
                                                        onClick={() =>
                                                            router.post(
                                                                `/grading/answers/${es.answer_id}`,
                                                                {
                                                                    score: Number(
                                                                        scores[
                                                                            es
                                                                                .answer_id
                                                                        ] ??
                                                                            es.score ??
                                                                            0,
                                                                    ),
                                                                    grader_note:
                                                                        notes[
                                                                            es
                                                                                .answer_id
                                                                        ] ??
                                                                        es.grader_note ??
                                                                        "",
                                                                    reason: "Koreksi jawaban esai",
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Simpan Skor
                                                    </CButton>
                                                </CCol>
                                            </CRow>
                                        </div>
                                    ))}
                                </CCardBody>
                            )}
                        </CCard>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}
