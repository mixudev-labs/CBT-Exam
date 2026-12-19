<?php

use App\Modules\ExamDelivery\Http\Controllers\ExamDeliveryController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:student'])->group(function (): void {
    Route::get('/student', [ExamDeliveryController::class, 'portal'])->name('student.portal');
    Route::post('/student/start', [ExamDeliveryController::class, 'start'])->name('student.start');
    Route::get('/student/exam/{attempt}', [ExamDeliveryController::class, 'runner'])->name('student.exam');
});
