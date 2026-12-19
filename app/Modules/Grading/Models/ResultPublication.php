<?php

declare(strict_types=1);

namespace App\Modules\Grading\Models;

use App\Models\User;
use App\Modules\ExamManagement\Models\Exam;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $exam_id
 * @property int $published_by
 * @property Carbon $published_at
 * @property int $student_count
 * @property string|null $notes
 */
class ResultPublication extends Model
{
    protected $fillable = [
        'exam_id',
        'published_by',
        'published_at',
        'student_count',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'student_count' => 'integer',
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
     * @return BelongsTo<User, $this>
     */
    public function publisher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'published_by');
    }
}
