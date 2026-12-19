<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Services;

use App\Modules\ExamManagement\Models\Exam;

class ExamReadinessChecker
{
    /**
     * @return array{ready: bool, checks: list<array{key: string, label: string, passed: bool, message: string}>, warnings: list<string>}
     */
    public function check(Exam $exam): array
    {
        $exam->loadMissing(['selectedQuestions.question.options', 'snapshotQuestions', 'sessions.proctorAssignments', 'candidates']);

        $checks = [];
        $warnings = [];

        $questionCount = $exam->snapshotQuestions->isNotEmpty()
            ? $exam->snapshotQuestions->count()
            : $exam->selectedQuestions->count();

        $checks[] = [
            'key' => 'questions',
            'label' => 'Soal Ujian',
            'passed' => $questionCount > 0,
            'message' => $questionCount > 0
                ? "{$questionCount} soal sudah dipilih."
                : 'Belum ada soal. Pilih minimal 1 soal dari Bank Soal.',
        ];

        $missingKeyCount = 0;
        if ($exam->snapshotQuestions->isEmpty()) {
            foreach ($exam->selectedQuestions as $item) {
                $q = $item->question;
                if ($q && ! $q->hasValidAnswerKey()) {
                    $missingKeyCount++;
                }
            }
        }

        $checks[] = [
            'key' => 'answer_keys',
            'label' => 'Kunci Jawaban Objektif',
            'passed' => $missingKeyCount === 0,
            'message' => $missingKeyCount === 0
                ? 'Semua soal objektif memiliki kunci jawaban.'
                : "Ada {$missingKeyCount} soal objektif yang belum memiliki kunci jawaban.",
        ];

        $sessionCount = $exam->sessions->count();
        $checks[] = [
            'key' => 'sessions',
            'label' => 'Jadwal & Sesi Ujian',
            'passed' => $sessionCount > 0,
            'message' => $sessionCount > 0
                ? "{$sessionCount} sesi/gelombang sudah diatur."
                : 'Belum ada jadwal sesi ujian. Tambahkan minimal 1 sesi beserta kode akses.',
        ];

        $candidateCount = $exam->candidates->count();
        $checks[] = [
            'key' => 'candidates',
            'label' => 'Daftar Peserta',
            'passed' => $candidateCount > 0,
            'message' => $candidateCount > 0
                ? "{$candidateCount} siswa terdaftar sebagai peserta."
                : 'Belum ada peserta ujian. Tambahkan kelas atau siswa peserta.',
        ];

        $checks[] = [
            'key' => 'duration',
            'label' => 'Durasi Pengerjaan',
            'passed' => $exam->duration_minutes >= 5,
            'message' => $exam->duration_minutes >= 5
                ? "Durasi {$exam->duration_minutes} menit."
                : 'Durasi minimal 5 menit.',
        ];

        foreach ($exam->sessions as $session) {
            if ($session->proctorAssignments->isEmpty()) {
                $warnings[] = "Sesi \"{$session->name}\" belum memiliki pengawas yang ditugaskan.";
            }
            if ($session->ends_at->lessThanOrEqualTo($session->starts_at)) {
                $checks[] = [
                    'key' => 'session_window_'.$session->id,
                    'label' => "Waktu Sesi {$session->name}",
                    'passed' => false,
                    'message' => 'Waktu selesai harus setelah waktu mulai.',
                ];
            }
        }

        $ready = ! collect($checks)->contains('passed', false);

        return [
            'ready' => $ready,
            'checks' => $checks,
            'warnings' => $warnings,
        ];
    }
}
