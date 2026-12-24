<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Models;

use App\Concerns\HasRouteUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $question_bank_id
 * @property int $created_by
 * @property string $question_type
 * @property string $stem
 * @property string|null $media_path
 * @property string|null $media_alt
 * @property string|null $topic
 * @property string $difficulty
 * @property float $default_weight
 * @property string|null $expected_answer_text
 * @property string|null $explanation
 * @property string $status
 * @property int $version
 */
class Question extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'question_bank_id',
        'created_by',
        'question_type',
        'stem',
        'media_path',
        'media_alt',
        'topic',
        'difficulty',
        'default_weight',
        'expected_answer_text',
        'explanation',
        'status',
        'version',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'default_weight' => 'float',
            'version' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<QuestionBank, $this>
     */
    public function questionBank(): BelongsTo
    {
        return $this->belongsTo(QuestionBank::class);
    }

    /**
     * @return HasMany<QuestionOption, $this>
     */
    public function options(): HasMany
    {
        return $this->hasMany(QuestionOption::class)->orderBy('sort_order');
    }

    public function hasValidAnswerKey(): bool
    {
        if (in_array($this->question_type, ['essay'], true)) {
            return true;
        }

        if ($this->question_type === 'short_answer') {
            return trim((string) $this->expected_answer_text) !== '';
        }

        if ($this->relationLoaded('options')) {
            return $this->options->contains('is_correct', true);
        }

        return $this->options()->where('is_correct', true)->exists();
    }
}
