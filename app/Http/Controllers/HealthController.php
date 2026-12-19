<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Shared\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Throwable;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::select('SELECT 1');

            return ApiResponse::ok([
                'status' => 'healthy',
                'database' => 'connected',
                'server_now' => now()->toIso8601String(),
                'php_version_ok' => version_compare(PHP_VERSION, '8.3.0', '>='),
            ], 'Sistem siap digunakan.');
        } catch (Throwable) {
            return ApiResponse::error(
                'Koneksi basis data mengalami gangguan.',
                'DB_UNAVAILABLE',
                503,
            );
        }
    }
}
