<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Cron opsional shared hosting tiap 5 menit untuk menutup pengerjaan melewati deadline
Schedule::command('cbt:auto-submit-expired')->everyFiveMinutes();
