<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Models;

use App\Concerns\HasRouteUuid;
use App\Modules\ExamManagement\Models\Exam;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $uuid
 * @property int $exam_id
 * @property int|null $exam_session_id
 * @property int $student_id
 * @property int $attempt_number
 * @property string $status
 * @property list<int> $question_order_json
 * @property array<string, list<string>>|null $option_order_json
 * @property Carbon $started_at
 * @property Carbon $deadline_at
 * @property int $extra_minutes_granted
 * @property Carbon|null $submitted_at
 * @property string|null $submit_operation_id
 * @property Carbon|null $last_seen_at
 * @property float|null $objective_score
 * @property float|null $essay_score
 * @property float|null $total_score
 * @property float|null $max_score
 * @property float|null $final_score_100
 * @property bool $is_fully_graded
 * @property string|null $invalidation_reason
 */
class ExamAttempt extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'exam_id',
        'exam_session_id',
        'student_id',
        'attempt_number',
        'status',
        'question_order_json',
        'option_order_json',
        'started_at',
        'deadline_at',
        'extra_minutes_granted',
        'submitted_at',
        'submit_operation_id',
        'last_seen_at',
        'objective_score',
        'essay_score',
        'total_score',
        'max_score',
        'final_score_100',
        'is_fully_graded',
        'invalidation_reason',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer',
            'question_order_json' => 'array',
            'option_order_json' => 'array',
            'started_at' => 'datetime',
            'deadline_at' => 'datetime',
            'extra_minutes_granted' => 'integer',
            'submitted_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'objective_score' => 'float',
            'essay_score' => 'float',
            'total_score' => 'float',
            'max_score' => 'float',
            'final_score_100' => 'float',
            'is_fully_graded' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Exam, $this>
     */
    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class);
    }

    /**
     * @return BelongsTo<ExamSession, $this>
     */
    public function session(): BelongsTo
    {
        return $this->belongsTo(ExamSession::class, 'exam_session_id');
    }

    /**
     * @return BelongsTo<Student, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * @return HasMany<AttemptAnswer, $this>
     */
    public function answers(): HasMany
    {
        return $this->hasMany(AttemptAnswer::class, 'attempt_id');
    }

    public function isOpen(): bool
    {
        return $this->status === 'in_progress';
    }

    public function isExpired(): bool
    {
        return now()->greaterThanOrEqualTo($this->deadline_at);
    }
}
