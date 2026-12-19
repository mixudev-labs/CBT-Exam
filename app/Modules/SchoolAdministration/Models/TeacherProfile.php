<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $school_id
 * @property int $user_id
 * @property string|null $nip
 * @property string|null $phone
 * @property string|null $position
 */
class TeacherProfile extends Model
{
    protected $fillable = [
        'school_id',
        'user_id',
        'nip',
        'phone',
        'position',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
