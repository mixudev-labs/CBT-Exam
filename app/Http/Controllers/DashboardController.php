<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\Proctoring\Models\Incident;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\QuestionBank\Models\QuestionImportBatch;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Student;
use App\Modules\SchoolAdministration\Models\Subject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->role === RoleEnum::Student->value) {
            return redirect()->route('student.portal');
        }

        $schoolId = $user->school_id;

        $stats = [];
        $upcomingExams = [];
        $pendingTasks = [];

        if ($user->isAdminOrOperator()) {
            $stats = [
                'students' => Student::query()->where('school_id', $schoolId)->where('status', 'active')->count(),
                'classes' => ClassGroup::query()->where('school_id', $schoolId)->count(),
                'subjects' => Subject::query()->where('school_id', $schoolId)->count(),
                'questions' => Question::query()->whereHas('questionBank', static fn ($q) => $q->where('school_id', $schoolId))->count(),
                'active_exams' => Exam::query()->where('school_id', $schoolId)->whereIn('status', ['published', 'open'])->count(),
                'open_incidents' => Incident::query()
                    ->where('status', '!=', 'resolved')
                    ->whereHas('session.exam', static fn ($q) => $q->where('school_id', $schoolId))
                    ->count(),
            ];

            $pendingImports = QuestionImportBatch::query()
                ->where('school_id', $schoolId)
                ->where('status', 'pending_review')
                ->count();

            if ($pendingImports > 0) {
                $pendingTasks[] = [
                    'title' => "{$pendingImports} unggahan soal menunggu pemeriksaan",
                    'href' => '/question-imports',
                    'tone' => 'warning',
                ];
            }

            if ($stats['open_incidents'] > 0) {
                $pendingTasks[] = [
                    'title' => "{$stats['open_incidents']} catatan kejadian pengawas belum selesai",
                    'href' => '/proctoring',
                    'tone' => 'danger',
                ];
            }

            $upcomingExams = Exam::query()
                ->with(['subject:id,name'])
                ->withCount('sessions')
                ->where('school_id', $schoolId)
                ->latest()
                ->limit(6)
                ->get()
                ->map(static fn (Exam $e): array => [
                    'id' => $e->id,
                    'uuid' => $e->uuid,
                    'title' => $e->title,
                    'subject_name' => $e->subject->name,
                    'status' => $e->status,
                    'duration_minutes' => $e->duration_minutes,
                    'sessions_count' => $e->sessions_count,
                ]);
        } elseif ($user->role === RoleEnum::Teacher->value) {
            $myQuestions = Question::query()->whereHas(
                'questionBank',
                static fn ($q) => $q->where('owner_id', $user->id)->orWhere('is_shared', true),
            );
            $myDraftQuestions = (clone $myQuestions)->where('status', 'draft')->count();
            $ungradedEssays = AttemptAnswer::query()
                ->whereNull('graded_at')
                ->whereHas('examQuestion', static fn ($q) => $q->where('question_type', 'essay'))
                ->whereHas('attempt.exam', static fn ($q) => $q->where('created_by', $user->id))
                ->count();

            $stats = [
                'questions' => (clone $myQuestions)->count(),
                'draft_questions' => $myDraftQuestions,
                'my_exams' => Exam::query()->where('created_by', $user->id)->count(),
                'ungraded_essays' => $ungradedEssays,
            ];

            if ($myDraftQuestions > 0) {
                $pendingTasks[] = [
                    'title' => "{$myDraftQuestions} soal masih berstatus draft dan perlu diperiksa",
                    'href' => '/questions',
                    'tone' => 'warning',
                ];
            }
            if ($ungradedEssays > 0) {
                $pendingTasks[] = [
                    'title' => "{$ungradedEssays} jawaban esai siswa menunggu koreksi Anda",
                    'href' => '/grading',
                    'tone' => 'info',
                ];
            }

            $upcomingExams = Exam::query()
                ->with(['subject:id,name'])
                ->withCount('sessions')
                ->where('created_by', $user->id)
                ->latest()
                ->limit(6)
                ->get()
                ->map(static fn (Exam $e): array => [
                    'id' => $e->id,
                    'uuid' => $e->uuid,
                    'title' => $e->title,
                    'subject_name' => $e->subject->name,
                    'status' => $e->status,
                    'duration_minutes' => $e->duration_minutes,
                    'sessions_count' => $e->sessions_count,
                ]);
        } elseif ($user->role === RoleEnum::Proctor->value) {
            $sessions = ExamSession::query()
                ->with(['exam:id,uuid,title,duration_minutes,subject_id', 'exam.subject:id,name', 'room:id,name'])
                ->withCount('candidates')
                ->whereHas('proctorAssignments', static fn ($q) => $q->where('proctor_user_id', $user->id))
                ->orderBy('starts_at')
                ->get();

            $sessionIds = $sessions->pluck('id')->all();

            $stats = [
                'assigned_sessions' => $sessions->count(),
                'active_attempts' => ExamAttempt::query()->whereIn('exam_session_id', $sessionIds)->where('status', 'in_progress')->count(),
                'submitted_attempts' => ExamAttempt::query()->whereIn('exam_session_id', $sessionIds)->whereIn('status', ['submitted', 'auto_submitted'])->count(),
                'open_incidents' => Incident::query()->whereIn('exam_session_id', $sessionIds)->where('status', '!=', 'resolved')->count(),
            ];

            $upcomingExams = $sessions->map(static fn (ExamSession $s): array => [
                'id' => $s->id,
                'uuid' => $s->uuid,
                'title' => "{$s->exam->title} — {$s->name}",
                'subject_name' => $s->room->name ?? 'Ruang belum diatur',
                'status' => $s->is_active ? 'open' : 'closed',
                'duration_minutes' => $s->exam->duration_minutes,
                'sessions_count' => $s->candidates_count,
            ]);
        } else {
            // Kepala Sekolah (read-only)
            $stats = [
                'total_exams' => Exam::query()->where('school_id', $schoolId)->count(),
                'published_results' => Exam::query()->where('school_id', $schoolId)->where('status', 'results_published')->count(),
                'total_students' => Student::query()->where('school_id', $schoolId)->where('status', 'active')->count(),
                'submitted_attempts' => ExamAttempt::query()->whereHas('exam', static fn ($q) => $q->where('school_id', $schoolId))->whereIn('status', ['submitted', 'auto_submitted'])->count(),
            ];

            $upcomingExams = Exam::query()
                ->with(['subject:id,name'])
                ->withCount('sessions')
                ->where('school_id', $schoolId)
                ->latest()
                ->limit(6)
                ->get()
                ->map(static fn (Exam $e): array => [
                    'id' => $e->id,
                    'uuid' => $e->uuid,
                    'title' => $e->title,
                    'subject_name' => $e->subject->name,
                    'status' => $e->status,
                    'duration_minutes' => $e->duration_minutes,
                    'sessions_count' => $e->sessions_count,
                ]);
        }

        return Inertia::render('dashboard/index', [
            'role' => $user->role,
            'stats' => $stats,
            'upcomingExams' => $upcomingExams,
            'pendingTasks' => $pendingTasks,
        ]);
    }
}
