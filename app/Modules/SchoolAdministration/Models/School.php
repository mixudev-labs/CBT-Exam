<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property string|null $npsn
 * @property string|null $address
 * @property string|null $city
 * @property string|null $province
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $principal_name
 * @property string|null $principal_nip
 * @property string $timezone
 */
class School extends Model
{
    protected $fillable = [
        'name',
        'npsn',
        'address',
        'city',
        'province',
        'phone',
        'email',
        'principal_name',
        'principal_nip',
        'timezone',
    ];

    /**
     * @return HasMany<AcademicYear, $this>
     */
    public function academicYears(): HasMany
    {
        return $this->hasMany(AcademicYear::class);
    }

    /**
     * @return HasMany<ClassGroup, $this>
     */
    public function classGroups(): HasMany
    {
        return $this->hasMany(ClassGroup::class);
    }
}
