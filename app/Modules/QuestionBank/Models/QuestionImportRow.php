<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Models;

use App\Concerns\HasRouteUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $batch_id
 * @property int $row_number
 * @property string|null $source_context
 * @property string $question_type
 * @property string|null $stem
 * @property array<int, array{key: string, content: string}>|null $options_json
 * @property string|null $answer_key
 * @property float $weight
 * @property string|null $topic
 * @property string $difficulty
 * @property string|null $media_path
 * @property string $status
 * @property list<string>|null $warnings_json
 * @property bool $is_selected
 */
class QuestionImportRow extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'batch_id',
        'row_number',
        'source_context',
        'question_type',
        'stem',
        'options_json',
        'answer_key',
        'weight',
        'topic',
        'difficulty',
        'media_path',
        'status',
        'warnings_json',
        'is_selected',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'options_json' => 'array',
            'warnings_json' => 'array',
            'weight' => 'float',
            'is_selected' => 'boolean',
            'row_number' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<QuestionImportBatch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(QuestionImportBatch::class, 'batch_id');
    }
}
