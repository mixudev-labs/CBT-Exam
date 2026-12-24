<?php

use App\Modules\ExamManagement\Http\Controllers\ExamManagementController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin,operator,teacher,principal'])
    ->controller(ExamManagementController::class)
    ->group(function (): void {
        Route::get('/exams', 'index')->name('exams.index');
    });

Route::middleware(['auth', 'role:admin,operator,teacher'])
    ->controller(ExamManagementController::class)
    ->group(function (): void {
        Route::post('/exams', 'store')->name('exams.store');
        Route::get('/exams/{exam}/manage', 'manage')->name('exams.manage');
        Route::get('/exams/{exam}/question-banks/{questionBank}/questions', 'bankQuestions')
            ->name('exams.question-banks.questions');
        Route::put('/exams/{exam}/settings', 'updateSettings')->name('exams.settings');
        Route::put('/exams/{exam}/questions', 'syncQuestions')->name('exams.questions.sync');
        Route::post('/exams/{exam}/sessions', 'storeSession')->name('exams.sessions.store');
        Route::put('/exams/{exam}/sessions/{session}', 'updateSession')->name('exams.sessions.update');
        Route::post('/exams/{exam}/sessions/{session}/rotate-code', 'rotateSessionCode')
            ->name('exams.sessions.rotate-code');
        Route::post('/exams/{exam}/candidates/by-class', 'assignCandidatesByClass')
            ->name('exams.candidates.by-class');
        Route::delete('/exams/{exam}/candidates/{candidate}', 'removeCandidate')
            ->name('exams.candidates.destroy');
        Route::post('/exams/{exam}/publish', 'publish')->name('exams.publish');
        Route::get('/api/v1/exams/{exam}/readiness', 'apiReadiness')
            ->name('api.v1.exams.readiness');
    });
