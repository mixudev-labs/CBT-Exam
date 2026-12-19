import { useRef, useState } from "react";
import { router } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CFormInput,
    CFormTextarea,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface EssayItem {
    answer_id: string;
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
    uuid: string;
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
        uuid: string;
        title: string;
        status: string;
        subject: { name: string };
        publication: { published_at: string } | null;
    };
    attempts: AttemptGrade[];
}

export default function GradingShowPage({ exam, attempts }: GradingShowProps) {
    const [scores, setScores] = useState<Record<string, string>>({});
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [savingAnswerId, setSavingAnswerId] = useState<string | null>(null);
    const [collapsedAttempts, setCollapsedAttempts] = useState<Set<string>>(
        new Set(),
    );
    const [publishDialogVisible, setPublishDialogVisible] = useState(false);
    const saveTimers = useRef<Record<string, number>>({});

    const saveScore = (essay: EssayItem): void => {
        setSavingAnswerId(essay.answer_id);
        router.post(
            `/grading/answers/${essay.answer_id}`,
            {
                score: Number(scores[essay.answer_id] ?? essay.score ?? 0),
                grader_note: notes[essay.answer_id] ?? essay.grader_note ?? "",
                reason: "Koreksi jawaban esai",
            },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setSavingAnswerId(null),
            },
        );
    };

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
                    <p className="small text-body-secondary mb-0">
                        Periksa jawaban esai dan beri nilai untuk setiap siswa.
                    </p>
                </div>
                <div className="d-flex gap-2 align-items-center">
                    <StatusBadge status={exam.status} />
                    <CButton
                        color="success"
                        size="sm"
                        className="cbt-grading-publish-button"
                        disabled={attempts.length === 0}
                        onClick={() => setPublishDialogVisible(true)}
                    >
                        {exam.publication
                            ? "Perbarui nilai"
                            : "Terbitkan nilai"}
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
                onConfirm={() =>
                    router.post(
                        `/grading/exams/${exam.uuid}/publish`,
                        {},
                        { onFinish: () => setPublishDialogVisible(false) },
                    )
                }
            />

            {exam.publication && (
                <FlashAlert variant="success" className="mb-3">
                    Nilai ujian ini sudah diterbitkan dan dapat dilihat oleh
                    siswa.
                </FlashAlert>
            )}

            {attempts.length === 0 ? (
                <EmptyState
                    title="Belum ada jawaban yang dikumpulkan"
                    description="Setelah siswa mengumpulkan ujian, jawaban mereka akan tampil di halaman ini."
                />
            ) : (
                <div className="cbt-grading-list">
                    {attempts.map((attempt) => {
                        const isCollapsed = collapsedAttempts.has(attempt.uuid);

                        return (
                            <CCard
                                key={attempt.uuid}
                                className="cbt-grading-student-card"
                            >
                                <CCardHeader
                                    className={`cbt-grading-student-header ${isCollapsed ? "is-collapsed" : ""}`}
                                    role="button"
                                    tabIndex={0}
                                    aria-expanded={!isCollapsed}
                                    onClick={() =>
                                        setCollapsedAttempts((previous) => {
                                            const next = new Set(previous);
                                            if (next.has(attempt.uuid))
                                                next.delete(attempt.uuid);
                                            else next.add(attempt.uuid);
                                            return next;
                                        })
                                    }
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === "Enter" ||
                                            event.key === " "
                                        ) {
                                            event.preventDefault();
                                            setCollapsedAttempts((previous) => {
                                                const next = new Set(previous);
                                                if (next.has(attempt.uuid))
                                                    next.delete(attempt.uuid);
                                                else next.add(attempt.uuid);
                                                return next;
                                            });
                                        }
                                    }}
                                >
                                    <div>
                                        <strong>{attempt.student_name}</strong>
                                        <span className="small text-body-secondary">
                                            {attempt.nis} · {attempt.class_name}
                                        </span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <CBadge color="light" textColor="dark">
                                            Objektif:{" "}
                                            {attempt.objective_score ?? 0}
                                        </CBadge>
                                        <CBadge color="light" textColor="dark">
                                            Esai: {attempt.essay_score ?? 0}
                                        </CBadge>
                                        <CBadge color="primary">
                                            Nilai:{" "}
                                            {attempt.final_score_100 ?? 0}
                                        </CBadge>
                                        <CBadge
                                            color={
                                                attempt.is_fully_graded
                                                    ? "success"
                                                    : "warning"
                                            }
                                        >
                                            {attempt.is_fully_graded
                                                ? "Lengkap"
                                                : "Perlu koreksi"}
                                        </CBadge>
                                    </div>
                                </CCardHeader>

                                {!isCollapsed && attempt.essays.length > 0 && (
                                    <CCardBody className="d-flex flex-column gap-3">
                                        {attempt.essays.map((essay) => (
                                            <div
                                                key={essay.answer_id}
                                                className="cbt-grading-essay-card"
                                            >
                                                <div className="cbt-grading-essay-question">
                                                    <span className="cbt-grading-essay-question-title">
                                                        Soal esai{" "}
                                                        {essay.order_number} ·
                                                        Maksimal{" "}
                                                        {essay.max_weight}
                                                    </span>
                                                    <div className="fw-medium">
                                                        {essay.stem}
                                                    </div>
                                                    {essay.rubric_note && (
                                                        <div className="small text-body-secondary mt-2">
                                                            <strong>
                                                                Petunjuk
                                                                penilaian:
                                                            </strong>{" "}
                                                            {essay.rubric_note}
                                                        </div>
                                                    )}
                                                    <div className="cbt-grading-essay-answer">
                                                        <span className="cbt-grading-essay-answer-title">
                                                            Jawaban siswa
                                                        </span>
                                                        {essay.answer_text || (
                                                            <em className="text-body-secondary">
                                                                Belum ada
                                                                jawaban.
                                                            </em>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="cbt-grading-essay-controls">
                                                    <label className="cbt-grading-essay-control-label">
                                                        Nilai (0–
                                                        {essay.max_weight})
                                                    </label>
                                                    <CFormInput
                                                        size="sm"
                                                        type="number"
                                                        step="0.5"
                                                        min="0"
                                                        max={essay.max_weight}
                                                        value={
                                                            scores[
                                                                essay.answer_id
                                                            ] ??
                                                            String(
                                                                essay.score ??
                                                                    "",
                                                            )
                                                        }
                                                        onChange={(event) => {
                                                            setScores(
                                                                (previous) => ({
                                                                    ...previous,
                                                                    [essay.answer_id]:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }),
                                                            );
                                                            if (
                                                                saveTimers
                                                                    .current[
                                                                    essay
                                                                        .answer_id
                                                                ]
                                                            )
                                                                window.clearTimeout(
                                                                    saveTimers
                                                                        .current[
                                                                        essay
                                                                            .answer_id
                                                                    ],
                                                                );
                                                            saveTimers.current[
                                                                essay.answer_id
                                                            ] =
                                                                window.setTimeout(
                                                                    () =>
                                                                        saveScore(
                                                                            {
                                                                                ...essay,
                                                                                score: Number(
                                                                                    event
                                                                                        .target
                                                                                        .value,
                                                                                ),
                                                                            },
                                                                        ),
                                                                    450,
                                                                );
                                                        }}
                                                    />
                                                    <label className="cbt-grading-essay-control-label">
                                                        Catatan guru
                                                    </label>
                                                    <CFormTextarea
                                                        rows={4}
                                                        placeholder="Tambahkan catatan jika perlu"
                                                        value={
                                                            notes[
                                                                essay.answer_id
                                                            ] ??
                                                            essay.grader_note ??
                                                            ""
                                                        }
                                                        onChange={(event) => {
                                                            setNotes(
                                                                (previous) => ({
                                                                    ...previous,
                                                                    [essay.answer_id]:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }),
                                                            );
                                                            if (
                                                                saveTimers
                                                                    .current[
                                                                    essay
                                                                        .answer_id
                                                                ]
                                                            )
                                                                window.clearTimeout(
                                                                    saveTimers
                                                                        .current[
                                                                        essay
                                                                            .answer_id
                                                                    ],
                                                                );
                                                            saveTimers.current[
                                                                essay.answer_id
                                                            ] =
                                                                window.setTimeout(
                                                                    () =>
                                                                        saveScore(
                                                                            essay,
                                                                        ),
                                                                    700,
                                                                );
                                                        }}
                                                    />
                                                    <span className="cbt-grading-save-state">
                                                        {savingAnswerId ===
                                                        essay.answer_id
                                                            ? "Menyimpan..."
                                                            : "Tersimpan otomatis"}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </CCardBody>
                                )}
                            </CCard>
                        );
                    })}
                </div>
            )}
        </DashboardLayout>
    );
}
