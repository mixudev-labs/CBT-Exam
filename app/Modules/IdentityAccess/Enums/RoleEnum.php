<?php

declare(strict_types=1);

namespace App\Modules\IdentityAccess\Enums;

enum RoleEnum: string
{
    case Admin = 'admin';
    case Operator = 'operator';
    case Teacher = 'teacher';
    case Proctor = 'proctor';
    case Principal = 'principal';
    case Student = 'student';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator Sekolah',
            self::Operator => 'Operator Sekolah',
            self::Teacher => 'Guru',
            self::Proctor => 'Pengawas Ujian',
            self::Principal => 'Kepala Sekolah',
            self::Student => 'Siswa',
        };
    }

    public function isStaff(): bool
    {
        return $this !== self::Student;
    }

    /**
     * @return list<string>
     */
    public static function staffValues(): array
    {
        return [
            self::Admin->value,
            self::Operator->value,
            self::Teacher->value,
            self::Proctor->value,
            self::Principal->value,
        ];
    }
}
