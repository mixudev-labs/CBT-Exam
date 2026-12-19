<?php

declare(strict_types=1);

use App\Models\User;
use App\Modules\ExamDelivery\Actions\SaveAnswerAction;
use App\Modules\ExamDelivery\Actions\SubmitAttemptAction;
use App\Modules\ExamDelivery\Models\AnswerOperation;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use App\Modules\ExamDelivery\Services\AttemptLifecycleService;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\Grading\Actions\ManualGradingAction;
use App\Modules\Grading\Actions\PublishResultsAction;
use App\Modules\Grading\Models\GradeRevision;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\Reporting\Services\ExamReportService;
use App\Modules\SchoolAdministration\Models\Student;
use Database\Seeders\DatabaseSeeder;

beforeEach(function (): void {
    $this->seed(DatabaseSeeder::class);
});

test('exam snapshot stays immutable when source question bank is edited', function (): void {
    $exam = Exam::query()->firstOrFail();
    $snapshot = $exam->snapshotQuestions()->orderBy('order_number')->firstOrFail();
    $originalStem = $snapshot->stem;

    $source = Question::query()->findOrFail($snapshot->source_question_id);
    $source->update(['stem' => 'SOAL DIUBAH SETELAH UJIAN TERBIT']);

    $snapshot->refresh();
    expect($snapshot->stem)->toBe($originalStem);
});

test('student attempt payload never leaks answer keys', function (): void {
    $exam = Exam::query()->firstOrFail();
    $session = ExamSession::query()->firstOrFail();
    $student = Student::query()->where('nis', '2026001')->firstOrFail();

    $attempt = app(AttemptLifecycleService::class)->startOrResume($exam, $session, $student);
    $payload = app(AttemptLifecycleService::class)->buildStudentAttemptPayload($attempt);

    $json = json_encode($payload, JSON_THROW_ON_ERROR);
    expect($json)->not->toContain('answer_key_json')
        ->and($json)->not->toContain('correct_option_key')
        ->and($json)->not->toContain('is_correct')
        ->and($payload['questions'])->toHaveCount(4);
});

test('autosave guarantees idempotency and rejects stale out-of-order versions', function (): void {
    $exam = Exam::query()->firstOrFail();
    $session = ExamSession::query()->firstOrFail();
    $student = Student::query()->where('nis', '2026001')->firstOrFail();
    $question = $exam->snapshotQuestions()->orderBy('order_number')->firstOrFail();

    $attempt = app(AttemptLifecycleService::class)->startOrResume($exam, $session, $student);
    $saveAction = app(SaveAnswerAction::class);

    // Save v2
    $first = $saveAction->execute($attempt, $question, [
        'client_operation_id' => 'op-uuid-001',
        'answer_version' => 2,
        'selected_option_key' => 'C',
    ]);
    expect($first['http_status'])->toBe(200)
        ->and($first['duplicate'])->toBeFalse()
        ->and($first['stale'])->toBeFalse();

    // Retry duplicate operation ID
    $dup = $saveAction->execute($attempt, $question, [
        'client_operation_id' => 'op-uuid-001',
        'answer_version' => 2,
        'selected_option_key' => 'A',
    ]);
    expect($dup['http_status'])->toBe(200)
        ->and($dup['duplicate'])->toBeTrue();

    // Stale version 1 arrives late — MUST NOT overwrite v2 ("C")
    $stale = $saveAction->execute($attempt, $question, [
        'client_operation_id' => 'op-uuid-002',
        'answer_version' => 1,
        'selected_option_key' => 'A',
    ]);
    expect($stale['status'])->toBe('IGNORED_STALE')
        ->and($stale['stale'])->toBeTrue();

    $canonical = AttemptAnswer::query()
        ->where('attempt_id', $attempt->id)
        ->where('exam_question_id', $question->id)
        ->firstOrFail();

    expect($canonical->selected_option_key)->toBe('C')
        ->and($canonical->answer_version)->toBe(2)
        ->and(AnswerOperation::query()->where('attempt_id', $attempt->id)->count())->toBe(2);
});

test('save answer after server deadline auto submits and rejects write', function (): void {
    $exam = Exam::query()->firstOrFail();
    $session = ExamSession::query()->firstOrFail();
    $student = Student::query()->where('nis', '2026001')->firstOrFail();
    $question = $exam->snapshotQuestions()->orderBy('order_number')->firstOrFail();

    $attempt = app(AttemptLifecycleService::class)->startOrResume($exam, $session, $student);
    $attempt->update(['deadline_at' => now()->subMinute()]);

    $res = app(SaveAnswerAction::class)->execute($attempt->fresh(), $question, [
        'client_operation_id' => 'late-op-1',
        'answer_version' => 1,
        'selected_option_key' => 'C',
    ]);

    expect($res['http_status'])->toBe(409)
        ->and($res['status'])->toBe('ATTEMPT_EXPIRED')
        ->and($attempt->fresh()->status)->toBe('auto_submitted');
});

