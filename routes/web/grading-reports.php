<?php

use App\Modules\Grading\Http\Controllers\GradingReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin,operator,teacher'])
    ->controller(GradingReportController::class)
    ->group(function (): void {
        Route::get('/grading', 'gradingIndex')->name('grading.index');
        Route::get('/grading/exams/{exam}', 'gradingShow')->name('grading.show');
        Route::post('/grading/answers/{answer}', 'scoreEssay')->name('grading.score-essay');
        Route::post('/grading/exams/{exam}/publish', 'publishResults')->name('grading.publish');
    });

Route::middleware(['auth', 'role:admin,operator,teacher,principal'])
    ->controller(GradingReportController::class)
    ->group(function (): void {
        Route::get('/reports', 'reportsIndex')->name('reports.index');
        Route::get('/reports/exams/{exam}', 'reportShow')->name('reports.show');
        Route::get('/reports/exams/{exam}/export-xlsx', 'exportExcel')->name('reports.export-xlsx');
    });
