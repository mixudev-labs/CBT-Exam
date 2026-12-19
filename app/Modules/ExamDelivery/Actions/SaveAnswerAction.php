<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Actions;

use App\Modules\ExamDelivery\Models\AnswerOperation;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamManagement\Models\ExamQuestion;
use Illuminate\Support\Facades\DB;

/**
 * Menyimpan jawaban siswa secara transaksional langsung ke database.
 * Menjamin idempotency melalui client_operation_id dan menolak penimpaan oleh versi lama.
 */
class SaveAnswerAction
{
    public function __construct(
        private readonly SubmitAttemptAction $submitAttemptAction,
    ) {}

    /**
     * @param  array{
     *     client_operation_id: string,
     *     answer_version: int,
     *     selected_option_key?: string|null,
     *     answer_text?: string|null,
     *     is_flagged?: bool|null,
     *     client_changed_at?: string|null
     * }  $payload
     * @return array{
     *     http_status: int,
     *     status: string,
     *     duplicate: bool,
     *     stale: bool,
     *     message: string,
     *     data: array<string, mixed>
     * }
     */
    public function execute(ExamAttempt $attempt, ExamQuestion $examQuestion, array $payload): array
    {
        if ($examQuestion->exam_id !== $attempt->exam_id) {
            return [
                'http_status' => 422,
                'status' => 'INVALID_QUESTION',
                'duplicate' => false,
                'stale' => false,
                'message' => 'Soal tidak termasuk dalam ujian ini.',
                'data' => [],
            ];
        }

        // Cek batas waktu resmi server
        if ($attempt->isOpen() && $attempt->isExpired()) {
            $this->submitAttemptAction->autoSubmitIfExpired($attempt);

            return [
                'http_status' => 409,
                'status' => 'ATTEMPT_EXPIRED',
                'duplicate' => false,
                'stale' => false,
                'message' => 'Waktu ujian telah berakhir. Jawaban sebelumnya telah dikumpulkan otomatis.',
                'data' => [
                    'attempt_status' => 'auto_submitted',
                    'deadline_at' => $attempt->deadline_at->toIso8601String(),
                    'server_now' => now()->toIso8601String(),
                ],
            ];
        }

        if (! $attempt->isOpen()) {
            return [
                'http_status' => 409,
                'status' => 'ATTEMPT_CLOSED',
                'duplicate' => false,
                'stale' => false,
                'message' => 'Ujian sudah dikumpulkan dan tidak dapat diubah.',
                'data' => [
                    'attempt_status' => $attempt->status,
                    'server_now' => now()->toIso8601String(),
                ],
            ];
        }

        $clientOpId = trim($payload['client_operation_id']);
        $incomingVersion = max(1, (int) $payload['answer_version']);

        return DB::transaction(function () use ($attempt, $examQuestion, $payload, $clientOpId, $incomingVersion): array {
            /** @var AnswerOperation|null $existingOp */
            $existingOp = AnswerOperation::query()
                ->where('attempt_id', $attempt->id)
                ->where('client_operation_id', $clientOpId)
                ->first();

            /** @var AttemptAnswer|null $current */
            $current = AttemptAnswer::query()
                ->where('attempt_id', $attempt->id)
                ->where('exam_question_id', $examQuestion->id)
                ->lockForUpdate()
                ->first();

            if ($existingOp !== null) {
                return [
                    'http_status' => 200,
                    'status' => 'SAVED',
                    'duplicate' => true,
                    'stale' => false,
                    'message' => 'Tersimpan',
                    'data' => [
                        'status' => 'SAVED',
                        'duplicate' => true,
                        'stale' => false,
                        'exam_question_id' => $examQuestion->id,
                        'canonical_version' => $current !== null ? $current->answer_version : $existingOp->answer_version,
                        'selected_option_key' => $current?->selected_option_key,
                        'answer_text' => $current?->answer_text,
                        'is_flagged' => $current !== null ? $current->is_flagged : false,
                        'server_received_at' => ($current !== null && $current->server_received_at !== null ? $current->server_received_at : now())->toIso8601String(),
                        'deadline_at' => $attempt->deadline_at->toIso8601String(),
                        'server_now' => now()->toIso8601String(),
                    ],
                ];
            }

            // Cegah request lama menimpa jawaban versi lebih baru
            if ($current !== null && $incomingVersion < $current->answer_version) {
                AnswerOperation::query()->create([
                    'attempt_id' => $attempt->id,
                    'exam_question_id' => $examQuestion->id,
                    'client_operation_id' => $clientOpId,
                    'operation_type' => 'save',
                    'answer_version' => $incomingVersion,
                    'result_status' => 'ignored_stale',
                    'created_at' => now(),
                ]);

                return [
                    'http_status' => 200,
                    'status' => 'IGNORED_STALE',
                    'duplicate' => false,
                    'stale' => true,
                    'message' => 'Versi jawaban lebih baru sudah tersimpan di server.',
                    'data' => [
                        'status' => 'IGNORED_STALE',
                        'duplicate' => false,
                        'stale' => true,
                        'exam_question_id' => $examQuestion->id,
                        'canonical_version' => $current->answer_version,
                        'selected_option_key' => $current->selected_option_key,
                        'answer_text' => $current->answer_text,
                        'is_flagged' => $current->is_flagged,
                        'server_received_at' => ($current->server_received_at ?? now())->toIso8601String(),
                        'deadline_at' => $attempt->deadline_at->toIso8601String(),
                        'server_now' => now()->toIso8601String(),
                    ],
                ];
            }

            $now = now();
            $updateData = [
                'answer_version' => $incomingVersion,
                'client_changed_at' => isset($payload['client_changed_at']) ? $payload['client_changed_at'] : $now,
                'server_received_at' => $now,
            ];

            if (array_key_exists('selected_option_key', $payload)) {
                $updateData['selected_option_key'] = $payload['selected_option_key'];
            }
            if (array_key_exists('answer_text', $payload)) {
                $updateData['answer_text'] = $payload['answer_text'];
            }
            if (array_key_exists('is_flagged', $payload) && $payload['is_flagged'] !== null) {
                $updateData['is_flagged'] = (bool) $payload['is_flagged'];
            }

            if ($current === null) {
                $current = AttemptAnswer::query()->create(array_merge([
                    'attempt_id' => $attempt->id,
                    'exam_question_id' => $examQuestion->id,
                ], $updateData));
            } else {
                $current->fill($updateData);
                $current->save();
            }

            AnswerOperation::query()->create([
                'attempt_id' => $attempt->id,
                'exam_question_id' => $examQuestion->id,
                'client_operation_id' => $clientOpId,
                'operation_type' => 'save',
                'answer_version' => $incomingVersion,
                'result_status' => 'saved',
                'created_at' => $now,
            ]);

            $attempt->update(['last_seen_at' => $now]);

            return [
                'http_status' => 200,
                'status' => 'SAVED',
                'duplicate' => false,
                'stale' => false,
                'message' => 'Tersimpan',
                'data' => [
                    'status' => 'SAVED',
                    'duplicate' => false,
                    'stale' => false,
                    'exam_question_id' => $examQuestion->id,
                    'canonical_version' => $current->answer_version,
                    'selected_option_key' => $current->selected_option_key,
                    'answer_text' => $current->answer_text,
                    'is_flagged' => $current->is_flagged,
                    'server_received_at' => $now->toIso8601String(),
                    'deadline_at' => $attempt->deadline_at->toIso8601String(),
                    'server_now' => $now->toIso8601String(),
                ],
            ];
        });
    }
}
