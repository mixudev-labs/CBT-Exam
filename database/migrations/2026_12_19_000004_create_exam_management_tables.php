<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exams', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->restrictOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('title', 200);
            $table->string('exam_type', 40)->default('daily'); // daily, mid_term, final_term, remedial, makeup
            $table->text('instructions')->nullable();
            $table->unsignedInteger('duration_minutes')->default(60);
            $table->boolean('shuffle_questions')->default(false);
            $table->boolean('shuffle_options')->default(false);
            $table->string('navigation_mode', 20)->default('free'); // free, sequential
            $table->unsignedSmallInteger('max_attempts')->default(1);
            $table->decimal('passing_score', 6, 2)->default(75.00);
            $table->boolean('show_result_immediately')->default(false);
            $table->boolean('track_focus_events')->default(false);
            $table->string('status', 30)->default('draft'); // draft, review, scheduled, published, open, closed, grading, results_published, archived
            $table->timestamp('published_at')->nullable();
            $table->timestamp('results_published_at')->nullable();
            $table->foreignId('results_published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['school_id', 'status']);
            $table->index(['created_by', 'status']);
        });

        // Draft item sebelum ujian diterbitkan (referensi ke bank soal)
        Schema::create('exam_selected_questions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('questions')->restrictOnDelete();
            $table->unsignedInteger('order_number');
            $table->decimal('weight', 8, 2)->default(1.00);
            $table->timestamps();

            $table->unique(['exam_id', 'question_id']);
        });

        // Snapshot stabil saat ujian diterbitkan — perubahan bank soal tidak memengaruhi ujian ini
        Schema::create('exam_questions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->unsignedBigInteger('source_question_id')->nullable();
            $table->unsignedInteger('order_number');
            $table->string('question_type', 30);
            $table->longText('stem');
            $table->string('media_path')->nullable();
            $table->string('media_alt', 255)->nullable();
            $table->decimal('weight', 8, 2)->default(1.00);
            $table->json('options_json')->nullable(); // hanya key & content (tanpa is_correct!)
            $table->json('answer_key_json')->nullable(); // RAHASIA — dilarang dikirim ke siswa
            $table->text('rubric_note')->nullable();
            $table->timestamps();

            $table->unique(['exam_id', 'order_number']);
        });

        Schema::create('exam_sessions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('name', 100); // Sesi 1 / Gelombang A
            $table->string('access_code', 20);
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');
            $table->unsignedSmallInteger('late_entry_minutes')->default(15);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['exam_id', 'starts_at', 'ends_at']);
            $table->index(['access_code', 'is_active']);
        });

        Schema::create('exam_candidates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('exam_session_id')->nullable()->constrained('exam_sessions')->nullOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('attendance_status', 20)->default('pending'); // pending, present, absent, excused
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['exam_id', 'student_id']);
            $table->index(['exam_session_id', 'attendance_status']);
        });

        Schema::create('proctor_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_session_id')->constrained('exam_sessions')->cascadeOnDelete();
            $table->foreignId('proctor_user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['exam_session_id', 'proctor_user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proctor_assignments');
        Schema::dropIfExists('exam_candidates');
        Schema::dropIfExists('exam_sessions');
        Schema::dropIfExists('exam_questions');
        Schema::dropIfExists('exam_selected_questions');
        Schema::dropIfExists('exams');
    }
};
