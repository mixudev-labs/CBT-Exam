<?php

use App\Modules\Proctoring\Http\Controllers\ProctoringController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin,operator,proctor'])
    ->controller(ProctoringController::class)
    ->group(function (): void {
        Route::get('/proctoring', 'index')->name('proctoring.index');
        Route::get('/proctoring/incidents', 'incidentsList')->name('proctoring.incidents');
        Route::get('/proctoring/sessions/{session}', 'showSession')->name('proctoring.session');
        Route::patch('/proctoring/sessions/{session}/attendance', 'updateAttendance')
            ->name('proctoring.attendance');
        Route::post('/proctoring/sessions/{session}/incidents', 'storeIncident')
            ->name('proctoring.incidents.store');
        Route::patch('/proctoring/incidents/{incident}/resolve', 'resolveIncident')
            ->name('proctoring.incidents.resolve');
        Route::post('/proctoring/attempts/{attempt}/extend-time', 'extendTime')
            ->name('proctoring.extend-time');
        Route::post('/proctoring/attempts/{attempt}/force-submit', 'forceSubmit')
            ->name('proctoring.force-submit');
        Route::get('/api/v1/proctor/sessions/{session}/candidates', 'apiSessionCandidates')
            ->name('api.v1.proctor.candidates');
    });
