<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $school_id
 * @property int|null $academic_year_id
 * @property string $grade_level
 * @property string|null $major
 * @property string $name
 * @property string|null $homeroom_teacher
 * @property bool $is_active
 */
class ClassGroup extends Model
{
    protected $fillable = [
        'school_id',
        'academic_year_id',
        'grade_level',
        'major',
        'name',
        'homeroom_teacher',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<AcademicYear, $this>
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * @return HasMany<Student, $this>
     */
    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }
}
