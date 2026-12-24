import type { ReactNode } from "react";
import { CBadge, CCard, CCardBody, CCardHeader } from "@coreui/react";
import type { EssayGradeItem } from "@/pages/grading/components/EssayGradeCard";
import { EssayGradeCard } from "@/pages/grading/components/EssayGradeCard";

export interface StudentGradeItem {
    uuid: string;
    student_name: string;
    nis: string;
    class_name: string;
    objective_score: number | null;
    essay_score: number | null;
    final_score_100: number | null;
    is_fully_graded: boolean;
    essays: EssayGradeItem[];
}

interface StudentGradeCardProps {
    attempt: StudentGradeItem;
    collapsed: boolean;
    onToggle: () => void;
    scores: Record<string, string>;
    notes: Record<string, string>;
    savingAnswerId: string | null;
    onScoreChange: (essay: EssayGradeItem, value: string) => void;
    onNoteChange: (essay: EssayGradeItem, value: string) => void;
}

export function StudentGradeCard({
    attempt,
    collapsed,
    onToggle,
    scores,
    notes,
    savingAnswerId,
    onScoreChange,
    onNoteChange,
}: StudentGradeCardProps) {
    return (
        <CCard className="cbt-grading-student-card">
            <CCardHeader
                className={`cbt-grading-student-header ${collapsed ? "is-collapsed" : ""}`}
                role="button"
                tabIndex={0}
                aria-expanded={!collapsed}
                onClick={onToggle}
                onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onToggle();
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
                        Objektif: {attempt.objective_score ?? 0}
                    </CBadge>
                    <CBadge color="light" textColor="dark">
                        Esai: {attempt.essay_score ?? 0}
                    </CBadge>
                    <CBadge color="primary">
                        Nilai: {attempt.final_score_100 ?? 0}
                    </CBadge>
                    <CBadge
                        color={attempt.is_fully_graded ? "success" : "warning"}
                    >
                        {attempt.is_fully_graded ? "Lengkap" : "Perlu koreksi"}
                    </CBadge>
                </div>
            </CCardHeader>
            {!collapsed && attempt.essays.length > 0 && (
                <CCardBody className="d-flex flex-column gap-3">
                    {attempt.essays.map((essay) => (
                        <EssayGradeCard
                            key={essay.answer_id}
                            essay={essay}
                            score={
                                scores[essay.answer_id] ??
                                String(essay.score ?? "")
                            }
                            note={
                                notes[essay.answer_id] ??
                                essay.grader_note ??
                                ""
                            }
                            saving={savingAnswerId === essay.answer_id}
                            onScoreChange={(value) =>
                                onScoreChange(essay, value)
                            }
                            onNoteChange={(value) => onNoteChange(essay, value)}
                        />
                    ))}
                </CCardBody>
            )}
        </CCard>
    );
}
