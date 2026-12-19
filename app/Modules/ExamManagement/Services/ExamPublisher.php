<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Services;

use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamQuestion;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Menerbitkan ujian dengan membuat snapshot soal stabil pada exam_questions.
 * Perubahan bank soal setelah publikasi tidak akan memengaruhi ujian yang sudah berjalan.
 */
class ExamPublisher
{
    public function __construct(
        private readonly ExamReadinessChecker $readinessChecker,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function publish(Exam $exam, User $actor): Exam
    {
        if ($exam->attempts()->exists()) {
            throw new RuntimeException('Ujian sudah memiliki pengerjaan siswa dan tidak dapat diterbitkan ulang secara destruktif.');
        }

        $readiness = $this->readinessChecker->check($exam);
        if (! $readiness['ready']) {
            $firstError = collect($readiness['checks'])->firstWhere('passed', false);
            throw new RuntimeException($firstError['message'] ?? 'Ujian belum siap diterbitkan.');
        }

        DB::transaction(function () use ($exam): void {
            $exam->load(['selectedQuestions.question.options']);

            // Bersihkan snapshot lama hanya jika belum ada attempt
            $exam->snapshotQuestions()->delete();

            foreach ($exam->selectedQuestions as $idx => $selected) {
                $question = $selected->question;
                if (! $question) {
                    continue;
                }

                $publicOptions = [];
                $answerKey = [];

                if (in_array($question->question_type, ['single_choice', 'true_false'], true)) {
                    foreach ($question->options as $opt) {
                        $publicOptions[] = [
                            'key' => $opt->option_key,
                            'content' => $opt->content,
                        ];
                        if ($opt->is_correct) {
                            $answerKey = ['correct_option_key' => $opt->option_key];
                        }
                    }
                } elseif ($question->question_type === 'short_answer') {
                    $answerKey = ['expected_text' => (string) $question->expected_answer_text];
                }

                ExamQuestion::query()->create([
                    'exam_id' => $exam->id,
                    'source_question_id' => $question->id,
                    'order_number' => $idx + 1,
                    'question_type' => $question->question_type,
                    'stem' => $question->stem,
                    'media_path' => $question->media_path,
                    'media_alt' => $question->media_alt,
                    'weight' => $selected->weight > 0 ? $selected->weight : $question->default_weight,
                    'options_json' => $publicOptions === [] ? null : $publicOptions,
                    'answer_key_json' => $answerKey === [] ? null : $answerKey,
                    'rubric_note' => $question->question_type === 'essay' ? $question->expected_answer_text : null,
                ]);
            }

            $exam->update([
                'status' => 'published',
                'published_at' => now(),
            ]);
        });

        $this->auditLogger->record(
            action: 'exam.published',
            actor: $actor,
            entityType: 'Exam',
            entityId: $exam->id,
            description: "Menerbitkan ujian \"{$exam->title}\" beserta snapshot soal.",
            metadata: ['question_count' => $exam->snapshotQuestions()->count()],
        );

        return $exam->fresh(['snapshotQuestions', 'sessions', 'candidates']) ?? $exam;
    }
}
