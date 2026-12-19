<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamSelectedQuestion;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\ExamManagement\Services\ExamPublisher;
use App\Modules\ExamManagement\Services\ExamReadinessChecker;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\Proctoring\Models\ProctorAssignment;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Room;
use App\Modules\SchoolAdministration\Models\Student;
use App\Modules\SchoolAdministration\Models\Subject;
use App\Shared\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class ExamManagementController extends Controller
{
    public function __construct(
        private readonly ExamPublisher $examPublisher,
        private readonly ExamReadinessChecker $readinessChecker,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = Exam::query()
            ->with(['subject', 'creator:id,name'])
            ->withCount(['selectedQuestions', 'snapshotQuestions', 'sessions', 'candidates', 'attempts'])
            ->where('school_id', $user->school_id)
            ->latest();

        if ($user->role === RoleEnum::Teacher->value) {
            $query->where('created_by', $user->id);
        }

        $subjects = Subject::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('exams/index', [
            'exams' => $query->paginate(15),
            'subjects' => $subjects,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'exam_type' => ['required', 'in:daily,mid_term,final_term,remedial,makeup'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:300'],
            'passing_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'instructions' => ['nullable', 'string', 'max:2000'],
        ], [
            'title.required' => 'Nama ujian wajib diisi.',
            'duration_minutes.min' => 'Durasi ujian minimal 5 menit.',
        ]);

        $user = $request->user();
        $activeYear = AcademicYear::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->first();

        $exam = Exam::query()->create(array_merge($validated, [
            'school_id' => $user->school_id,
            'academic_year_id' => $activeYear?->id,
            'created_by' => $user->id,
            'status' => 'draft',
        ]));

        return redirect()->route('exams.manage', $exam->id)
            ->with('success', 'Draft ujian berhasil dibuat. Lanjutkan memilih soal, jadwal, dan peserta.');
    }

    public function manage(Request $request, Exam $exam): Response
    {
        $user = $request->user();
        abort_if($exam->school_id !== $user->school_id, 403);
        if ($user->role === RoleEnum::Teacher->value && $exam->created_by !== $user->id) {
            abort(403);
        }

        $exam->load([
            'subject',
            'selectedQuestions.question.options',
            'snapshotQuestions',
            'sessions.room',
            'sessions.proctorAssignments.proctor:id,name',
            'candidates.student.classGroup',
        ]);

        $availableQuestions = Question::query()
            ->with('questionBank:id,name,subject_id')
            ->whereHas('questionBank', static function ($q) use ($user, $exam): void {
                $q->where('school_id', $user->school_id)
                    ->where('subject_id', $exam->subject_id);
            })
            ->where('status', '!=', 'archived')
            ->orderBy('id', 'desc')
            ->limit(200)
            ->get();

        $classes = ClassGroup::query()
            ->withCount('students')
            ->where('school_id', $user->school_id)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get();

        $rooms = Room::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $proctors = User::query()
            ->where('school_id', $user->school_id)
            ->whereIn('role', [RoleEnum::Proctor->value, RoleEnum::Teacher->value, RoleEnum::Operator->value])
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'role']);

        $readiness = $this->readinessChecker->check($exam);

        return Inertia::render('exams/manage', [
            'exam' => $exam,
            'availableQuestions' => $availableQuestions,
            'classes' => $classes,
            'rooms' => $rooms,
            'proctors' => $proctors,
            'readiness' => $readiness,
            'hasAttempts' => $exam->attempts()->exists(),
        ]);
    }

    public function updateSettings(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:300'],
            'shuffle_questions' => ['boolean'],
            'shuffle_options' => ['boolean'],
            'navigation_mode' => ['required', 'in:free,sequential'],
            'passing_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'show_result_immediately' => ['boolean'],
            'track_focus_events' => ['boolean'],
        ]);

        $exam->update($validated);

        return back()->with('success', 'Pengaturan ujian berhasil diperbarui.');
    }

    public function syncQuestions(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);
        if ($exam->attempts()->exists()) {
            return back()->with('error', 'Daftar soal tidak dapat diubah karena siswa sudah mulai mengerjakan.');
        }

        $validated = $request->validate([
            'question_ids' => ['required', 'array'],
            'question_ids.*' => ['integer', 'exists:questions,id'],
        ]);

        DB::transaction(function () use ($exam, $validated): void {
            $exam->selectedQuestions()->delete();
            $order = 1;
            foreach (array_unique($validated['question_ids']) as $qId) {
                /** @var Question|null $question */
                $question = Question::query()->find((int) $qId);
                if (! $question) {
                    continue;
                }
                ExamSelectedQuestion::query()->create([
                    'exam_id' => $exam->id,
                    'question_id' => $question->id,
                    'order_number' => $order++,
                    'weight' => $question->default_weight,
                ]);
            }
        });

        return back()->with('success', 'Daftar soal ujian berhasil disimpan.');
    }

    public function storeSession(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'access_code' => ['nullable', 'string', 'max:20'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'late_entry_minutes' => ['integer', 'min:0', 'max:120'],
            'proctor_user_id' => ['nullable', 'exists:users,id'],
        ], [
            'ends_at.after' => 'Waktu selesai sesi harus setelah waktu mulai.',
        ]);

        $code = strtoupper(trim((string) ($validated['access_code'] ?? '')));
        if ($code === '') {
            $code = strtoupper(Str::random(6));
        }

        $session = ExamSession::query()->create([
            'exam_id' => $exam->id,
            'room_id' => $validated['room_id'] ?? null,
            'name' => $validated['name'],
            'access_code' => $code,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'late_entry_minutes' => (int) ($validated['late_entry_minutes'] ?? 15),
            'is_active' => true,
        ]);

        if (! empty($validated['proctor_user_id'])) {
            ProctorAssignment::query()->firstOrCreate([
                'exam_session_id' => $session->id,
                'proctor_user_id' => $validated['proctor_user_id'],
            ]);
        }

        return back()->with('success', "Sesi \"{$session->name}\" berhasil ditambahkan dengan kode {$code}.");
    }

    public function updateSession(Request $request, Exam $exam, ExamSession $session): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);
        abort_if($session->exam_id !== $exam->id, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'proctor_user_id' => ['nullable', 'exists:users,id'],
        ], [
            'ends_at.after' => 'Waktu selesai sesi harus setelah waktu mulai.',
        ]);

        $session->update([
            'name' => $validated['name'],
            'room_id' => $validated['room_id'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
        ]);

        if (! empty($validated['proctor_user_id'])) {
            ProctorAssignment::query()->updateOrCreate(
                ['exam_session_id' => $session->id],
                ['proctor_user_id' => $validated['proctor_user_id']],
            );
        }

        return back()->with('success', "Sesi {$session->name} berhasil diperbarui.");
    }

    public function rotateSessionCode(Request $request, Exam $exam, ExamSession $session): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);
        abort_if($session->exam_id !== $exam->id, 404);

        $newCode = strtoupper(Str::random(6));
        $session->update(['access_code' => $newCode]);

        $this->auditLogger->record('exam_session.code_rotated', $request->user(), 'ExamSession', $session->id, "Mengganti kode akses sesi \"{$session->name}\".", request: $request);

        return back()->with('success', "Kode akses baru sesi \"{$session->name}\": {$newCode}");
    }

    public function assignCandidatesByClass(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);

        $validated = $request->validate([
            'class_group_id' => ['required', 'exists:class_groups,id'],
            'exam_session_id' => ['nullable', 'exists:exam_sessions,id'],
        ]);

        $students = Student::query()
            ->where('school_id', $request->user()->school_id)
            ->where('class_group_id', $validated['class_group_id'])
            ->where('status', 'active')
            ->get();

        $added = 0;
        foreach ($students as $student) {
            $candidate = ExamCandidate::query()->firstOrCreate(
                ['exam_id' => $exam->id, 'student_id' => $student->id],
                ['exam_session_id' => $validated['exam_session_id'] ?? $exam->sessions()->first()?->id],
            );
            if ($candidate->wasRecentlyCreated) {
                $added++;
            }
        }

        return back()->with('success', "{$added} peserta dari kelas terpilih berhasil ditambahkan.");
    }

    public function publish(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);

        try {
            $this->examPublisher->publish($exam, $request->user());
        } catch (RuntimeException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', "Ujian \"{$exam->title}\" berhasil diterbitkan! Snapshot soal telah dikunci dengan aman.");
    }

    public function apiReadiness(Request $request, Exam $exam): JsonResponse
    {
        $this->authorizeModify($request->user(), $exam);

        return ApiResponse::ok($this->readinessChecker->check($exam));
    }

    private function authorizeModify(User $user, Exam $exam): void
    {
        abort_if($exam->school_id !== $user->school_id, 403);
        if (! $user->isAdminOrOperator() && $exam->created_by !== $user->id) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengubah ujian ini.');
        }
    }
}