test('idor protection prevents student B from accessing student A attempt', function (): void {
    $this->post('/student/login', ['nis' => '2026001', 'access_code' => 'UJIAN1']);
    $this->post('/student/start');
    $exam = Exam::query()->firstOrFail();
    $studentA = Student::query()->where('nis', '2026001')->firstOrFail();
    $attemptA = $exam->attempts()->where('student_id', $studentA->id)->firstOrFail();
    $question = $exam->snapshotQuestions()->firstOrFail();

    // Switch session to student B
    $this->post('/logout');
    $this->post('/student/login', ['nis' => '2026002', 'access_code' => 'UJIAN1']);

    $this->getJson("/api/v1/attempts/{$attemptA->uuid}")->assertForbidden();
    $this->putJson("/api/v1/attempts/{$attemptA->uuid}/answers/{$question->uuid}", [
        'client_operation_id' => 'evil-op',
        'answer_version' => 1,
        'selected_option_key' => 'A',
    ])->assertForbidden();
    $this->postJson("/api/v1/attempts/{$attemptA->uuid}/submit", [
        'client_operation_id' => 'evil-submit',
    ])->assertForbidden();
});

test('submit is idempotent, objective grading works, essay revision is audited, and report builds', function (): void {
    $teacher = User::query()->where('email', 'guru@cbt-demo.sch.id')->firstOrFail();
    $exam = Exam::query()->with('snapshotQuestions')->firstOrFail();
    $session = ExamSession::query()->firstOrFail();
    $student = Student::query()->where('nis', '2026001')->firstOrFail();

    $attempt = app(AttemptLifecycleService::class)->startOrResume($exam, $session, $student);
    $saveAction = app(SaveAnswerAction::class);

    foreach ($exam->snapshotQuestions as $q) {
        if ($q->question_type === 'single_choice') {
            $saveAction->execute($attempt, $q, ['client_operation_id' => 'a-'.$q->id, 'answer_version' => 1, 'selected_option_key' => 'C']);
        } elseif ($q->question_type === 'true_false') {
            $saveAction->execute($attempt, $q, ['client_operation_id' => 'a-'.$q->id, 'answer_version' => 1, 'selected_option_key' => 'T']);
        } elseif ($q->question_type === 'short_answer') {
            $saveAction->execute($attempt, $q, ['client_operation_id' => 'a-'.$q->id, 'answer_version' => 1, 'answer_text' => '60']);
        } else {
            $saveAction->execute($attempt, $q, ['client_operation_id' => 'a-'.$q->id, 'answer_version' => 1, 'answer_text' => 'Penjelasan pemfaktoran']);
        }
    }

    $submitAction = app(SubmitAttemptAction::class);
    $first = $submitAction->execute($attempt, 'submit-op-1');
    $second = $submitAction->execute($attempt, 'submit-op-2');

    expect($first->status)->toBe('submitted')
        ->and($second->id)->toBe($first->id)
        ->and($first->objective_score)->toBe(6.0)
        ->and($first->is_fully_graded)->toBeFalse();

    $essayAnswer = AttemptAnswer::query()
        ->where('attempt_id', $first->id)
        ->whereHas('examQuestion', fn ($q) => $q->where('question_type', 'essay'))
        ->firstOrFail();

    $grader = app(ManualGradingAction::class);
    $graded = $grader->scoreAnswer($essayAnswer, 3.0, 'Cukup baik', 'Penilaian awal', $teacher);
    expect($graded->essay_score)->toBe(3.0)
        ->and($graded->final_score_100)->toBe(90.0)
        ->and($graded->is_fully_graded)->toBeTrue();

    // Revisi nilai menghasilkan record grade_revisions
    $grader->scoreAnswer($essayAnswer->fresh(), 4.0, 'Sempurna', 'Revisi setelah tinjauan', $teacher);
    expect(GradeRevision::query()->where('attempt_answer_id', $essayAnswer->id)->count())->toBe(1)
        ->and($attempt->fresh()->final_score_100)->toBe(100.0);

    app(PublishResultsAction::class)->publish($exam, $teacher);
    $report = app(ExamReportService::class)->buildExamReport($exam->fresh());
    expect($report['summary']['submitted_count'])->toBe(1)
        ->and($report['summary']['average_score'])->toBe(100.0)
        ->and($report['summary']['pass_rate'])->toBe(100.0);
});
