<?php

declare(strict_types=1);

namespace App\Modules\Audit\Services;

use App\Models\User;
use App\Modules\Audit\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogger
{
    /**
     * @param  array<string, mixed>  $metadata
     */
    public function record(
        string $action,
        ?User $actor = null,
        ?string $entityType = null,
        int|string|null $entityId = null,
        ?string $description = null,
        array $metadata = [],
        ?Request $request = null,
    ): AuditLog {
        $sanitized = $this->sanitizeMetadata($metadata);

        return AuditLog::query()->create([
            'school_id' => $actor?->school_id,
            'actor_id' => $actor?->id,
            'actor_role' => $actor?->role,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId !== null ? (string) $entityId : null,
            'description' => $description,
            'metadata' => $sanitized === [] ? null : $sanitized,
            'ip_address' => $request?->ip(),
            'user_agent' => $request ? substr((string) $request->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }

    /**
     * Memastikan password, token, dan kunci jawaban rahasia tidak masuk ke log audit.
     *
     * @param  array<string, mixed>  $metadata
     * @return array<string, mixed>
     */
    private function sanitizeMetadata(array $metadata): array
    {
        $forbiddenKeys = ['password', 'password_confirmation', 'token', 'csrf', '_token', 'access_code', 'answer_key', 'answer_key_json'];
        $clean = [];

        foreach ($metadata as $key => $value) {
            if (in_array(strtolower((string) $key), $forbiddenKeys, true)) {
                $clean[$key] = '[REDACTED]';
            } elseif (is_array($value)) {
                $clean[$key] = $this->sanitizeMetadata($value);
            } else {
                $clean[$key] = $value;
            }
        }

        return $clean;
    }
}
