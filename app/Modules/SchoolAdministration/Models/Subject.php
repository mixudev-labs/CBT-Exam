<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $school_id
 * @property string $code
 * @property string $name
 * @property string|null $group_name
 * @property bool $is_active
 */
class Subject extends Model
{
    protected $fillable = [
        'school_id',
        'code',
        'name',
        'group_name',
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
}
