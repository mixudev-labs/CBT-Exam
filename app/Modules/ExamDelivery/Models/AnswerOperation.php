<?php

declare(strict_types=1);

namespace App\Modules\ExamDelivery\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $attempt_id
 * @property int|null $exam_question_id
 * @property string $client_operation_id
 * @property string $operation_type
 * @property int $answer_version
 * @property string $result_status
 * @property Carbon $created_at
 */
class AnswerOperation extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'attempt_id',
        'exam_question_id',
        'client_operation_id',
        'operation_type',
        'answer_version',
        'result_status',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'answer_version' => 'integer',
            'created_at' => 'datetime',
        ];
    }
}
