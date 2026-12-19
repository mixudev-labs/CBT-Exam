<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\ExamDelivery\Actions\SaveAnswerAction;
use App\Modules\ExamDelivery\Actions\SubmitAttemptAction;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamDelivery\Services\AttemptLifecycleService;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamQuestion;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\Proctoring\Models\Incident;
use App\Modules\SchoolAdministration\Models\Student;
use App\Shared\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExamDeliveryController extends Controller
{
    public function __construct(
        private readonly AttemptLifecycleService $lifecycleService,
        private readonly SaveAnswerAction $saveAnswerAction,
        private readonly SubmitAttemptAction $submitAttemptAction,
    ) {}

    public function portal(Request $request): Response
    {
        $student = $this->resolveCurrentStudent($request);
        $sessionId = (int) $request->session()->get('student_exam_session_id');

        /** @var ExamSession|null $session */
        $session = $sessionId > 0
            ? ExamSession::query()->with(['exam.subject', 'exam.snapshotQuestions', 'exam.publication'])->find($sessionId)
            : null;

        $attempt = null;
        if ($session) {
            $attempt = ExamAttempt::query()
                ->where('exam_id', $session->exam_id)
                ->where('student_id', $student->id)
                ->latest('attempt_number')
                ->first();

            if ($attempt) {
                $attempt = $this->submitAttemptAction->autoSubmitIfExpired($attempt);
            }
        }

        // Nilai hanya boleh dikirim jika sudah diterbitkan
        $publishedScore = null;
        if ($session && $attempt && $session->exam->publication !== null && in_array($attempt->status, ['submitted', 'auto_submitted'], true)) {
            $publishedScore = $attempt->final_score_100;
        }

        return Inertia::render('student/portal', [
            'student' => [
                'name' => $student->name,
                'nis' => $student->nis,
                'class_name' => $student->classGroup?->name,
            ],
            'session' => $session ? [
                'id' => $session->id,
                'uuid' => $session->uuid,
                'name' => $session->name,
                'starts_at' => $session->starts_at->toIso8601String(),
                'ends_at' => $session->ends_at->toIso8601String(),
                'exam_title' => $session->exam->title,
                'subject_name' => $session->exam->subject?->name,
                'duration_minutes' => $session->exam->duration_minutes,
                'instructions' => $session->exam->instructions,
                'question_count' => $session->exam->snapshotQuestions->count(),
            ] : null,
            'attempt' => $attempt ? [
                'id' => $attempt->id,
                'uuid' => $attempt->uuid,
                'status' => $attempt->status,
                'started_at' => $attempt->started_at->toIso8601String(),
                'deadline_at' => $attempt->deadline_at->toIso8601String(),
                'submitted_at' => $attempt->submitted_at?->toIso8601String(),
                'published_score' => $publishedScore,
            ] : null,
            'serverNow' => now()->toIso8601String(),
        ]);
    }

    public function start(Request $request): RedirectResponse
    {
        $student = $this->resolveCurrentStudent($request);
        $sessionId = (int) $request->session()->get('student_exam_session_id');
        if ($sessionId <= 0) {
            return redirect()->route('student.portal')->with('error', 'Sesi ujian tidak ditemukan. Silakan masuk kembali dengan kode ujian.');
        }

        /** @var ExamSession $session */
        $session = ExamSession::query()->with('exam')->findOrFail($sessionId);
        $candidate = ExamCandidate::query()
            ->where('exam_id', $session->exam_id)
            ->where('student_id', $student->id)
            ->first();

        abort_if(! $candidate, 403, 'Anda tidak terdaftar sebagai peserta pada ujian ini.');

        $attempt = $this->lifecycleService->startOrResume($session->exam, $session, $student);
        $candidate->update(['attendance_status' => 'present']);

        return redirect()->route('student.exam', $attempt);
    }

    public function runner(Request $request, ExamAttempt $attempt): Response|RedirectResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id, 403, 'Anda tidak dapat membuka pengerjaan siswa lain.');

        $payload = $this->lifecycleService->buildStudentAttemptPayload($attempt);
        if (! in_array($payload['attempt']['status'], ['in_progress'], true)) {
            return redirect()->route('student.portal')
                ->with('success', 'Jawaban ujian Anda sudah terkumpul.');
        }

        return Inertia::render('student/exam-runner', $payload);
    }

    public function apiGetAttempt(Request $request, ExamAttempt $attempt): JsonResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id, 403);

        return ApiResponse::ok($this->lifecycleService->buildStudentAttemptPayload($attempt));
    }

    public function apiSaveAnswer(Request $request, ExamAttempt $attempt, ExamQuestion $examQuestion): JsonResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id, 403);

        $validated = $request->validate([
            'client_operation_id' => ['required', 'string', 'max:64'],
            'answer_version' => ['required', 'integer', 'min:1'],
            'selected_option_key' => ['nullable', 'string', 'max:20'],
            'answer_text' => ['nullable', 'string', 'max:10000'],
            'is_flagged' => ['nullable', 'boolean'],
            'client_changed_at' => ['nullable', 'date'],
        ]);

        $result = $this->saveAnswerAction->execute($attempt, $examQuestion, [
            'client_operation_id' => (string) $validated['client_operation_id'],
            'answer_version' => (int) $validated['answer_version'],
            'selected_option_key' => $validated['selected_option_key'] ?? null,
            'answer_text' => $validated['answer_text'] ?? null,
            'is_flagged' => isset($validated['is_flagged']) ? (bool) $validated['is_flagged'] : null,
            'client_changed_at' => $validated['client_changed_at'] ?? null,
        ]);

        return response()->json([
            'data' => $result['data'],
            'message' => $result['message'],
            'code' => $result['status'],
        ], $result['http_status']);
    }

    public function apiSyncBatch(Request $request, ExamAttempt $attempt): JsonResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id, 403);

        $validated = $request->validate([
            'operations' => ['required', 'array', 'max:100'],
            'operations.*.exam_question_id' => ['required', 'integer'],
            'operations.*.client_operation_id' => ['required', 'string', 'max:64'],
            'operations.*.answer_version' => ['required', 'integer', 'min:1'],
            'operations.*.selected_option_key' => ['nullable', 'string', 'max:20'],
            'operations.*.answer_text' => ['nullable', 'string', 'max:10000'],
            'operations.*.is_flagged' => ['nullable', 'boolean'],
            'operations.*.client_changed_at' => ['nullable', 'date'],
        ]);

        $results = [];
        foreach ($validated['operations'] as $op) {
            /** @var ExamQuestion|null $question */
            $question = ExamQuestion::query()->find((int) $op['exam_question_id']);
            if (! $question) {
                $results[] = [
                    'client_operation_id' => $op['client_operation_id'],
                    'status' => 'INVALID_QUESTION',
                ];

                continue;
            }
            $res = $this->saveAnswerAction->execute($attempt, $question, $op);
            $results[] = [
                'client_operation_id' => $op['client_operation_id'],
                'exam_question_id' => $question->id,
                'status' => $res['status'],
                'http_status' => $res['http_status'],
                'canonical_version' => $res['data']['canonical_version'] ?? null,
            ];
        }

        return ApiResponse::ok([
            'results' => $results,
            'server_now' => now()->toIso8601String(),
        ], 'Sinkronisasi selesai.');
    }

    public function apiSubmit(Request $request, ExamAttempt $attempt): JsonResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id, 403);

        $validated = $request->validate([
            'client_operation_id' => ['required', 'string', 'max:64'],
        ]);

        $final = $this->submitAttemptAction->execute($attempt, $validated['client_operation_id']);

        return ApiResponse::ok([
            'attempt_id' => $final->id,
            'status' => $final->status,
            'submitted_at' => $final->submitted_at?->toIso8601String(),
        ], 'Jawaban ujian berhasil dikumpulkan.');
    }

    public function apiHelpRequest(Request $request, ExamAttempt $attempt): JsonResponse
    {
        $student = $this->resolveCurrentStudent($request);
        abort_if($attempt->student_id !== $student->id || ! $attempt->exam_session_id, 403);

        $validated = $request->validate([
            'description' => ['required', 'string', 'max:500'],
        ]);

        Incident::query()->create([
            'exam_session_id' => $attempt->exam_session_id,
            'attempt_id' => $attempt->id,
            'student_id' => $student->id,
            'reported_by' => $request->user()->id,
            'category' => 'help_request',
            'description' => $validated['description'],
            'status' => 'pending',
        ]);

        return ApiResponse::ok(null, 'Permintaan bantuan telah dikirim ke pengawas ruangan.');
    }

    private function resolveCurrentStudent(Request $request): Student
    {
        $student = Student::query()
            ->with('classGroup')
            ->where('user_id', $request->user()->id)
            ->first();

        abort_if(! $student, 403, 'Profil peserta tidak ditemukan.');

        return $student;
    }
}
