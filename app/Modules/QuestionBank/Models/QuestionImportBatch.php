<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Models;

use App\Concerns\HasRouteUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $school_id
 * @property int $question_bank_id
 * @property int $uploaded_by
 * @property string $original_filename
 * @property string $stored_path
 * @property string $file_type
 * @property int $file_size_bytes
 * @property string $status
 * @property int $total_rows
 * @property int $valid_rows
 * @property int $warning_rows
 * @property int $failed_rows
 * @property string|null $error_summary
 * @property Carbon|null $committed_at
 */
class QuestionImportBatch extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'school_id',
        'question_bank_id',
        'uploaded_by',
        'original_filename',
        'stored_path',
        'file_type',
        'file_size_bytes',
        'status',
        'total_rows',
        'valid_rows',
        'warning_rows',
        'failed_rows',
        'error_summary',
        'committed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'committed_at' => 'datetime',
            'file_size_bytes' => 'integer',
            'total_rows' => 'integer',
            'valid_rows' => 'integer',
            'warning_rows' => 'integer',
            'failed_rows' => 'integer',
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
     * @return HasMany<QuestionImportRow, $this>
     */
    public function rows(): HasMany
    {
        return $this->hasMany(QuestionImportRow::class, 'batch_id')->orderBy('row_number');
    }
}
