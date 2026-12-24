<?php

declare(strict_types=1);

use App\Models\User;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\QuestionBank\Models\QuestionBank;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Student;
use App\Modules\SchoolAdministration\Models\Subject;
use Database\Seeders\DatabaseSeeder;

beforeEach(function (): void {
    $this->seed(DatabaseSeeder::class);
});

test('exam manage exposes question banks separately and fetches bank questions on demand', function (): void {
    $admin = User::query()->where('email', 'admin@cbt-demo.sch.id')->firstOrFail();
    $bindSubject = Subject::query()->where('code', 'BIND')->firstOrFail();

    $bankA = QuestionBank::query()->create([
        'school_id' => $admin->school_id,
        'subject_id' => $bindSubject->id,
        'owner_id' => $admin->id,
        'name' => 'Bank Soal B. Indonesia - Bab 1',
        'grade_level' => 'X',
        'is_shared' => true,
    ]);
    $bankB = QuestionBank::query()->create([
        'school_id' => $admin->school_id,
        'subject_id' => $bindSubject->id,
        'owner_id' => $admin->id,
        'name' => 'Bank Soal B. Indonesia - Bab 2',
        'grade_level' => 'X',
        'is_shared' => true,
    ]);

    $qA = Question::query()->create([
        'question_bank_id' => $bankA->id,
        'created_by' => $admin->id,
        'question_type' => 'essay',
        'stem' => 'Soal dari Bank Bab 1',
        'difficulty' => 'easy',
        'default_weight' => 5,
        'status' => 'active',
    ]);
    $qB = Question::query()->create([
        'question_bank_id' => $bankB->id,
        'created_by' => $admin->id,
        'question_type' => 'essay',
        'stem' => 'Soal dari Bank Bab 2',
        'difficulty' => 'medium',
        'default_weight' => 5,
        'status' => 'active',
    ]);

    $exam = Exam::query()->create([
        'school_id' => $admin->school_id,
        'subject_id' => $bindSubject->id,
        'created_by' => $admin->id,
        'title' => 'Ujian Bahasa Indonesia',
        'exam_type' => 'daily',
        'duration_minutes' => 60,
        'passing_score' => 75,
        'status' => 'draft',
    ]);

    $this->actingAs($admin)
        ->get("/exams/{$exam->uuid}/manage")
        ->assertOk();

    $this->actingAs($admin)
        ->getJson("/exams/{$exam->uuid}/question-banks/{$bankA->uuid}/questions")
        ->assertOk()
        ->assertJsonCount(1, 'data.questions')
        ->assertJsonPath('data.questions.0.id', $qA->id);

    $this->actingAs($admin)
        ->getJson("/exams/{$exam->uuid}/question-banks/{$bankB->uuid}/questions")
        ->assertOk()
        ->assertJsonCount(1, 'data.questions')
        ->assertJsonPath('data.questions.0.id', $qB->id);

    $this->actingAs($admin)
        ->put("/exams/{$exam->uuid}/questions", ['question_ids' => [$qA->id, $qB->id]])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->actingAs($admin)
        ->put("/exams/{$exam->uuid}/questions", ['question_ids' => [$qA->id, $qB->id]])
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($exam->selectedQuestions()->count())->toBe(2);
});

test('candidates are assigned to chosen active sessions in order and can be removed', function (): void {
    $admin = User::query()->where('email', 'admin@cbt-demo.sch.id')->firstOrFail();
    $subject = Subject::query()->where('code', 'MTK')->firstOrFail();
    $classXA = ClassGroup::query()->where('name', 'X-A')->firstOrFail();
    $classXI = ClassGroup::query()->where('name', 'XI IPA 1')->firstOrFail();

    Student::query()->create([
        'school_id' => $admin->school_id,
        'class_group_id' => $classXI->id,
        'nis' => '2026901',
        'name' => 'Siswa XI Demo',
        'gender' => 'L',
        'status' => 'active',
    ]);

    $exam = Exam::query()->create([
        'school_id' => $admin->school_id,
        'subject_id' => $subject->id,
        'created_by' => $admin->id,
        'title' => 'Ujian Multi Sesi',
        'exam_type' => 'daily',
        'duration_minutes' => 60,
        'passing_score' => 75,
        'status' => 'draft',
    ]);

    $session1 = ExamSession::query()->create([
        'exam_id' => $exam->id,
        'name' => 'Sesi 1',
        'access_code' => 'SESI01',
        'starts_at' => now()->addHour(),
        'ends_at' => now()->addHours(2),
        'is_active' => true,
    ]);
    $session2 = ExamSession::query()->create([
        'exam_id' => $exam->id,
        'name' => 'Sesi 2',
        'access_code' => 'SESI02',
        'starts_at' => now()->addHours(3),
        'ends_at' => now()->addHours(4),
        'is_active' => true,
    ]);
    $inactiveSession = ExamSession::query()->create([
        'exam_id' => $exam->id,
        'name' => 'Sesi Nonaktif',
        'access_code' => 'NONAKT',
        'starts_at' => now()->addHours(5),
        'ends_at' => now()->addHours(6),
        'is_active' => false,
    ]);

    $this->actingAs($admin)
        ->post("/exams/{$exam->uuid}/candidates/by-class", [
            'class_group_id' => $classXA->id,
            'exam_session_id' => $inactiveSession->id,
        ])
        ->assertSessionHasErrors('exam_session_id');

    $this->actingAs($admin)
        ->post("/exams/{$exam->uuid}/candidates/by-class", [
            'class_group_id' => $classXA->id,
            'exam_session_id' => $session1->id,
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->actingAs($admin)
        ->post("/exams/{$exam->uuid}/candidates/by-class", [
            'class_group_id' => $classXI->id,
            'exam_session_id' => $session2->id,
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(ExamCandidate::query()->where('exam_id', $exam->id)->where('exam_session_id', $session1->id)->count())->toBe(3)
        ->and(ExamCandidate::query()->where('exam_id', $exam->id)->where('exam_session_id', $session2->id)->count())->toBe(1);

    $candidate = ExamCandidate::query()->where('exam_id', $exam->id)->where('exam_session_id', $session2->id)->firstOrFail();

    $this->actingAs($admin)
        ->delete("/exams/{$exam->uuid}/candidates/{$candidate->id}")
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(ExamCandidate::query()->where('id', $candidate->id)->exists())->toBeFalse();
});

test('admin readiness page renders minimalist checks cleanly', function (): void {
    $admin = User::query()->where('email', 'admin@cbt-demo.sch.id')->firstOrFail();

    $this->actingAs($admin)
        ->get('/admin/readiness')
        ->assertOk();
});
