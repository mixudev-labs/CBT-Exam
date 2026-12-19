<?php

namespace App\Http\Middleware;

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
        $activeYearLabel = null;

        if ($user && $user->school_id) {
            $year = AcademicYear::query()
                ->where('school_id', $user->school_id)
                ->where('is_active', true)
                ->first();
            $activeYearLabel = $year?->displayLabel();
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
                    'nis' => $user->studentProfile?->nis,
                    'class_group_name' => $user->studentProfile?->classGroup?->name,
                ] : null,
            ],
            'activeAcademicYear' => $activeYearLabel,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
