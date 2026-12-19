<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_attempts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->constrained('exams')->cascadeOnDelete();
            $table->foreignId('exam_session_id')->nullable()->constrained('exam_sessions')->nullOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->unsignedSmallInteger('attempt_number')->default(1);
            $table->string('status', 25)->default('in_progress'); // ready, in_progress, submitted, auto_submitted, invalidated
            $table->json('question_order_json'); // urutan exam_question_id konsisten per attempt
            $table->json('option_order_json')->nullable(); // permutasi opsi per exam_question_id
            $table->timestamp('started_at');
            $table->timestamp('deadline_at');
            $table->unsignedInteger('extra_minutes_granted')->default(0);
            $table->timestamp('submitted_at')->nullable();
            $table->string('submit_operation_id', 64)->nullable();
            $table->timestamp('last_seen_at')->nullable();
            $table->decimal('objective_score', 8, 2)->nullable();
            $table->decimal('essay_score', 8, 2)->nullable();
            $table->decimal('total_score', 8, 2)->nullable();
            $table->decimal('max_score', 8, 2)->nullable();
            $table->decimal('final_score_100', 6, 2)->nullable();
            $table->boolean('is_fully_graded')->default(false);
            $table->text('invalidation_reason')->nullable();
            $table->timestamps();

            $table->unique(['exam_id', 'student_id', 'attempt_number']);
            $table->index(['exam_id', 'status']);
            $table->index(['student_id', 'status']);
            $table->index(['status', 'deadline_at']);
        });

        Schema::create('attempt_answers', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('attempt_id')->constrained('exam_attempts')->cascadeOnDelete();
            $table->foreignId('exam_question_id')->constrained('exam_questions')->cascadeOnDelete();
            $table->string('selected_option_key', 20)->nullable();
            $table->longText('answer_text')->nullable();
            $table->boolean('is_flagged')->default(false);
            $table->unsignedInteger('answer_version')->default(1);
            $table->timestamp('client_changed_at')->nullable();
            $table->timestamp('server_received_at')->nullable();
            $table->boolean('is_correct')->nullable();
            $table->decimal('score', 8, 2)->nullable();
            $table->text('grader_note')->nullable();
            $table->foreignId('graded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('graded_at')->nullable();
            $table->timestamps();

            $table->unique(['attempt_id', 'exam_question_id']);
            $table->index(['exam_question_id']);
        });

        Schema::create('answer_operations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('attempt_id')->constrained('exam_attempts')->cascadeOnDelete();
            $table->foreignId('exam_question_id')->nullable()->constrained('exam_questions')->cascadeOnDelete();
            $table->string('client_operation_id', 64);
            $table->string('operation_type', 20)->default('save'); // save, flag, submit
            $table->unsignedInteger('answer_version')->default(1);
            $table->string('result_status', 30)->default('saved'); // saved, ignored_stale, rejected
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['attempt_id', 'client_operation_id']);
        });

        Schema::create('grade_revisions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('attempt_answer_id')->constrained('attempt_answers')->cascadeOnDelete();
            $table->foreignId('changed_by')->constrained('users')->restrictOnDelete();
            $table->decimal('old_score', 8, 2)->nullable();
            $table->decimal('new_score', 8, 2);
            $table->text('reason');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('incidents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_session_id')->constrained('exam_sessions')->cascadeOnDelete();
            $table->foreignId('attempt_id')->nullable()->constrained('exam_attempts')->nullOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('reported_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('category', 40)->default('technical'); // technical, help_request, connectivity, discipline, focus_signal, other
            $table->text('description');
            $table->string('status', 20)->default('pending'); // pending, in_handling, resolved
            $table->text('resolution_note')->nullable();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['exam_session_id', 'status']);
        });

        Schema::create('result_publications', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('exam_id')->unique()->constrained('exams')->cascadeOnDelete();
            $table->foreignId('published_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('published_at');
            $table->unsignedInteger('student_count')->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('result_publications');
        Schema::dropIfExists('incidents');
        Schema::dropIfExists('grade_revisions');
        Schema::dropIfExists('answer_operations');
        Schema::dropIfExists('attempt_answers');
        Schema::dropIfExists('exam_attempts');
    }
};
