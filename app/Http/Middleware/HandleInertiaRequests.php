<?php

namespace App\Http\Middleware;

use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        if ($user && $user->role === RoleEnum::Student->value) {
            $user->loadMissing('studentProfile.classGroup');
        }

        return [
            ...parent::share($request),
            'name' => config('app.name', 'CBT Sekolah'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'role_label' => $user->roleEnum()->label(),
                    'nis' => $user->role === RoleEnum::Student->value ? $user->studentProfile?->nis : null,
                    'class_group_name' => $user->role === RoleEnum::Student->value ? $user->studentProfile?->classGroup?->name : null,
                ] : null,
            ],
            'activeAcademicYear' => static function () use ($user): ?string {
                if (! $user || ! $user->school_id) {
                    return null;
                }

                return AcademicYear::query()
                    ->where('school_id', $user->school_id)
                    ->where('is_active', true)
                    ->first(['name', 'semester'])
                    ?->displayLabel();
            },
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
