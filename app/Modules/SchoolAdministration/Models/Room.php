<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $school_id
 * @property string $code
 * @property string $name
 * @property int $capacity
 * @property string|null $location
 * @property bool $is_active
 */
class Room extends Model
{
    protected $fillable = [
        'school_id',
        'code',
        'name',
        'capacity',
        'location',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
