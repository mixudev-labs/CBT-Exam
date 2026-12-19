<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /** @var list<string> */
    private array $tables = [
        'academic_years',
        'question_banks',
        'questions',
        'question_import_batches',
        'question_import_rows',
        'exams',
        'exam_sessions',
        'exam_questions',
        'exam_attempts',
        'attempt_answers',
        'incidents',
    ];

    public function up(): void
    {
        foreach ($this->tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->uuid('uuid')->nullable()->after('id');
            });

            DB::table($tableName)
                ->whereNull('uuid')
                ->orderBy('id')
                ->eachById(function (object $row) use ($tableName): void {
                    DB::table($tableName)
                        ->where('id', $row->id)
                        ->update(['uuid' => (string) Str::uuid()]);
                });
            Schema::table($tableName, function (Blueprint $table): void {
                $table->unique('uuid');
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table): void {
                $table->dropUnique([$table->getTable().'_uuid_unique']);
                $table->dropColumn('uuid');
            });
        }
    }
};
