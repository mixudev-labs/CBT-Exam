<?php

declare(strict_types=1);

namespace App\Modules\Proctoring\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamDelivery\Actions\SubmitAttemptAction;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\Proctoring\Models\Incident;
use App\Shared\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProctoringController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly SubmitAttemptAction $submitAttemptAction,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = ExamSession::query()
            ->with(['exam.subject', 'room', 'proctorAssignments.proctor:id,name'])
            ->withCount(['candidates', 'incidents'])
            ->orderByDesc('starts_at');

        if ($user->role === RoleEnum::Proctor->value) {
            $query->whereHas('proctorAssignments', static fn ($q) => $q->where('proctor_user_id', $user->id));
        } else {
            $query->whereHas('exam', static fn ($q) => $q->where('school_id', $user->school_id));
        }

        return Inertia::render('proctoring/index', [
            'sessions' => $query->get(),
        ]);
    }

    public function showSession(Request $request, ExamSession $session): Response
    {
        $this->authorizeSession($request->user(), $session);
        $data = $this->buildSessionSnapshot($session);

        return Inertia::render('proctoring/session', $data);
    }

    public function apiSessionCandidates(Request $request, ExamSession $session): JsonResponse
    {
        $this->authorizeSession($request->user(), $session);

        return ApiResponse::ok($this->buildSessionSnapshot($session));
    }

    public function updateAttendance(Request $request, ExamSession $session): RedirectResponse
    {
        $this->authorizeSession($request->user(), $session);
        $validated = $request->validate([
            'candidate_id' => ['required', 'exists:exam_candidates,id'],
            'attendance_status' => ['required', 'in:pending,present,absent,excused'],
        ]);

        $candidate = ExamCandidate::query()
            ->where('id', $validated['candidate_id'])
            ->where('exam_id', $session->exam_id)
            ->firstOrFail();

        $candidate->update([
            'attendance_status' => $validated['attendance_status'],
            'verified_at' => now(),
            'verified_by' => $request->user()->id,
        ]);

        $this->auditLogger->record(
            'proctor.attendance_updated',
            $request->user(),
            'ExamCandidate',
            $candidate->id,
            "Memperbarui kehadiran siswa menjadi {$validated['attendance_status']}.",
            request: $request,
        );

        return back()->with('success', 'Status kehadiran berhasil diperbarui.');
    }

    public function storeIncident(Request $request, ExamSession $session): RedirectResponse
    {
        $this->authorizeSession($request->user(), $session);
        $validated = $request->validate([
            'student_id' => ['nullable', 'exists:students,id'],
            'category' => ['required', 'in:technical,help_request,connectivity,discipline,other'],
            'description' => ['required', 'string', 'max:1000'],
        ]);

        $incident = Incident::query()->create([
            'exam_session_id' => $session->id,
            'student_id' => $validated['student_id'] ?? null,
            'reported_by' => $request->user()->id,
            'category' => $validated['category'],
            'description' => $validated['description'],
            'status' => 'pending',
        ]);

        $this->auditLogger->record('proctor.incident_created', $request->user(), 'Incident', $incident->id, 'Mencatat kejadian pengawasan.', request: $request);

        return back()->with('success', 'Catatan kejadian berhasil disimpan.');
    }

    public function resolveIncident(Request $request, Incident $incident): RedirectResponse
    {
        $this->authorizeSession($request->user(), $incident->session);
        $validated = $request->validate([
            'resolution_note' => ['required', 'string', 'max:500'],
        ]);

        $incident->update([
            'status' => 'resolved',
            'resolution_note' => $validated['resolution_note'],
            'resolved_by' => $request->user()->id,
            'resolved_at' => now(),
        ]);

        return back()->with('success', 'Catatan kejadian ditandai selesai.');
    }

    public function extendTime(Request $request, ExamAttempt $attempt): RedirectResponse
    {
        $user = $request->user();
        abort_if($attempt->exam->school_id !== $user->school_id, 403);
        if (! $user->isAdminOrOperator() && $user->role !== RoleEnum::Proctor->value) {
            abort(403);
        }

        $validated = $request->validate([
            'extra_minutes' => ['required', 'integer', 'min:1', 'max:120'],
            'reason' => ['required', 'string', 'max:300'],
        ]);

        $attempt->update([
            'deadline_at' => $attempt->deadline_at->copy()->addMinutes((int) $validated['extra_minutes']),
            'extra_minutes_granted' => $attempt->extra_minutes_granted + (int) $validated['extra_minutes'],
        ]);

        $this->auditLogger->record(
            'proctor.time_extended',
            $user,
            'ExamAttempt',
            $attempt->id,
            "Menambah waktu {$validated['extra_minutes']} menit. Alasan: {$validated['reason']}",
            ['extra_minutes' => $validated['extra_minutes'], 'reason' => $validated['reason']],
            $request,
        );

        return back()->with('success', "Tambahan waktu {$validated['extra_minutes']} menit berhasil diberikan.");
    }

    public function forceSubmit(Request $request, ExamAttempt $attempt): RedirectResponse
    {
        $user = $request->user();
        abort_if($attempt->exam->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $user->role !== RoleEnum::Proctor->value, 403);

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:300'],
        ]);

        $this->submitAttemptAction->execute($attempt, 'force-submit-'.$user->id.'-'.time(), true);
        $this->auditLogger->record('proctor.force_submitted', $user, 'ExamAttempt', $attempt->id, "Mengakhiri pengerjaan siswa. Alasan: {$validated['reason']}", request: $request);

        return back()->with('success', 'Pengerjaan siswa telah diakhiri dan dikunci.');
    }

    public function incidentsList(Request $request): Response
    {
        $user = $request->user();
        $incidents = Incident::query()
            ->with(['session.exam', 'student:id,name,nis', 'reporter:id,name'])
            ->whereHas('session.exam', static fn ($q) => $q->where('school_id', $user->school_id))
            ->when($user->role === RoleEnum::Proctor->value, static function ($q) use ($user): void {
                $q->whereHas('session.proctorAssignments', static fn ($sq) => $sq->where('proctor_user_id', $user->id));
            })
            ->latest()
            ->paginate(20);

        return Inertia::render('proctoring/incidents', ['incidents' => $incidents]);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildSessionSnapshot(ExamSession $session): array
    {
        $session->load(['exam.subject', 'room', 'incidents.student:id,name,nis', 'incidents.reporter:id,name']);
        $candidates = ExamCandidate::query()
            ->with('student.classGroup')
            ->where('exam_id', $session->exam_id)
            ->where(static function ($q) use ($session): void {
                $q->where('exam_session_id', $session->id)
                    ->orWhereNull('exam_session_id');
            })
            ->orderBy('id')
            ->get();

        $attemptsByStudent = ExamAttempt::query()
            ->withCount('answers')
            ->where('exam_id', $session->exam_id)
            ->get()
            ->keyBy('student_id');

        $rows = $candidates->map(static function (ExamCandidate $c) use ($attemptsByStudent): array {
            $attempt = $attemptsByStudent->get($c->student_id);

            return [
                'candidate_id' => $c->id,
                'student_id' => $c->student_id,
                'nis' => $c->student->nis,
                'name' => $c->student->name,
                'class_name' => $c->student->classGroup !== null ? $c->student->classGroup->name : '-',
                'attendance_status' => $c->attendance_status,
                'attempt_id' => $attempt?->id,
                'attempt_uuid' => $attempt?->uuid,
                'attempt_status' => $attempt !== null ? $attempt->status : 'ready',
                'answers_count' => $attempt !== null ? $attempt->answers_count : 0,
                'deadline_at' => $attempt?->deadline_at?->toIso8601String(),
                'last_seen_at' => $attempt?->last_seen_at?->toIso8601String(),
            ];
        });

        return [
            'session' => [
                'id' => $session->id,
                'uuid' => $session->uuid,
                'name' => $session->name,
                'access_code' => $session->access_code,
                'starts_at' => $session->starts_at->toIso8601String(),
                'ends_at' => $session->ends_at->toIso8601String(),
                'exam_title' => $session->exam->title,
                'subject_name' => $session->exam->subject?->name,
                'room_name' => $session->room?->name,
            ],
            'candidates' => $rows,
            'incidents' => $session->incidents->sortByDesc('created_at')->values(),
            'server_now' => now()->toIso8601String(),
        ];
    }

    private function authorizeSession(User $user, ExamSession $session): void
    {
        abort_if($session->exam->school_id !== $user->school_id, 403);
        if ($user->role === RoleEnum::Proctor->value) {
            $assigned = $session->proctorAssignments()->where('proctor_user_id', $user->id)->exists();
            abort_if(! $assigned, 403, 'Anda tidak ditugaskan sebagai pengawas pada sesi ini.');
        } elseif (! $user->isAdminOrOperator()) {
            abort(403);
        }
    }
}
