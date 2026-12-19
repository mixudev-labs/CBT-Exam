<?php

declare(strict_types=1);

namespace App\Modules\Proctoring\Models;

use App\Models\User;
use App\Modules\ExamManagement\Models\ExamSession;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $exam_session_id
 * @property int $proctor_user_id
 */
class ProctorAssignment extends Model
{
    protected $fillable = [
        'exam_session_id',
        'proctor_user_id',
    ];

    /**
     * @return BelongsTo<ExamSession, $this>
     */
    public function session(): BelongsTo
    {
        return $this->belongsTo(ExamSession::class, 'exam_session_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function proctor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proctor_user_id');
    }
}
