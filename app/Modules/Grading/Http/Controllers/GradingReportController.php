<?php

declare(strict_types=1);

namespace App\Modules\Grading\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\Grading\Actions\ManualGradingAction;
use App\Modules\Grading\Actions\PublishResultsAction;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\Reporting\Services\ExamReportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class GradingReportController extends Controller
{
    public function __construct(
        private readonly ManualGradingAction $manualGradingAction,
        private readonly PublishResultsAction $publishResultsAction,
        private readonly ExamReportService $reportService,
    ) {}

    public function gradingIndex(Request $request): Response
    {
        $user = $request->user();
        $examsQuery = Exam::query()
            ->with(['subject', 'publication'])
            ->withCount(['attempts', 'candidates'])
            ->where('school_id', $user->school_id)
            ->latest();

        if ($user->role === RoleEnum::Teacher->value) {
            $examsQuery->where('created_by', $user->id);
        }

        return Inertia::render('grading/index', [
            'exams' => $examsQuery->get(),
        ]);
    }

    public function gradingShow(Request $request, Exam $exam): Response
    {
        $user = $request->user();
        abort_if($exam->school_id !== $user->school_id, 403);
        if ($user->role === RoleEnum::Teacher->value && $exam->created_by !== $user->id) {
            abort(403);
        }

        $exam->load(['subject', 'publication.publisher:id,name']);

        $attempts = ExamAttempt::query()
            ->with([
                'student.classGroup',
                'answers.examQuestion',
            ])
            ->where('exam_id', $exam->id)
            ->whereIn('status', ['submitted', 'auto_submitted'])
            ->orderByDesc('submitted_at')
            ->get()
            ->map(static function (ExamAttempt $a): array {
                return [
                    'id' => $a->id,
                    'uuid' => $a->uuid,
                    'student_name' => $a->student->name,
                    'nis' => $a->student->nis,
                    'class_name' => $a->student->classGroup !== null ? $a->student->classGroup->name : '-',
                    'status' => $a->status,
                    'objective_score' => $a->objective_score,
                    'essay_score' => $a->essay_score,
                    'total_score' => $a->total_score,
                    'max_score' => $a->max_score,
                    'final_score_100' => $a->final_score_100,
                    'is_fully_graded' => $a->is_fully_graded,
                    'essays' => $a->answers
                        ->filter(static fn (AttemptAnswer $ans): bool => $ans->examQuestion->question_type === 'essay')
                        ->values()
                        ->map(static fn (AttemptAnswer $ans): array => [
                            'answer_id' => $ans->uuid,
                            'order_number' => $ans->examQuestion->order_number,
                            'stem' => $ans->examQuestion->stem,
                            'rubric_note' => $ans->examQuestion->rubric_note,
                            'max_weight' => (float) $ans->examQuestion->weight,
                            'answer_text' => $ans->answer_text,
                            'score' => $ans->score,
                            'grader_note' => $ans->grader_note,
                            'graded_at' => $ans->graded_at?->toIso8601String(),
                        ]),
                ];
            });

        return Inertia::render('grading/show', [
            'exam' => $exam,
            'attempts' => $attempts,
        ]);
    }

    public function scoreEssay(Request $request, AttemptAnswer $answer): RedirectResponse
    {
        $user = $request->user();
        $exam = $answer->attempt->exam;
        abort_if($exam->school_id !== $user->school_id, 403);
        if (! $user->isAdminOrOperator() && $exam->created_by !== $user->id) {
            abort(403);
        }

        $validated = $request->validate([
            'score' => ['required', 'numeric', 'min:0'],
            'grader_note' => ['nullable', 'string', 'max:1000'],
            'reason' => ['nullable', 'string', 'max:300'],
        ]);

        $this->manualGradingAction->scoreAnswer(
            $answer,
            (float) $validated['score'],
            $validated['grader_note'] ?? null,
            (string) ($validated['reason'] ?? 'Koreksi jawaban esai'),
            $user,
        );

        return back()->with('success', 'Skor esai berhasil disimpan.');
    }

    public function publishResults(Request $request, Exam $exam): RedirectResponse
    {
        $user = $request->user();
        abort_if($exam->school_id !== $user->school_id, 403);
        if (! $user->isAdminOrOperator() && $exam->created_by !== $user->id) {
            abort(403);
        }

        $this->publishResultsAction->publish($exam, $user, $request->input('notes'));

        return back()->with('success', 'Nilai ujian berhasil diterbitkan dan kini dapat dilihat siswa.');
    }

    public function reportsIndex(Request $request): Response
    {
        $user = $request->user();
        $examsQuery = Exam::query()
            ->with(['subject', 'publication'])
            ->withCount(['candidates', 'attempts'])
            ->where('school_id', $user->school_id)
            ->latest();

        if ($user->role === RoleEnum::Teacher->value) {
            $examsQuery->where('created_by', $user->id);
        }

        return Inertia::render('reports/index', [
            'exams' => $examsQuery->get(),
        ]);
    }

    public function reportShow(Request $request, Exam $exam): Response
    {
        $user = $request->user();
        abort_if($exam->school_id !== $user->school_id, 403);
        if ($user->role === RoleEnum::Teacher->value && $exam->created_by !== $user->id) {
            abort(403);
        }

        return Inertia::render('reports/show', $this->reportService->buildExamReport($exam));
    }

    public function exportExcel(Request $request, Exam $exam): BinaryFileResponse
    {
        $user = $request->user();
        abort_if($exam->school_id !== $user->school_id, 403);
        if ($user->role === RoleEnum::Teacher->value && $exam->created_by !== $user->id) {
            abort(403);
        }

        $path = $this->reportService->exportGradesXlsx($exam);
        $safeTitle = preg_replace('/[^A-Za-z0-9\-_]+/', '-', $exam->title) ?: 'ujian';

        return response()->download($path, "rekap-nilai-{$safeTitle}.xlsx")->deleteFileAfterSend(true);
    }
}
