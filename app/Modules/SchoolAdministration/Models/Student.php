<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $school_id
 * @property int|null $user_id
 * @property int|null $class_group_id
 * @property string $nis
 * @property string|null $nisn
 * @property string $name
 * @property string|null $gender
 * @property string $status
 */
class Student extends Model
{
    protected $fillable = [
        'school_id',
        'user_id',
        'class_group_id',
        'nis',
        'nisn',
        'name',
        'gender',
        'status',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<ClassGroup, $this>
     */
    public function classGroup(): BelongsTo
    {
        return $this->belongsTo(ClassGroup::class);
    }
}
