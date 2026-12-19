<?php

declare(strict_types=1);

namespace App\Modules\Grading\Actions;

use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\Grading\Models\GradeRevision;
use App\Modules\Grading\Services\ObjectiveGrader;
use Illuminate\Support\Facades\DB;

class ManualGradingAction
{
    public function __construct(
        private readonly ObjectiveGrader $objectiveGrader,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function scoreAnswer(
        AttemptAnswer $answer,
        float $newScore,
        ?string $note,
        string $reason,
        User $grader,
    ): ExamAttempt {
        $answer->loadMissing(['examQuestion', 'attempt']);
        $maxWeight = (float) $answer->examQuestion->weight;
        $clampedScore = max(0.0, min($newScore, $maxWeight));

        $attempt = DB::transaction(function () use ($answer, $clampedScore, $note, $reason, $grader): ExamAttempt {
            $oldScore = $answer->score;

            if ($oldScore !== null && abs($oldScore - $clampedScore) > 0.0001) {
                GradeRevision::query()->create([
                    'attempt_answer_id' => $answer->id,
                    'changed_by' => $grader->id,
                    'old_score' => $oldScore,
                    'new_score' => $clampedScore,
                    'reason' => trim($reason) !== '' ? trim($reason) : 'Koreksi jawaban oleh guru',
                    'created_at' => now(),
                ]);
            }

            $answer->update([
                'score' => $clampedScore,
                'grader_note' => $note,
                'graded_by' => $grader->id,
                'graded_at' => now(),
            ]);

            return $this->objectiveGrader->gradeAttempt($answer->attempt);
        });

        $this->auditLogger->record(
            action: 'grade.updated',
            actor: $grader,
            entityType: 'AttemptAnswer',
            entityId: $answer->id,
            description: "Memberi/mengubah skor jawaban soal #{$answer->exam_question_id} menjadi {$clampedScore}.",
            metadata: [
                'attempt_id' => $attempt->id,
                'new_score' => $clampedScore,
                'reason' => $reason,
            ],
        );

        return $attempt;
    }
}
