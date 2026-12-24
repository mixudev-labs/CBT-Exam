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
use App\Modules\QuestionBank\Models\QuestionBank;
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
use Illuminate\Validation\Rule;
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

        return redirect()->route('exams.manage', $exam)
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
            'subject:id,name,code',
            'selectedQuestions.question:id,uuid,question_bank_id,question_type,stem,difficulty,default_weight,status,expected_answer_text',
            'selectedQuestions.question.options:id,question_id,is_correct',
            'selectedQuestions.question.questionBank:id,uuid,subject_id,name',
            'selectedQuestions.question.questionBank.subject:id,name',
            'snapshotQuestions:id,exam_id,order_number,stem',
            'sessions' => static function ($query): void {
                $query->with(['room:id,name', 'proctorAssignments.proctor:id,name'])
                    ->withCount('candidates')
                    ->orderBy('starts_at')
                    ->orderBy('id');
            },
            'candidates' => static function ($query): void {
                $query->with([
                    'session:id,uuid,name,starts_at,ends_at,is_active',
                    'student:id,nis,name,class_group_id',
                    'student.classGroup:id,name',
                ]);
            },
        ]);

        $sessionOrder = $exam->sessions->pluck('id')->flip();
        $sortedCandidates = $exam->candidates
            ->sortBy([
                static fn (ExamCandidate $c): int => $c->exam_session_id !== null
                    ? (int) ($sessionOrder->get($c->exam_session_id, PHP_INT_MAX))
                    : PHP_INT_MAX,
                static fn (ExamCandidate $c): string => $c->student->classGroup !== null ? $c->student->classGroup->name : '',
                static fn (ExamCandidate $c): string => $c->student->nis,
                static fn (ExamCandidate $c): string => $c->student->name,
            ])
            ->values();
        $exam->setRelation('candidates', $sortedCandidates);

        $subjects = Subject::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        $questionBanks = QuestionBank::query()
            ->where('school_id', $user->school_id)
            ->where('subject_id', $exam->subject_id)
            ->when(! $user->isAdminOrOperator(), static function ($q) use ($user): void {
                $q->where(static function ($sub) use ($user): void {
                    $sub->where('owner_id', $user->id)->orWhere('is_shared', true);
                });
            })
            ->withCount([
                'questions as active_questions_count' => static function ($q): void {
                    $q->where('status', '!=', 'archived');
                },
            ])
            ->orderBy('name')
            ->get(['id', 'uuid', 'subject_id', 'name', 'grade_level', 'is_shared']);

        $selectedQuestionsSummary = $exam->selectedQuestions
            ->map(static function (ExamSelectedQuestion $sq): ?array {
                $q = $sq->question;
                if (! $q) {
                    return null;
                }

                return [
                    'question_id' => $q->id,
                    'question_bank_id' => $q->question_bank_id,
                    'subject_id' => $q->questionBank->subject_id,
                    'bank_name' => $q->questionBank->name,
                    'subject_name' => $q->questionBank->subject->name,
                    'question_type' => $q->question_type,
                    'stem' => $q->stem,
                    'default_weight' => (float) $q->default_weight,
                    'status' => $q->status,
                ];
            })
            ->filter()
            ->values();

        $classes = ClassGroup::query()
            ->withCount([
                'students' => static fn ($q) => $q->where('status', 'active'),
            ])
            ->where('school_id', $user->school_id)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level']);

        $rooms = Room::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        $proctors = User::query()
            ->where('school_id', $user->school_id)
            ->whereIn('role', [RoleEnum::Proctor->value, RoleEnum::Teacher->value, RoleEnum::Operator->value])
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'role']);

        $readiness = $this->readinessChecker->check($exam);
        $hasAttempts = $exam->attempts()->exists();

        return Inertia::render('exams/manage', [
            'exam' => $exam,
            'subjects' => $subjects,
            'questionBanks' => $questionBanks,
            'selectedQuestionsSummary' => $selectedQuestionsSummary,
            'classes' => $classes,
            'rooms' => $rooms,
            'proctors' => $proctors,
            'readiness' => $readiness,
            'hasAttempts' => $hasAttempts,
        ]);
    }

    public function bankQuestions(Request $request, Exam $exam, QuestionBank $questionBank): JsonResponse
    {
        $this->authorizeModify($request->user(), $exam);
        $user = $request->user();
        abort_if($questionBank->school_id !== $user->school_id, 403);
        abort_if($questionBank->subject_id !== $exam->subject_id, 403);
        if (! $user->isAdminOrOperator() && $questionBank->owner_id !== $user->id && ! $questionBank->is_shared) {
            abort(403);
        }

        $search = trim((string) $request->query('search', ''));

        $questions = Question::query()
            ->where('question_bank_id', $questionBank->id)
            ->where('status', '!=', 'archived')
            ->when($search !== '', static fn ($q) => $q->where('stem', 'like', "%{$search}%"))
            ->orderBy('id')
            ->get(['id', 'uuid', 'question_bank_id', 'question_type', 'stem', 'difficulty', 'default_weight', 'status']);

        return ApiResponse::ok([
            'bank' => [
                'id' => $questionBank->id,
                'uuid' => $questionBank->uuid,
                'name' => $questionBank->name,
                'subject_id' => $questionBank->subject_id,
            ],
            'questions' => $questions,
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
            'question_ids' => ['present', 'array'],
            'question_ids.*' => ['integer'],
        ]);

        $user = $request->user();
        $orderedUniqueIds = array_values(array_unique(array_map('intval', $validated['question_ids'])));

        $validQuestions = $orderedUniqueIds === []
            ? collect()
            : Question::query()
                ->whereIn('id', $orderedUniqueIds)
                ->where('status', '!=', 'archived')
                ->whereHas('questionBank', static function ($q) use ($user): void {
                    $q->where('school_id', $user->school_id);
                    if (! $user->isAdminOrOperator()) {
                        $q->where(static function ($sub) use ($user): void {
                            $sub->where('owner_id', $user->id)->orWhere('is_shared', true);
                        });
                    }
                })
                ->get(['id', 'default_weight'])
                ->keyBy('id');

        DB::transaction(function () use ($exam, $orderedUniqueIds, $validQuestions): void {
            $exam->selectedQuestions()->delete();
            if ($orderedUniqueIds === []) {
                return;
            }

            $now = now();
            $rows = [];
            $order = 1;
            foreach ($orderedUniqueIds as $qId) {
                /** @var Question|null $question */
                $question = $validQuestions->get($qId);
                if (! $question) {
                    continue;
                }
                $rows[] = [
                    'exam_id' => $exam->id,
                    'question_id' => $question->id,
                    'order_number' => $order++,
                    'weight' => $question->default_weight,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            if ($rows !== []) {
                ExamSelectedQuestion::query()->insert($rows);
            }
        });

        $savedCount = $exam->selectedQuestions()->count();

        return back()->with('success', $savedCount > 0
            ? "{$savedCount} soal ujian berhasil disimpan."
            : 'Daftar soal ujian telah dikosongkan.');
    }

    public function storeSession(Request $request, Exam $exam): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'room_id' => [
                'nullable',
                Rule::exists('rooms', 'id')->where('school_id', $schoolId),
            ],
            'access_code' => ['nullable', 'string', 'max:20'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'late_entry_minutes' => ['integer', 'min:0', 'max:120'],
            'proctor_user_id' => [
                'nullable',
                Rule::exists('users', 'id')->where('school_id', $schoolId),
            ],
            'is_active' => ['boolean'],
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
            'is_active' => $validated['is_active'] ?? true,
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
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'room_id' => [
                'nullable',
                Rule::exists('rooms', 'id')->where('school_id', $schoolId),
            ],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'proctor_user_id' => [
                'nullable',
                Rule::exists('users', 'id')->where('school_id', $schoolId),
            ],
            'is_active' => ['boolean'],
        ], [
            'ends_at.after' => 'Waktu selesai sesi harus setelah waktu mulai.',
        ]);

        $session->update([
            'name' => $validated['name'],
            'room_id' => $validated['room_id'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $session->is_active,
        ]);

        if (! empty($validated['proctor_user_id'])) {
            ProctorAssignment::query()->updateOrCreate(
                ['exam_session_id' => $session->id],
                ['proctor_user_id' => $validated['proctor_user_id']],
            );
        } else {
            ProctorAssignment::query()->where('exam_session_id', $session->id)->delete();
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
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'class_group_id' => [
                'required',
                Rule::exists('class_groups', 'id')->where('school_id', $schoolId),
            ],
            'exam_session_id' => [
                'required',
                Rule::exists('exam_sessions', 'id')
                    ->where('exam_id', $exam->id)
                    ->where('is_active', true),
            ],
        ], [
            'exam_session_id.required' => 'Pilih sesi aktif terlebih dahulu sebelum menambahkan peserta.',
            'exam_session_id.exists' => 'Sesi yang dipilih tidak aktif atau tidak termasuk dalam ujian ini.',
        ]);

        /** @var ExamSession $targetSession */
        $targetSession = ExamSession::query()
            ->where('id', $validated['exam_session_id'])
            ->where('exam_id', $exam->id)
            ->firstOrFail();

        /** @var ClassGroup $classGroup */
        $classGroup = ClassGroup::query()
            ->where('id', $validated['class_group_id'])
            ->where('school_id', $schoolId)
            ->firstOrFail(['id', 'name']);

        $studentIds = Student::query()
            ->where('school_id', $schoolId)
            ->where('class_group_id', $classGroup->id)
            ->where('status', 'active')
            ->orderBy('nis')
            ->orderBy('name')
            ->pluck('id');

        if ($studentIds->isEmpty()) {
            return back()->with('error', "Tidak ada siswa aktif pada kelas {$classGroup->name}.");
        }

        $existingByStudent = ExamCandidate::query()
            ->where('exam_id', $exam->id)
            ->whereIn('student_id', $studentIds)
            ->get(['id', 'student_id', 'exam_session_id'])
            ->keyBy('student_id');

        $now = now();
        $rowsToInsert = [];
        $unassignedIdsToUpdate = [];
        $alreadyInOtherSession = 0;

        foreach ($studentIds as $studentId) {
            /** @var ExamCandidate|null $existing */
            $existing = $existingByStudent->get($studentId);
            if ($existing === null) {
                $rowsToInsert[] = [
                    'exam_id' => $exam->id,
                    'exam_session_id' => $targetSession->id,
                    'student_id' => $studentId,
                    'attendance_status' => 'pending',
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            } elseif ($existing->exam_session_id === null) {
                $unassignedIdsToUpdate[] = $existing->id;
            } elseif ($existing->exam_session_id !== $targetSession->id) {
                $alreadyInOtherSession++;
            }
        }

        DB::transaction(function () use ($rowsToInsert, $unassignedIdsToUpdate, $targetSession, $now): void {
            if ($rowsToInsert !== []) {
                ExamCandidate::query()->insert($rowsToInsert);
            }
            if ($unassignedIdsToUpdate !== []) {
                ExamCandidate::query()
                    ->whereIn('id', $unassignedIdsToUpdate)
                    ->update([
                        'exam_session_id' => $targetSession->id,
                        'updated_at' => $now,
                    ]);
            }
        });

        $added = count($rowsToInsert) + count($unassignedIdsToUpdate);

        if ($added === 0) {
            $detail = $alreadyInOtherSession > 0
                ? " ({$alreadyInOtherSession} siswa sudah terdaftar di sesi lain)"
                : '';

            return back()->with('success', "Semua siswa kelas {$classGroup->name} sudah terdaftar{$detail}.");
        }

        $extraNote = $alreadyInOtherSession > 0
            ? " ({$alreadyInOtherSession} siswa sudah terdaftar di sesi lain)"
            : '';

        return back()->with('success', "{$added} siswa kelas {$classGroup->name} ditambahkan ke {$targetSession->name}{$extraNote}.");
    }

    public function removeCandidate(Request $request, Exam $exam, ExamCandidate $candidate): RedirectResponse
    {
        $this->authorizeModify($request->user(), $exam);
        abort_if($candidate->exam_id !== $exam->id, 404);

        $hasAttempt = $exam->attempts()
            ->where('student_id', $candidate->student_id)
            ->exists();

        if ($hasAttempt) {
            return back()->with('error', 'Peserta tidak dapat dihapus karena sudah memiliki data pengerjaan.');
        }

        $candidate->delete();

        return back()->with('success', 'Peserta berhasil dihapus dari daftar ujian.');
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
