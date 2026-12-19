<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use App\Concerns\HasRouteUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $school_id
 * @property string $name
 * @property string $semester
 * @property bool $is_active
 */
class AcademicYear extends Model
{
    use HasRouteUuid;

    protected $fillable = [
        'school_id',
        'name',
        'semester',
        'starts_on',
        'ends_on',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_on' => 'date',
            'ends_on' => 'date',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<School, $this>
     */
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function displayLabel(): string
    {
        return "{$this->name} — Semester {$this->semester}";
    }
}
