<?php

declare(strict_types=1);

namespace App\Modules\ExamManagement\Models;

use App\Concerns\HasRouteUuid;
use App\Modules\Proctoring\Models\Incident;
use App\Modules\Proctoring\Models\ProctorAssignment;
use App\Modules\SchoolAdministration\Models\Room;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $uuid
 * @property int $exam_id
 * @property int|null $room_id
 * @property string $name
 * @property string $access_code
 * @property Carbon $starts_at
 * @property Carbon $ends_at
 * @property int $late_entry_minutes
 * @property bool $is_active
 */
class ExamSession extends Model
{
    use HasRouteUuid;

    public function toRoute(): string
    {
        return $this->uuid;
    }

    protected $fillable = [
        'exam_id',
        'room_id',
        'name',
        'access_code',
        'starts_at',
        'ends_at',
        'late_entry_minutes',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'late_entry_minutes' => 'integer',
            'is_active' => 'boolean',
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
     * @return BelongsTo<Room, $this>
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * @return HasMany<ExamCandidate, $this>
     */
    public function candidates(): HasMany
    {
        return $this->hasMany(ExamCandidate::class);
    }

    /**
     * @return HasMany<ProctorAssignment, $this>
     */
    public function proctorAssignments(): HasMany
    {
        return $this->hasMany(ProctorAssignment::class);
    }

    /**
     * @return HasMany<Incident, $this>
     */
    public function incidents(): HasMany
    {
        return $this->hasMany(Incident::class);
    }
}
