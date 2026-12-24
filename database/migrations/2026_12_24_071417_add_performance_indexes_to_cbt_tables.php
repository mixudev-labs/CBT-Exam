<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('audit_logs', function (Blueprint $table): void {
            $table->index(['school_id', 'created_at'], 'audit_logs_school_created_idx');
        });

        Schema::table('academic_years', function (Blueprint $table): void {
            $table->index(['school_id', 'is_active'], 'academic_years_school_active_idx');
        });

        Schema::table('class_groups', function (Blueprint $table): void {
            $table->index(['school_id', 'grade_level', 'name'], 'class_groups_school_grade_name_idx');
        });

        Schema::table('subjects', function (Blueprint $table): void {
            $table->index(['school_id', 'is_active', 'name'], 'subjects_school_active_name_idx');
        });

        Schema::table('rooms', function (Blueprint $table): void {
            $table->index(['school_id', 'is_active', 'name'], 'rooms_school_active_name_idx');
        });

        Schema::table('students', function (Blueprint $table): void {
            $table->index(['school_id', 'status', 'name'], 'students_school_status_name_idx');
        });

        Schema::table('question_banks', function (Blueprint $table): void {
            $table->index(['school_id', 'subject_id', 'is_shared'], 'question_banks_school_subj_shared_idx');
        });

        Schema::table('question_import_batches', function (Blueprint $table): void {
            $table->index(['school_id', 'status', 'created_at'], 'q_import_batches_school_status_created_idx');
        });

        Schema::table('exams', function (Blueprint $table): void {
            $table->index(['school_id', 'created_at'], 'exams_school_created_idx');
        });

        Schema::table('exam_selected_questions', function (Blueprint $table): void {
            $table->index(['exam_id', 'order_number'], 'exam_selected_q_exam_order_idx');
        });

        Schema::table('exam_sessions', function (Blueprint $table): void {
            $table->index(['exam_id', 'is_active', 'starts_at'], 'exam_sessions_exam_active_starts_idx');
        });

        Schema::table('exam_candidates', function (Blueprint $table): void {
            $table->index(['exam_id', 'exam_session_id'], 'exam_candidates_exam_session_idx');
        });

        Schema::table('exam_attempts', function (Blueprint $table): void {
            $table->index(['exam_session_id', 'status'], 'exam_attempts_session_status_idx');
        });

        Schema::table('incidents', function (Blueprint $table): void {
            $table->index(['status', 'created_at'], 'incidents_status_created_idx');
        });
    }

    public function down(): void
    {
        Schema::table('incidents', function (Blueprint $table): void {
            $table->dropIndex('incidents_status_created_idx');
        });

        Schema::table('exam_attempts', function (Blueprint $table): void {
            $table->dropIndex('exam_attempts_session_status_idx');
        });

        Schema::table('exam_candidates', function (Blueprint $table): void {
            $table->dropIndex('exam_candidates_exam_session_idx');
        });

        Schema::table('exam_sessions', function (Blueprint $table): void {
            $table->dropIndex('exam_sessions_exam_active_starts_idx');
        });

        Schema::table('exam_selected_questions', function (Blueprint $table): void {
            $table->dropIndex('exam_selected_q_exam_order_idx');
        });

        Schema::table('exams', function (Blueprint $table): void {
            $table->dropIndex('exams_school_created_idx');
        });

        Schema::table('question_import_batches', function (Blueprint $table): void {
            $table->dropIndex('q_import_batches_school_status_created_idx');
        });

        Schema::table('question_banks', function (Blueprint $table): void {
            $table->dropIndex('question_banks_school_subj_shared_idx');
        });

        Schema::table('students', function (Blueprint $table): void {
            $table->dropIndex('students_school_status_name_idx');
        });

        Schema::table('rooms', function (Blueprint $table): void {
            $table->dropIndex('rooms_school_active_name_idx');
        });

        Schema::table('subjects', function (Blueprint $table): void {
            $table->dropIndex('subjects_school_active_name_idx');
        });

        Schema::table('class_groups', function (Blueprint $table): void {
            $table->dropIndex('class_groups_school_grade_name_idx');
        });

        Schema::table('academic_years', function (Blueprint $table): void {
            $table->dropIndex('academic_years_school_active_idx');
        });

        Schema::table('audit_logs', function (Blueprint $table): void {
            $table->dropIndex('audit_logs_school_created_idx');
        });
    }
};
