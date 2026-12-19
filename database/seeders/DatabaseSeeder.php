<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamSelectedQuestion;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\ExamManagement\Services\ExamPublisher;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\Proctoring\Models\ProctorAssignment;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\QuestionBank\Models\QuestionBank;
use App\Modules\QuestionBank\Models\QuestionOption;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Room;
use App\Modules\SchoolAdministration\Models\School;
use App\Modules\SchoolAdministration\Models\Student;
use App\Modules\SchoolAdministration\Models\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder data DEMO sintetis untuk pengembangan & uji coba lokal.
 * TIDAK berisi data siswa/sekolah nyata.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $school = School::query()->firstOrCreate(
            ['npsn' => '00000001'],
            [
                'name' => 'SMA Negeri 1 Harapan (Demo)',
                'address' => 'Jl. Pendidikan No. 1',
                'city' => 'Jakarta',
                'province' => 'DKI Jakarta',
                'phone' => '021-5550100',
                'email' => 'info@sma-harapan-demo.sch.id',
                'principal_name' => 'Drs. Hendra Wijaya (Demo)',
                'timezone' => 'Asia/Jakarta',
            ],
        );

        $year = AcademicYear::query()->firstOrCreate(
            ['school_id' => $school->id, 'name' => '2026/2027', 'semester' => 'Ganjil'],
            ['starts_on' => '2026-07-13', 'ends_on' => '2026-12-20', 'is_active' => true],
        );

        $demoPassword = Hash::make('password123');

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@cbt-demo.sch.id'],
            ['school_id' => $school->id, 'name' => 'Admin Demo', 'role' => RoleEnum::Admin->value, 'password' => $demoPassword, 'is_active' => true],
        );
        User::query()->firstOrCreate(
            ['email' => 'operator@cbt-demo.sch.id'],
            ['school_id' => $school->id, 'name' => 'Operator Demo', 'role' => RoleEnum::Operator->value, 'password' => $demoPassword, 'is_active' => true],
        );
        $teacher = User::query()->firstOrCreate(
            ['email' => 'guru@cbt-demo.sch.id'],
            ['school_id' => $school->id, 'name' => 'Ibu Sari Lestari (Demo)', 'role' => RoleEnum::Teacher->value, 'password' => $demoPassword, 'is_active' => true],
        );
        $proctor = User::query()->firstOrCreate(
            ['email' => 'pengawas@cbt-demo.sch.id'],
            ['school_id' => $school->id, 'name' => 'Pak Budi Santoso (Demo)', 'role' => RoleEnum::Proctor->value, 'password' => $demoPassword, 'is_active' => true],
        );
        User::query()->firstOrCreate(
            ['email' => 'kepsek@cbt-demo.sch.id'],
            ['school_id' => $school->id, 'name' => 'Drs. Hendra Wijaya (Demo)', 'role' => RoleEnum::Principal->value, 'password' => $demoPassword, 'is_active' => true],
        );

        $classXA = ClassGroup::query()->firstOrCreate(
            ['school_id' => $school->id, 'academic_year_id' => $year->id, 'name' => 'X-A'],
            ['grade_level' => 'X', 'major' => 'Umum', 'homeroom_teacher' => 'Ibu Sari Lestari (Demo)', 'is_active' => true],
        );
        ClassGroup::query()->firstOrCreate(
            ['school_id' => $school->id, 'academic_year_id' => $year->id, 'name' => 'XI IPA 1'],
            ['grade_level' => 'XI', 'major' => 'IPA', 'is_active' => true],
        );

        $math = Subject::query()->firstOrCreate(
            ['school_id' => $school->id, 'code' => 'MTK'],
            ['name' => 'Matematika', 'group_name' => 'Wajib', 'is_active' => true],
        );
        Subject::query()->firstOrCreate(
            ['school_id' => $school->id, 'code' => 'BIND'],
            ['name' => 'Bahasa Indonesia', 'group_name' => 'Wajib', 'is_active' => true],
        );

        $room = Room::query()->firstOrCreate(
            ['school_id' => $school->id, 'code' => 'LAB-1'],
            ['name' => 'Lab Komputer 1', 'capacity' => 36, 'location' => 'Lantai 2', 'is_active' => true],
        );

        $demoStudents = [
            ['nis' => '2026001', 'name' => 'Adi Pratama (Demo)', 'gender' => 'L'],
            ['nis' => '2026002', 'name' => 'Bunga Citra (Demo)', 'gender' => 'P'],
            ['nis' => '2026003', 'name' => 'Damar Kusuma (Demo)', 'gender' => 'L'],
        ];

        $students = [];
        foreach ($demoStudents as $s) {
            $students[] = Student::query()->firstOrCreate(
                ['school_id' => $school->id, 'nis' => $s['nis']],
                ['class_group_id' => $classXA->id, 'name' => $s['name'], 'gender' => $s['gender'], 'status' => 'active'],
            );
        }

        // Bank soal demo
        $bank = QuestionBank::query()->firstOrCreate(
            ['school_id' => $school->id, 'subject_id' => $math->id, 'owner_id' => $teacher->id, 'name' => 'Bank Soal Matematika X-A (Demo)'],
            ['grade_level' => 'X', 'description' => 'Contoh soal untuk uji coba alur ujian CBT.', 'is_shared' => true],
        );

        if ($bank->questions()->count() === 0) {
            $q1 = Question::query()->create([
                'question_bank_id' => $bank->id,
                'created_by' => $teacher->id,
                'question_type' => 'single_choice',
                'stem' => 'Jika 3x + 5 = 20, maka nilai x adalah...',
                'topic' => 'Persamaan Linear',
                'difficulty' => 'easy',
                'default_weight' => 2,
                'status' => 'active',
            ]);
            foreach ([['A', '3', false], ['B', '4', false], ['C', '5', true], ['D', '6', false]] as $idx => [$k, $c, $ok]) {
                QuestionOption::query()->create(['question_id' => $q1->id, 'option_key' => $k, 'content' => $c, 'is_correct' => $ok, 'sort_order' => $idx + 1]);
            }

            $q2 = Question::query()->create([
                'question_bank_id' => $bank->id,
                'created_by' => $teacher->id,
                'question_type' => 'true_false',
                'stem' => 'Bilangan prima terkecil adalah 2.',
                'topic' => 'Bilangan',
                'difficulty' => 'easy',
                'default_weight' => 2,
                'status' => 'active',
            ]);
            QuestionOption::query()->create(['question_id' => $q2->id, 'option_key' => 'T', 'content' => 'Benar', 'is_correct' => true, 'sort_order' => 1]);
            QuestionOption::query()->create(['question_id' => $q2->id, 'option_key' => 'F', 'content' => 'Salah', 'is_correct' => false, 'sort_order' => 2]);

            $q3 = Question::query()->create([
                'question_bank_id' => $bank->id,
                'created_by' => $teacher->id,
                'question_type' => 'short_answer',
                'stem' => 'Hasil dari 15 × 4 adalah...',
                'topic' => 'Aritmetika',
                'difficulty' => 'easy',
                'default_weight' => 2,
                'expected_answer_text' => '60',
                'status' => 'active',
            ]);

            $q4 = Question::query()->create([
                'question_bank_id' => $bank->id,
                'created_by' => $teacher->id,
                'question_type' => 'essay',
                'stem' => 'Jelaskan langkah menyelesaikan persamaan kuadrat dengan metode pemfaktoran!',
                'topic' => 'Persamaan Kuadrat',
                'difficulty' => 'medium',
                'default_weight' => 4,
                'expected_answer_text' => 'Rubrik: tulis bentuk umum, cari dua faktor, samakan masing-masing nol.',
                'status' => 'active',
            ]);

            // Buat 1 ujian demo siap dikerjakan siswa dengan kode UJIAN1
            $exam = Exam::query()->create([
                'school_id' => $school->id,
                'academic_year_id' => $year->id,
                'subject_id' => $math->id,
                'created_by' => $teacher->id,
                'title' => 'Penilaian Harian Matematika X-A (Demo)',
                'exam_type' => 'daily',
                'instructions' => 'Bacalah setiap soal dengan saksama. Pastikan koneksi stabil dan periksa ringkasan sebelum mengumpulkan.',
                'duration_minutes' => 60,
                'shuffle_questions' => false,
                'shuffle_options' => false,
                'navigation_mode' => 'free',
                'passing_score' => 75,
                'status' => 'draft',
            ]);

            foreach ([$q1, $q2, $q3, $q4] as $idx => $q) {
                ExamSelectedQuestion::query()->create([
                    'exam_id' => $exam->id,
                    'question_id' => $q->id,
                    'order_number' => $idx + 1,
                    'weight' => $q->default_weight,
                ]);
            }

            $session = ExamSession::query()->create([
                'exam_id' => $exam->id,
                'room_id' => $room->id,
                'name' => 'Sesi 1 — Lab Komputer 1',
                'access_code' => 'UJIAN1',
                'starts_at' => now()->subMinutes(15),
                'ends_at' => now()->addHours(4),
                'late_entry_minutes' => 30,
                'is_active' => true,
            ]);

            ProctorAssignment::query()->firstOrCreate([
                'exam_session_id' => $session->id,
                'proctor_user_id' => $proctor->id,
            ]);

            foreach ($students as $student) {
                ExamCandidate::query()->create([
                    'exam_id' => $exam->id,
                    'exam_session_id' => $session->id,
                    'student_id' => $student->id,
                ]);
            }

            app(ExamPublisher::class)->publish($exam, $admin);
        }
    }
}
