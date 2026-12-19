<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Actions;

use App\Modules\ExamDelivery\Models\AnswerOperation;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\Grading\Services\ObjectiveGrader;
use Illuminate\Support\Facades\DB;

/**
 * Pengumpulan jawaban idempoten dan auto-submit saat deadline server terlewati.
 */
class SubmitAttemptAction
{
    public function __construct(
        private readonly ObjectiveGrader $objectiveGrader,
    ) {}

    public function execute(ExamAttempt $attempt, string $clientOperationId, bool $isAutoSubmit = false): ExamAttempt
    {
        return DB::transaction(function () use ($attempt, $clientOperationId, $isAutoSubmit): ExamAttempt {
            /** @var ExamAttempt $locked */
            $locked = ExamAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if (! $locked->isOpen()) {
                // Idempoten: double click atau retry mengembalikan hasil yang sudah terkunci
                return $locked;
            }

            $now = now();
            $locked->update([
                'status' => $isAutoSubmit ? 'auto_submitted' : 'submitted',
                'submitted_at' => $now,
                'submit_operation_id' => $clientOperationId,
                'last_seen_at' => $now,
            ]);

            AnswerOperation::query()->firstOrCreate(
                [
                    'attempt_id' => $locked->id,
                    'client_operation_id' => $clientOperationId,
                ],
                [
                    'exam_question_id' => null,
                    'operation_type' => 'submit',
                    'answer_version' => 1,
                    'result_status' => 'saved',
                    'created_at' => $now,
                ],
            );

            return $this->objectiveGrader->gradeAttempt($locked);
        });
    }

    public function autoSubmitIfExpired(ExamAttempt $attempt): ExamAttempt
    {
        if ($attempt->isOpen() && $attempt->isExpired()) {
            return $this->execute($attempt, 'auto-submit-deadline-'.$attempt->id, true);
        }

        return $attempt;
    }
}
