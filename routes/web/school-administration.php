<?php

use App\Modules\SchoolAdministration\Http\Controllers\SchoolAdminController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin,operator'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::controller(SchoolAdminController::class)->group(function (): void {
            Route::get('/school', 'schoolProfile')->name('school');
            Route::put('/school', 'updateSchoolProfile')->name('school.update');

            Route::get('/academic-years', 'academicYears')->name('academic-years');
            Route::post('/academic-years', 'storeAcademicYear')->name('academic-years.store');
            Route::post('/academic-years/{academicYear}/activate', 'activateAcademicYear')
                ->name('academic-years.activate');

            Route::get('/classes', 'classes')->name('classes');
            Route::post('/classes', 'storeClass')->name('classes.store');

            Route::get('/subjects', 'subjects')->name('subjects');
            Route::post('/subjects', 'storeSubject')->name('subjects.store');

            Route::get('/rooms', 'rooms')->name('rooms');
            Route::post('/rooms', 'storeRoom')->name('rooms.store');

            Route::get('/students', 'students')->name('students');
            Route::post('/students', 'storeStudent')->name('students.store');
            Route::get('/students/template', 'downloadStudentTemplate')->name('students.template');
            Route::post('/students/import/preview', 'previewStudentImport')
                ->name('students.import.preview');
            Route::post('/students/import/commit', 'commitStudentImport')
                ->name('students.import.commit');

            Route::get('/teachers', 'teachers')->name('teachers');
            Route::post('/teachers', 'storeTeacher')->name('teachers.store');
        });
    });

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::controller(SchoolAdminController::class)->group(function (): void {
            Route::get('/audit-logs', 'auditLogs')->name('audit-logs');
            Route::get('/readiness', 'readiness')->name('readiness');
        });
    });
