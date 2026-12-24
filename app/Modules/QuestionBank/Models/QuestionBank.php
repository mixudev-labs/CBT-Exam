<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Models;

use App\Concerns\HasRouteUuid;
use App\Models\User;
use App\Modules\SchoolAdministration\Models\Subject;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $uuid
 * @property int $school_id
 * @property int $subject_id
 * @property int $owner_id
 * @property string $name
 * @property string|null $grade_level
 * @property string|null $description
 * @property bool $is_shared
 */
class QuestionBank extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'school_id',
        'subject_id',
        'owner_id',
        'name',
        'grade_level',
        'description',
        'is_shared',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_shared' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Subject, $this>
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * @return HasMany<Question, $this>
     */
    public function questions(): HasMany
    {
        return $this->hasMany(Question::class);
    }
}
