<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('question_banks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->restrictOnDelete();
            $table->foreignId('owner_id')->constrained('users')->restrictOnDelete();
            $table->string('name', 150);
            $table->string('grade_level', 10)->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_shared')->default(false);
            $table->timestamps();

            $table->index(['school_id', 'subject_id', 'owner_id']);
        });

        Schema::create('questions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('question_bank_id')->constrained('question_banks')->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('question_type', 30); // single_choice, true_false, short_answer, essay
            $table->longText('stem');
            $table->string('media_path')->nullable();
            $table->string('media_alt', 255)->nullable();
            $table->string('topic', 120)->nullable();
            $table->string('difficulty', 20)->default('medium'); // easy, medium, hard
            $table->decimal('default_weight', 8, 2)->default(1.00);
            $table->text('expected_answer_text')->nullable(); // untuk isian singkat / rubrik esai
            $table->text('explanation')->nullable();
            $table->string('status', 20)->default('draft'); // draft, active, archived
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();

            $table->index(['question_bank_id', 'status', 'question_type']);
        });

        Schema::create('question_options', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('question_id')->constrained('questions')->cascadeOnDelete();
            $table->string('option_key', 10); // A, B, C, D, E, T, F
            $table->longText('content');
            $table->string('media_path')->nullable();
            $table->boolean('is_correct')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['question_id', 'option_key']);
        });

        Schema::create('question_import_batches', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('question_bank_id')->constrained('question_banks')->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('original_filename', 255);
            $table->string('stored_path', 255);
            $table->string('file_type', 10); // docx, xlsx
            $table->unsignedBigInteger('file_size_bytes')->default(0);
            $table->string('status', 30)->default('pending_review'); // pending_review, committed, discarded, failed
            $table->unsignedInteger('total_rows')->default(0);
            $table->unsignedInteger('valid_rows')->default(0);
            $table->unsignedInteger('warning_rows')->default(0);
            $table->unsignedInteger('failed_rows')->default(0);
            $table->text('error_summary')->nullable();
            $table->timestamp('committed_at')->nullable();
            $table->timestamps();

            $table->index(['question_bank_id', 'status']);
        });

        Schema::create('question_import_rows', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('batch_id')->constrained('question_import_batches')->cascadeOnDelete();
            $table->unsignedInteger('row_number');
            $table->string('source_context', 100)->nullable(); // Baris 5 / Paragraf 12
            $table->string('question_type', 30)->default('single_choice');
            $table->longText('stem')->nullable();
            $table->json('options_json')->nullable();
            $table->string('answer_key', 255)->nullable();
            $table->decimal('weight', 8, 2)->default(1.00);
            $table->string('topic', 120)->nullable();
            $table->string('difficulty', 20)->default('medium');
            $table->string('media_path')->nullable();
            $table->string('status', 20)->default('needs_review'); // valid, needs_review, failed, imported, skipped
            $table->json('warnings_json')->nullable();
            $table->boolean('is_selected')->default(true);
            $table->timestamps();

            $table->unique(['batch_id', 'row_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_import_rows');
        Schema::dropIfExists('question_import_batches');
        Schema::dropIfExists('question_options');
        Schema::dropIfExists('questions');
        Schema::dropIfExists('question_banks');
    }
};
