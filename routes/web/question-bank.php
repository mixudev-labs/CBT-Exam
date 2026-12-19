<?php

use App\Modules\QuestionBank\Http\Controllers\QuestionBankController;
use App\Modules\QuestionBank\Http\Controllers\QuestionImportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin,operator,teacher'])->group(function (): void {
    Route::get('/media/questions/{encodedPath}', [QuestionBankController::class, 'serveMedia'])
        ->name('media.question');

    Route::controller(QuestionBankController::class)->group(function (): void {
        Route::get('/questions', 'index')->name('questions.index');
        Route::post('/questions/banks', 'storeBank')->name('questions.banks.store');
        Route::post('/questions', 'storeQuestion')->name('questions.store');
        Route::put('/questions/{question}', 'updateQuestion')->name('questions.update');
        Route::delete('/questions/{question}', 'deleteQuestion')->name('questions.destroy');
    });

    Route::controller(QuestionImportController::class)->group(function (): void {
        Route::get('/question-imports', 'index')->name('question-imports.index');
        Route::post('/question-imports/upload', 'upload')->name('question-imports.upload');
        Route::get('/question-imports/templates/{type}', 'downloadTemplate')
            ->whereIn('type', ['xlsx', 'docx'])
            ->name('question-imports.template');
        Route::get('/question-imports/{batch}/preview', 'preview')->name('question-imports.preview');
        Route::post('/question-imports/{batch}/commit', 'commit')->name('question-imports.commit');
        Route::patch('/api/v1/imports/{batch}/rows/{row}', 'apiUpdateRow')
            ->name('api.v1.imports.update-row');
    });
});
