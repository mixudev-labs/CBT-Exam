<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Models;

use App\Concerns\HasRouteUuid;
use App\Models\User;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use App\Modules\Grading\Models\ResultPublication;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use App\Modules\SchoolAdministration\Models\Subject;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $uuid
 * @property int $school_id
 * @property int|null $academic_year_id
 * @property int $subject_id
 * @property int $created_by
 * @property string $title
 * @property string $exam_type
 * @property string|null $instructions
 * @property int $duration_minutes
 * @property bool $shuffle_questions
 * @property bool $shuffle_options
 * @property string $navigation_mode
 * @property int $max_attempts
 * @property float $passing_score
 * @property bool $show_result_immediately
 * @property bool $track_focus_events
 * @property string $status
 * @property Carbon|null $published_at
 * @property Carbon|null $results_published_at
 * @property int|null $results_published_by
 */
class Exam extends Model
{
    use HasRouteUuid;

    public function toRoute(): string
    {
        return $this->uuid;
    }

    protected $fillable = [
        'school_id',
        'academic_year_id',
        'subject_id',
        'created_by',
        'title',
        'exam_type',
        'instructions',
        'duration_minutes',
        'shuffle_questions',
        'shuffle_options',
        'navigation_mode',
        'max_attempts',
        'passing_score',
        'show_result_immediately',
        'track_focus_events',
        'status',
        'published_at',
        'results_published_at',
        'results_published_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'shuffle_questions' => 'boolean',
            'shuffle_options' => 'boolean',
            'max_attempts' => 'integer',
            'passing_score' => 'float',
            'show_result_immediately' => 'boolean',
            'track_focus_events' => 'boolean',
            'published_at' => 'datetime',
            'results_published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Subject, $this>
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * @return BelongsTo<AcademicYear, $this>
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<ExamSelectedQuestion, $this>
     */
    public function selectedQuestions(): HasMany
    {
        return $this->hasMany(ExamSelectedQuestion::class)->orderBy('order_number');
    }

    /**
     * @return HasMany<ExamQuestion, $this>
     */
    public function snapshotQuestions(): HasMany
    {
        return $this->hasMany(ExamQuestion::class)->orderBy('order_number');
    }

    /**
     * @return HasMany<ExamSession, $this>
     */
    public function sessions(): HasMany
    {
        return $this->hasMany(ExamSession::class)->orderBy('starts_at')->orderBy('id');
    }

    /**
     * @return HasMany<ExamCandidate, $this>
     */
    public function candidates(): HasMany
    {
        return $this->hasMany(ExamCandidate::class);
    }

    /**
     * @return HasMany<ExamAttempt, $this>
     */
    public function attempts(): HasMany
    {
        return $this->hasMany(ExamAttempt::class);
    }

    /**
     * @return HasOne<ResultPublication, $this>
     */
    public function publication(): HasOne
    {
        return $this->hasOne(ResultPublication::class);
    }
}
