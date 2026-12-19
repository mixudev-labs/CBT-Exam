<?php

use App\Modules\ExamDelivery\Http\Controllers\ExamDeliveryController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:student'])
    ->prefix('api/v1')
    ->name('api.v1.')
    ->group(function (): void {
        Route::get('/attempts/{attempt}', [ExamDeliveryController::class, 'apiGetAttempt'])
            ->name('attempts.show');
        Route::put('/attempts/{attempt}/answers/{examQuestion}', [ExamDeliveryController::class, 'apiSaveAnswer'])
            ->name('attempts.save-answer');
        Route::post('/attempts/{attempt}/sync', [ExamDeliveryController::class, 'apiSyncBatch'])
            ->name('attempts.sync');
        Route::post('/attempts/{attempt}/submit', [ExamDeliveryController::class, 'apiSubmit'])
            ->name('attempts.submit');
        Route::post('/attempts/{attempt}/help-request', [ExamDeliveryController::class, 'apiHelpRequest'])
            ->name('attempts.help');
    });
