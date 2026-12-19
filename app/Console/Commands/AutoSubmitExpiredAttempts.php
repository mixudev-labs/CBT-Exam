<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Modules\ExamDelivery\Actions\SubmitAttemptAction;
use App\Modules\ExamDelivery\Models\ExamAttempt;
use Illuminate\Console\Command;

class AutoSubmitExpiredAttempts extends Command
{
    protected $signature = 'cbt:auto-submit-expired';

    protected $description = 'Mengumpulkan otomatis pengerjaan ujian siswa yang telah melewati batas waktu server.';

    public function handle(SubmitAttemptAction $submitAttemptAction): int
    {
        $expired = ExamAttempt::query()
            ->where('status', 'in_progress')
            ->where('deadline_at', '<=', now())
            ->limit(200)
            ->get();

        $count = 0;
        foreach ($expired as $attempt) {
            $submitAttemptAction->autoSubmitIfExpired($attempt);
            $count++;
        }

        $this->info("Auto-submit selesai untuk {$count} pengerjaan kedaluwarsa.");

        return self::SUCCESS;
    }
}
