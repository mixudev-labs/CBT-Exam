<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Models;

use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $exam_id
 * @property int|null $exam_session_id
 * @property int $student_id
 * @property string $attendance_status
 * @property Carbon|null $verified_at
 * @property int|null $verified_by
 */
class ExamCandidate extends Model
{
    protected $fillable = [
        'exam_id',
        'exam_session_id',
        'student_id',
        'attendance_status',
        'verified_at',
        'verified_by',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'verified_at' => 'datetime',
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
}
