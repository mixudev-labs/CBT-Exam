<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Models;

use App\Concerns\HasRouteUuid;
use App\Modules\ExamManagement\Models\ExamQuestion;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $uuid
 * @property int $attempt_id
 * @property int $exam_question_id
 * @property string|null $selected_option_key
 * @property string|null $answer_text
 * @property bool $is_flagged
 * @property int $answer_version
 * @property Carbon|null $client_changed_at
 * @property Carbon|null $server_received_at
 * @property bool|null $is_correct
 * @property float|null $score
 * @property string|null $grader_note
 * @property int|null $graded_by
 * @property Carbon|null $graded_at
 */
class AttemptAnswer extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'attempt_id',
        'exam_question_id',
        'selected_option_key',
        'answer_text',
        'is_flagged',
        'answer_version',
        'client_changed_at',
        'server_received_at',
        'is_correct',
        'score',
        'grader_note',
        'graded_by',
        'graded_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_flagged' => 'boolean',
            'answer_version' => 'integer',
            'client_changed_at' => 'datetime',
            'server_received_at' => 'datetime',
            'is_correct' => 'boolean',
            'score' => 'float',
            'graded_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<ExamAttempt, $this>
     */
    public function attempt(): BelongsTo
    {
        return $this->belongsTo(ExamAttempt::class, 'attempt_id');
    }

    /**
     * @return BelongsTo<ExamQuestion, $this>
     */
    public function examQuestion(): BelongsTo
    {
        return $this->belongsTo(ExamQuestion::class, 'exam_question_id');
    }
}
