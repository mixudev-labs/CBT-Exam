<?php

declare(strict_types=1);

namespace App\Modules\Grading\Models;

use App\Models\User;
use App\Modules\ExamDelivery\Models\AttemptAnswer;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $attempt_answer_id
 * @property int $changed_by
 * @property float|null $old_score
 * @property float $new_score
 * @property string $reason
 * @property Carbon $created_at
 */
class GradeRevision extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'attempt_answer_id',
        'changed_by',
        'old_score',
        'new_score',
        'reason',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'old_score' => 'float',
            'new_score' => 'float',
            'created_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<AttemptAnswer, $this>
     */
    public function answer(): BelongsTo
    {
        return $this->belongsTo(AttemptAnswer::class, 'attempt_answer_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
