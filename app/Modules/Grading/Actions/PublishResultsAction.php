<?php

declare(strict_types=1);

namespace App\Modules\Grading\Actions;

use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\Grading\Models\ResultPublication;
use Illuminate\Support\Facades\DB;

class PublishResultsAction
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function publish(Exam $exam, User $actor, ?string $notes = null): ResultPublication
    {
        return DB::transaction(function () use ($exam, $actor, $notes): ResultPublication {
            $studentCount = $exam->attempts()
                ->whereIn('status', ['submitted', 'auto_submitted'])
                ->count();

            $now = now();
            $publication = ResultPublication::query()->updateOrCreate(
                ['exam_id' => $exam->id],
                [
                    'published_by' => $actor->id,
                    'published_at' => $now,
                    'student_count' => $studentCount,
                    'notes' => $notes,
                ],
            );

            $exam->update([
                'status' => 'results_published',
                'results_published_at' => $now,
                'results_published_by' => $actor->id,
            ]);

            $this->auditLogger->record(
                action: 'results.published',
                actor: $actor,
                entityType: 'Exam',
                entityId: $exam->id,
                description: "Menerbitkan hasil nilai ujian \"{$exam->title}\" untuk {$studentCount} peserta.",
                metadata: ['student_count' => $studentCount],
            );

            return $publication;
        });
    }
}
