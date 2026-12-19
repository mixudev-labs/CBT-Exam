<?php

declare(strict_types=1);

namespace App\Modules\Grading\Services;

use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use Illuminate\Support\Facades\DB;

/**
 * Penilaian objektif otomatis dari snapshot kunci di exam_questions.
 * Tidak pernah membaca bank soal aktif agar historis nilai tetap akurat.
 */
class ObjectiveGrader
{
    public function gradeAttempt(ExamAttempt $attempt): ExamAttempt
    {
        return DB::transaction(function () use ($attempt): ExamAttempt {
            $attempt->load(['exam.snapshotQuestions', 'answers']);

            $answersByQuestion = $attempt->answers->keyBy('exam_question_id');
            $objectiveScore = 0.0;
            $essayScore = 0.0;
            $maxScore = 0.0;
            $hasUngradedEssay = false;

            foreach ($attempt->exam->snapshotQuestions as $question) {
                $maxScore += (float) $question->weight;
                /** @var AttemptAnswer|null $answer */
                $answer = $answersByQuestion->get($question->id);

                if (in_array($question->question_type, ['single_choice', 'true_false'], true)) {
                    $expectedKey = strtoupper(trim((string) ($question->answer_key_json['correct_option_key'] ?? '')));
                    $studentKey = strtoupper(trim((string) ($answer !== null ? $answer->selected_option_key : '')));
                    $isCorrect = $expectedKey !== '' && $studentKey !== '' && $studentKey === $expectedKey;
                    $score = $isCorrect ? (float) $question->weight : 0.0;
                    $objectiveScore += $score;

                    if ($answer) {
                        $answer->update([
                            'is_correct' => $isCorrect,
                            'score' => $score,
                            'graded_at' => now(),
                        ]);
                    }
                } elseif ($question->question_type === 'short_answer') {
                    $expectedRaw = (string) ($question->answer_key_json['expected_text'] ?? '');
                    $accepted = array_filter(array_map(
                        static fn (string $s): string => mb_strtolower(trim($s)),
                        explode('|', $expectedRaw)
                    ));
                    $studentText = mb_strtolower(trim((string) ($answer !== null ? $answer->answer_text : '')));
                    $isCorrect = $studentText !== '' && in_array($studentText, $accepted, true);
                    $score = $isCorrect ? (float) $question->weight : 0.0;
                    $objectiveScore += $score;

                    if ($answer) {
                        $answer->update([
                            'is_correct' => $isCorrect,
                            'score' => $score,
                            'graded_at' => now(),
                        ]);
                    }
                } else {
                    // Esai wajib dikoreksi manual oleh guru
                    if ($answer && $answer->score !== null && $answer->graded_at !== null) {
                        $essayScore += (float) $answer->score;
                    } else {
                        $hasUngradedEssay = true;
                    }
                }
            }

            $totalScore = $objectiveScore + $essayScore;
            $final100 = $maxScore > 0 ? round(($totalScore / $maxScore) * 100, 2) : 0.0;

            $attempt->update([
                'objective_score' => round($objectiveScore, 2),
                'essay_score' => round($essayScore, 2),
                'total_score' => round($totalScore, 2),
                'max_score' => round($maxScore, 2),
                'final_score_100' => $final100,
                'is_fully_graded' => ! $hasUngradedEssay,
            ]);

            return $attempt->fresh() ?? $attempt;
        });
    }
}
