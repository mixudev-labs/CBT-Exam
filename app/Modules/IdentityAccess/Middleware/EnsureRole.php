<?php

declare(strict_types=1);

namespace App\Modules\IdentityAccess\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'message' => 'Sesi Anda telah berakhir. Silakan masuk kembali.',
                    'code' => 'UNAUTHENTICATED',
                ], 401);
            }

            return redirect()->route(
                $request->is('student*') ? 'login' : 'login.admin',
            );
        }

        if ($roles !== [] && ! in_array($user->role, $roles, true)) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'message' => 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.',
                    'code' => 'FORBIDDEN',
                ], 403);
            }

            abort(403, 'Anda tidak memiliki hak akses untuk membuka halaman ini.');
        }

        return $next($request);
    }
}
