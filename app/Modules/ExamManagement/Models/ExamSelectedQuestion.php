<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Models;

use App\Modules\QuestionBank\Models\Question;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $exam_id
 * @property int $question_id
 * @property int $order_number
 * @property float $weight
 */
class ExamSelectedQuestion extends Model
{
    protected $fillable = [
        'exam_id',
        'question_id',
        'order_number',
        'weight',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_number' => 'integer',
            'weight' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class);
    }
}
