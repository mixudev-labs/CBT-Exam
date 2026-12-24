<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Models;

use App\Concerns\HasRouteUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Snapshot soal stabil untuk pelaksanaan ujian.
 * answer_key_json bersifat RAHASIA dan disembunyikan dari serialisasi default.
 *
 * @property int $id
 * @property string $uuid
 * @property int $exam_id
 * @property int|null $source_question_id
 * @property int $order_number
 * @property string $question_type
 * @property string $stem
 * @property string|null $media_path
 * @property string|null $media_alt
 * @property float $weight
 * @property array<int, array{key: string, content: string}>|null $options_json
 * @property array<string, mixed>|null $answer_key_json
 * @property string|null $rubric_note
 */
class ExamQuestion extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'exam_id',
        'source_question_id',
        'order_number',
        'question_type',
        'stem',
        'media_path',
        'media_alt',
        'weight',
        'options_json',
        'answer_key_json',
        'rubric_note',
    ];

    protected $hidden = [
        'answer_key_json',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'order_number' => 'integer',
            'weight' => 'float',
            'options_json' => 'array',
            'answer_key_json' => 'array',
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
     * @param  list<string>|null  $optionOrder
     * @return array<string, mixed>
     */
    public function toStudentPayload(?array $optionOrder = null): array
    {
        $options = $this->options_json ?? [];
        if ($optionOrder !== null && $optionOrder !== []) {
            $byKey = [];
            foreach ($options as $option) {
                $byKey[$option['key']] = $option;
            }
            $ordered = [];
            foreach ($optionOrder as $key) {
                if (isset($byKey[$key])) {
                    $ordered[] = $byKey[$key];
                }
            }
            $options = $ordered !== [] ? $ordered : $options;
        }

        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'order_number' => $this->order_number,
            'question_type' => $this->question_type,
            'stem' => $this->stem,
            'media_url' => $this->media_path ? route('media.question', ['path' => base64_encode($this->media_path)]) : null,
            'media_alt' => $this->media_alt,
            'weight' => $this->weight,
            'options' => array_map(
                static fn (array $opt): array => [
                    'key' => $opt['key'],
                    'content' => $opt['content'],
                ],
                $options
            ),
        ];
    }
}
