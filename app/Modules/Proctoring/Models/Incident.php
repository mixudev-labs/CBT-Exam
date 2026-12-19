<?php

declare(strict_types=1);

namespace App\Modules\Proctoring\Models;

use App\Concerns\HasRouteUuid;
use App\Models\User;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $exam_session_id
 * @property int|null $attempt_id
 * @property int|null $student_id
 * @property int|null $reported_by
 * @property string $category
 * @property string $description
 * @property string $status
 * @property string|null $resolution_note
 * @property int|null $resolved_by
 * @property Carbon|null $resolved_at
 */
class Incident extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'exam_session_id',
        'attempt_id',
        'student_id',
        'reported_by',
        'category',
        'description',
        'status',
        'resolution_note',
        'resolved_by',
        'resolved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'resolved_at' => 'datetime',
        ];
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
     * @return BelongsTo<User, $this>
     */
    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_by');
    }
}
