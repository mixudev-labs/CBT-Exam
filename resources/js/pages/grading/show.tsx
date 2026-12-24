import { useRef, useState } from "react";
import { router } from "@inertiajs/react";
import { CButton } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";
import {
    EssayGradeCard,
    type EssayGradeItem,
} from "@/pages/grading/components/EssayGradeCard";
import {
    StudentGradeCard,
    type StudentGradeItem,
} from "@/pages/grading/components/StudentGradeCard";

interface GradingShowProps {
    exam: {
        id: number;
        uuid: string;
        title: string;
        status: string;
        subject: { name: string };
        publication: { published_at: string } | null;
    };
    attempts: StudentGradeItem[];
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

    const saveScore = (essay: EssayGradeItem, scoreOverride?: string): void => {
        setSavingAnswerId(essay.answer_id);
        router.post(
            `/grading/answers/${essay.answer_id}`,
            {
                score: Number(
                    scoreOverride ??
                        scores[essay.answer_id] ??
                        essay.score ??
                        0,
                ),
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

    const scheduleSave = (
        essay: EssayGradeItem,
        delay: number,
        score?: string,
    ): void => {
        const timer = saveTimers.current[essay.answer_id];
        if (timer) window.clearTimeout(timer);
        saveTimers.current[essay.answer_id] = window.setTimeout(
            () => saveScore(essay, score),
            delay,
        );
    };

    const toggleAttempt = (uuid: string): void => {
        setCollapsedAttempts((previous) => {
            const next = new Set(previous);
            if (next.has(uuid)) next.delete(uuid);
            else next.add(uuid);
            return next;
        });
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
                    {attempts.map((attempt) => (
                        <StudentGradeCard
                            key={attempt.uuid}
                            attempt={attempt}
                            collapsed={collapsedAttempts.has(attempt.uuid)}
                            onToggle={() => toggleAttempt(attempt.uuid)}
                            scores={scores}
                            notes={notes}
                            savingAnswerId={savingAnswerId}
                            onScoreChange={(essay, value) => {
                                setScores((previous) => ({
                                    ...previous,
                                    [essay.answer_id]: value,
                                }));
                                scheduleSave(essay, 450, value);
                            }}
                            onNoteChange={(essay, value) => {
                                setNotes((previous) => ({
                                    ...previous,
                                    [essay.answer_id]: value,
                                }));
                                scheduleSave(essay, 700);
                            }}
                        />
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}
