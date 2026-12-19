<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Services;

use App\Modules\ExamDelivery\Actions\SubmitAttemptAction;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Support\Facades\DB;

class AttemptLifecycleService
{
    public function __construct(
        private readonly SubmitAttemptAction $submitAttemptAction,
    ) {}

    public function startOrResume(Exam $exam, ExamSession $session, Student $student): ExamAttempt
    {
        return DB::transaction(function () use ($exam, $session, $student): ExamAttempt {
            /** @var ExamAttempt|null $existing */
            $existing = ExamAttempt::query()
                ->where('exam_id', $exam->id)
                ->where('student_id', $student->id)
                ->orderByDesc('attempt_number')
                ->lockForUpdate()
                ->first();

            if ($existing !== null) {
                $existing = $this->submitAttemptAction->autoSubmitIfExpired($existing);
                if ($existing->isOpen()) {
                    $existing->update(['last_seen_at' => now()]);
                }

                return $existing;
            }

            $exam->loadMissing('snapshotQuestions');
            $questionIds = $exam->snapshotQuestions->pluck('id')->map(static fn ($id): int => (int) $id)->values()->all();

            if ($exam->shuffle_questions) {
                shuffle($questionIds);
            }

            $optionOrders = [];
            foreach ($exam->snapshotQuestions as $question) {
                $options = $question->options_json ?? [];
                if ($options === []) {
                    continue;
                }
                $keys = array_map(static fn (array $o): string => (string) $o['key'], $options);
                if ($exam->shuffle_options && $question->question_type === 'single_choice') {
                    shuffle($keys);
                }
                $optionOrders[(string) $question->id] = $keys;
            }

            $now = now();
            $durationDeadline = $now->copy()->addMinutes($exam->duration_minutes);
            // Deadline tidak boleh melebihi batas akhir sesi
            $deadline = $durationDeadline->lessThan($session->ends_at)
                ? $durationDeadline
                : $session->ends_at->copy();

            return ExamAttempt::query()->create([
                'exam_id' => $exam->id,
                'exam_session_id' => $session->id,
                'student_id' => $student->id,
                'attempt_number' => 1,
                'status' => 'in_progress',
                'question_order_json' => $questionIds,
                'option_order_json' => $optionOrders === [] ? null : $optionOrders,
                'started_at' => $now,
                'deadline_at' => $deadline,
                'last_seen_at' => $now,
            ]);
        });
    }

    /**
     * Membangun payload soal yang aman bagi siswa — TIDAK pernah menyertakan answer_key_json.
     *
     * @return array<string, mixed>
     */
    public function buildStudentAttemptPayload(ExamAttempt $attempt): array
    {
        $attempt = $this->submitAttemptAction->autoSubmitIfExpired($attempt);
        $attempt->load(['exam.subject', 'exam.snapshotQuestions', 'answers', 'student.classGroup']);

        $questionsById = $attempt->exam->snapshotQuestions->keyBy('id');
        $answersByQuestion = $attempt->answers->keyBy('exam_question_id');
        $optionOrderMap = $attempt->option_order_json ?? [];

        $questions = [];
        foreach ($attempt->question_order_json as $qId) {
            $q = $questionsById->get($qId);
            if (! $q) {
                continue;
            }
            $perm = array_key_exists((string) $q->id, $optionOrderMap) ? $optionOrderMap[(string) $q->id] : null;
            $payload = $q->toStudentPayload($perm);

            $ans = $answersByQuestion->get($q->id);
            $payload['answer'] = [
                'selected_option_key' => $ans?->selected_option_key,
                'answer_text' => $ans?->answer_text,
                'is_flagged' => $ans !== null ? $ans->is_flagged : false,
                'answer_version' => $ans !== null ? $ans->answer_version : 0,
                'server_received_at' => $ans?->server_received_at?->toIso8601String(),
            ];

            $questions[] = $payload;
        }

        $now = now();
        $remainingSeconds = max(0, (int) $now->diffInSeconds($attempt->deadline_at, false));

        return [
            'attempt' => [
                'id' => $attempt->id,
                'uuid' => $attempt->uuid,
                'status' => $attempt->status,
                'started_at' => $attempt->started_at->toIso8601String(),
                'deadline_at' => $attempt->deadline_at->toIso8601String(),
                'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                'server_now' => $now->toIso8601String(),
                'remaining_seconds' => $remainingSeconds,
            ],
            'exam' => [
                'id' => $attempt->exam->id,
                'uuid' => $attempt->exam->uuid,
                'title' => $attempt->exam->title,
                'subject_name' => $attempt->exam->subject?->name,
                'instructions' => $attempt->exam->instructions,
                'duration_minutes' => $attempt->exam->duration_minutes,
                'navigation_mode' => $attempt->exam->navigation_mode,
                'track_focus_events' => $attempt->exam->track_focus_events,
                'total_questions' => count($questions),
            ],
            'student' => [
                'name' => $attempt->student->name,
                'nis' => $attempt->student->nis,
                'class_name' => $attempt->student->classGroup?->name,
            ],
            'questions' => $questions,
        ];
    }
}
