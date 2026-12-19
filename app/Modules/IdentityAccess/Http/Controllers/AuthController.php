<?php

declare(strict_types=1);

namespace App\Modules\IdentityAccess\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\ExamManagement\Models\ExamCandidate;
use App\Modules\ExamManagement\Models\ExamSession;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function showStudentLogin(): Response
    {
        return Inertia::render('auth/login');
    }

    public function showAdminLogin(): Response
    {
        return Inertia::render('auth/admin-login');
    }

    public function loginStaff(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string', 'max:150'],
            'password' => ['required', 'string'],
        ], [
            'email.required' => 'Masukkan email atau username Anda.',
            'password.required' => 'Masukkan kata sandi Anda.',
        ]);

        $loginKey = Str::lower(trim($credentials['email']));
        $throttleKey = "staff-login:{$loginKey}:{$request->ip()}";

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            throw ValidationException::withMessages([
                'email' => "Terlalu banyak percobaan masuk. Coba lagi dalam {$seconds} detik.",
            ]);
        }

        /** @var User|null $user */
        $user = User::query()
            ->where(function ($query) use ($loginKey): void {
                $query->where('email', $loginKey)
                    ->orWhere('username', $loginKey);
            })
            ->where('role', '!=', RoleEnum::Student->value)
            ->first();

        if (! $user || ! $user->is_active || ! Hash::check($credentials['password'], $user->password)) {
            RateLimiter::hit($throttleKey, 60);
            $this->auditLogger->record(
                action: 'auth.staff_login_failed',
                entityType: 'User',
                description: 'Percobaan masuk staf gagal.',
                metadata: ['identifier' => $loginKey],
                request: $request,
            );

            throw ValidationException::withMessages([
                'email' => 'Email/username atau kata sandi tidak cocok.',
            ]);
        }

        RateLimiter::clear($throttleKey);
        Auth::login($user, (bool) $request->boolean('remember'));
        $request->session()->regenerate();
        $user->update(['last_login_at' => now()]);

        $this->auditLogger->record(
            action: 'auth.staff_login_success',
            actor: $user,
            entityType: 'User',
            entityId: $user->id,
            description: "{$user->name} masuk sebagai {$user->roleEnum()->label()}.",
            request: $request,
        );

        return redirect()->intended('/dashboard');
    }

    public function loginStudent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:40'],
            'access_code' => ['required', 'string', 'max:20'],
        ], [
            'nis.required' => 'Masukkan NIS Anda.',
            'access_code.required' => 'Masukkan kode ujian dari pengawas.',
        ]);

        $nis = trim($validated['nis']);
        $accessCode = strtoupper(trim($validated['access_code']));

        // Kunci rate limit gabungan NIS + IP agar satu lab sekolah tidak saling memblokir
        $accountKey = "student-login:{$nis}:{$request->ip()}";
        $ipKey = "student-login-ip:{$request->ip()}";

        if (RateLimiter::tooManyAttempts($accountKey, 8) || RateLimiter::tooManyAttempts($ipKey, 120)) {
            throw ValidationException::withMessages([
                'nis' => 'Terlalu banyak percobaan masuk. Tunggu sebentar lalu coba kembali.',
            ]);
        }

        /** @var Student|null $student */
        $student = Student::query()
            ->where('nis', $nis)
            ->where('status', 'active')
            ->first();

        /** @var ExamSession|null $session */
        $session = ExamSession::query()
            ->with('exam')
            ->whereRaw('UPPER(access_code) = ?', [$accessCode])
            ->where('is_active', true)
            ->whereHas('exam', static function ($q): void {
                $q->whereIn('status', ['published', 'open', 'results_published']);
            })
            ->first();

        if (! $student || ! $session) {
            RateLimiter::hit($accountKey, 60);
            RateLimiter::hit($ipKey, 60);
            throw ValidationException::withMessages([
                'nis' => 'NIS atau kode ujian tidak ditemukan / tidak aktif. Periksa kembali bersama pengawas.',
            ]);
        }

        $candidate = ExamCandidate::query()
            ->where('exam_id', $session->exam_id)
            ->where('student_id', $student->id)
            ->first();

        if (! $candidate) {
            RateLimiter::hit($accountKey, 60);
            throw ValidationException::withMessages([
                'nis' => 'Anda belum terdaftar sebagai peserta pada ujian ini. Hubungi pengawas.',
            ]);
        }

        $user = $student->user;
        if (! $user) {
            $user = User::query()->create([
                'school_id' => $student->school_id,
                'name' => $student->name,
                'email' => "siswa.{$student->school_id}.{$student->nis}@cbt.local",
                'username' => "siswa-{$student->school_id}-{$student->nis}",
                'password' => Hash::make(Str::random(32)),
                'role' => RoleEnum::Student->value,
                'is_active' => true,
            ]);
            $student->update(['user_id' => $user->id]);
        }

        RateLimiter::clear($accountKey);
        Auth::login($user);
        $request->session()->regenerate();
        $request->session()->put('student_exam_session_id', $session->id);

        $this->auditLogger->record(
            action: 'auth.student_exam_access',
            actor: $user,
            entityType: 'ExamSession',
            entityId: $session->id,
            description: "Siswa {$student->name} ({$student->nis}) mengakses sesi ujian \"{$session->name}\".",
            request: $request,
        );

        return redirect()->route('student.portal');
    }

    public function logout(Request $request): RedirectResponse
    {
        $user = $request->user();
        if ($user) {
            $this->auditLogger->record(
                action: 'auth.logout',
                actor: $user,
                entityType: 'User',
                entityId: $user->id,
                description: "{$user->name} keluar dari sistem.",
                request: $request,
            );
        }

        $loginRoute = $user?->role === RoleEnum::Student->value
            ? 'login'
            : 'login.admin';

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route($loginRoute);
    }
}
