<?php

use App\Modules\IdentityAccess\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest')->group(function (): void {
    Route::get('/', [AuthController::class, 'showStudentLogin'])->name('login');
    Route::get('/admin', [AuthController::class, 'showAdminLogin'])->name('login.admin');

    Route::post('/student/login', [AuthController::class, 'loginStudent'])->name('login.student');
    Route::post('/admin/login', [AuthController::class, 'loginStaff'])->name('login.admin.submit');

    // Compatibility endpoint for existing integrations using the former staff login URL.
    Route::post('/login', [AuthController::class, 'loginStaff'])->name('login.staff');
});

Route::get('/home', static fn () => redirect()->route('login'))->name('home');

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');
