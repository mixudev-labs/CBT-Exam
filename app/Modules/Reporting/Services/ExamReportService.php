<?php

declare(strict_types=1);

namespace App\Modules\Reporting\Services;

use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamManagement\Models\Exam;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class ExamReportService
{
    /**
     * @return array<string, mixed>
     */
    public function buildExamReport(Exam $exam): array
    {
        $exam->load([
            'subject',
            'academicYear',
            'snapshotQuestions',
            'sessions.room',
            'sessions.proctorAssignments.proctor',
            'sessions.incidents.student',
            'candidates.student.classGroup',
            'attempts.answers',
            'publication.publisher',
        ]);

        $attemptsByStudent = $exam->attempts->keyBy('student_id');
        $rows = [];
        $scores = [];

        foreach ($exam->candidates as $candidate) {
            $student = $candidate->student;
            $attempt = $attemptsByStudent->get($student->id);
            $score100 = $attempt?->final_score_100;
            if ($score100 !== null && in_array($attempt->status, ['submitted', 'auto_submitted'], true)) {
                $scores[] = (float) $score100;
            }

            $rows[] = [
                'nis' => $student->nis,
                'name' => $student->name,
                'class_name' => $student->classGroup !== null ? $student->classGroup->name : '-',
                'attendance_status' => $candidate->attendance_status,
                'attempt_status' => $attempt !== null ? $attempt->status : 'ready',
                'objective_score' => $attempt?->objective_score,
                'essay_score' => $attempt?->essay_score,
                'final_score_100' => $score100,
                'is_fully_graded' => $attempt !== null ? $attempt->is_fully_graded : false,
                'passed' => $score100 !== null ? $score100 >= (float) $exam->passing_score : null,
                'submitted_at' => $attempt?->submitted_at?->toIso8601String(),
            ];
        }

        sort($scores);
        $count = count($scores);
        $average = $count > 0 ? round(array_sum($scores) / $count, 2) : null;
        $median = null;
        if ($count > 0) {
            $mid = intdiv($count, 2);
            $median = $count % 2 === 0
                ? round(($scores[$mid - 1] + $scores[$mid]) / 2, 2)
                : $scores[$mid];
        }

        $passedCount = count(array_filter($scores, static fn (float $s): bool => $s >= (float) $exam->passing_score));

        // Analisis butir soal sederhana (facility/difficulty index)
        $itemStats = [];
        $submittedAttemptIds = $exam->attempts
            ->whereIn('status', ['submitted', 'auto_submitted'])
            ->pluck('id')
            ->all();

        $allAnswers = AttemptAnswer::query()
            ->whereIn('attempt_id', $submittedAttemptIds)
            ->get()
            ->groupBy('exam_question_id');

        foreach ($exam->snapshotQuestions as $question) {
            $qAnswers = $allAnswers->get($question->id, collect());
            $totalResponses = $qAnswers->count();
            $correctCount = $qAnswers->where('is_correct', true)->count();
            $facility = $totalResponses > 0 ? round($correctCount / $totalResponses, 2) : null;

            $itemStats[] = [
                'order_number' => $question->order_number,
                'question_type' => $question->question_type,
                'stem_excerpt' => mb_strimwidth(strip_tags($question->stem), 0, 90, '...'),
                'responses' => $totalResponses,
                'correct_count' => $correctCount,
                'facility_index' => $facility,
                'indicator_label' => match (true) {
                    $question->question_type === 'essay' => 'Koreksi Manual',
                    $facility === null => 'Belum Ada Data',
                    $facility >= 0.75 => 'Mudah',
                    $facility >= 0.35 => 'Sedang',
                    default => 'Sukar',
                },
            ];
        }

        return [
            'exam' => [
                'id' => $exam->id,
                'uuid' => $exam->uuid,
                'title' => $exam->title,
                'subject_name' => $exam->subject?->name,
                'academic_year' => $exam->academicYear?->displayLabel(),
                'passing_score' => (float) $exam->passing_score,
                'duration_minutes' => $exam->duration_minutes,
                'status' => $exam->status,
                'results_published_at' => $exam->publication?->published_at?->toIso8601String(),
                'publisher_name' => $exam->publication?->publisher?->name,
            ],
            'summary' => [
                'total_candidates' => $exam->candidates->count(),
                'submitted_count' => $count,
                'average_score' => $average,
                'median_score' => $median,
                'min_score' => $count > 0 ? $scores[0] : null,
                'max_score' => $count > 0 ? $scores[$count - 1] : null,
                'passed_count' => $passedCount,
                'pass_rate' => $count > 0 ? round(($passedCount / $count) * 100, 1) : null,
            ],
            'rows' => $rows,
            'item_stats' => $itemStats,
            'incidents_count' => $exam->sessions->sum(static fn ($s) => $s->incidents->count()),
        ];
    }

    public function exportGradesXlsx(Exam $exam): string
    {
        $report = $this->buildExamReport($exam);

        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Rekap Nilai');

        $sheet->fromArray(
            [
                ['Rekap Nilai Ujian', $report['exam']['title']],
                ['Mata Pelajaran', $report['exam']['subject_name'] ?? '-'],
                ['KKM', $report['exam']['passing_score']],
                ['Rata-rata', $report['summary']['average_score'] ?? '-'],
                [],
                ['NIS', 'Nama Siswa', 'Kelas', 'Kehadiran', 'Status Pengerjaan', 'Skor Objektif', 'Skor Esai', 'Nilai Akhir (0-100)', 'Keterangan'],
            ],
            null,
            'A1',
        );

        $rowIndex = 7;
        foreach ($report['rows'] as $row) {
            $statusKeterangan = $row['passed'] === null
                ? 'Belum Selesai'
                : ($row['passed'] ? 'Tuntas' : 'Belum Tuntas');

            $sheet->fromArray(
                [
                    $row['nis'],
                    $row['name'],
                    $row['class_name'],
                    $row['attendance_status'],
                    $row['attempt_status'],
                    $row['objective_score'] ?? '-',
                    $row['essay_score'] ?? '-',
                    $row['final_score_100'] ?? '-',
                    $statusKeterangan,
                ],
                null,
                "A{$rowIndex}",
            );
            $rowIndex++;
        }

        $tmp = tempnam(sys_get_temp_dir(), 'cbt_rekap_').'.xlsx';
        $writer = new Xlsx($spreadsheet);
        $writer->save($tmp);

        return $tmp;
    }
}
