import { CFormInput, CFormTextarea } from "@coreui/react";

export interface EssayGradeItem {
    answer_id: string;
    order_number: number;
    stem: string;
    rubric_note: string | null;
    max_weight: number;
    answer_text: string | null;
    score: number | null;
    grader_note: string | null;
}

interface EssayGradeCardProps {
    essay: EssayGradeItem;
    score: string;
    note: string;
    saving: boolean;
    onScoreChange: (value: string) => void;
    onNoteChange: (value: string) => void;
}

export function EssayGradeCard({
    essay,
    score,
    note,
    saving,
    onScoreChange,
    onNoteChange,
}: EssayGradeCardProps) {
    return (
        <div className="cbt-grading-essay-card">
            <div className="cbt-grading-essay-question">
                <span className="cbt-grading-essay-question-title">
                    Soal esai {essay.order_number} · Maksimal {essay.max_weight}
                </span>
                <div className="fw-medium">{essay.stem}</div>
                {essay.rubric_note && (
                    <div className="small text-body-secondary mt-2">
                        <strong>Petunjuk penilaian:</strong> {essay.rubric_note}
                    </div>
                )}
                <div className="cbt-grading-essay-answer">
                    <span className="cbt-grading-essay-answer-title">
                        Jawaban siswa
                    </span>
                    {essay.answer_text || (
                        <em className="text-body-secondary">
                            Belum ada jawaban.
                        </em>
                    )}
                </div>
            </div>
            <div className="cbt-grading-essay-controls">
                <label className="cbt-grading-essay-control-label">
                    Nilai (0–{essay.max_weight})
                </label>
                <CFormInput
                    size="sm"
                    type="number"
                    step="0.5"
                    min="0"
                    max={essay.max_weight}
                    value={score}
                    onChange={(event) => onScoreChange(event.target.value)}
                />
                <label className="cbt-grading-essay-control-label">
                    Catatan guru
                </label>
                <CFormTextarea
                    rows={4}
                    placeholder="Tambahkan catatan jika perlu"
                    value={note}
                    onChange={(event) => onNoteChange(event.target.value)}
                />
                <span className="cbt-grading-save-state">
                    {saving ? "Menyimpan..." : "Tersimpan otomatis"}
                </span>
            </div>
        </div>
    );
}
