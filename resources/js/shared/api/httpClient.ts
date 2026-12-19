export interface ApiErrorPayload {
    message: string;
    errors?: Record<string, string[]>;
    code?: string;
}

export class ApiError extends Error {
    public readonly status: number;
    public readonly payload: ApiErrorPayload;

    constructor(status: number, payload: ApiErrorPayload) {
        super(payload.message);
        this.name = 'ApiError';
        this.status = status;
        this.payload = payload;
    }
}

function getCookie(name: string): string | null {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`));
    if (!match) {
        return null;
    }
    return decodeURIComponent(match.split('=').slice(1).join('='));
}

export interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    timeoutMs?: number;
    signal?: AbortSignal;
}

export async function apiRequest<T>(
    url: string,
    options: RequestOptions = {},
): Promise<T> {
    const { method = 'GET', body, timeoutMs = 15000, signal } = options;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

    if (signal) {
        signal.addEventListener('abort', () => controller.abort(), {
            once: true,
        });
    }

    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
    }

    const metaCsrf = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');
    if (metaCsrf && !xsrfToken) {
        headers['X-CSRF-TOKEN'] = metaCsrf;
    }

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    try {
        const response = await fetch(url, {
            method,
            headers,
            credentials: 'same-origin',
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: controller.signal,
        });

        const text = await response.text();
        let json: Record<string, unknown> = {};
        if (text) {
            try {
                json = JSON.parse(text) as Record<string, unknown>;
            } catch {
                json = { message: 'Respons server tidak dapat dibaca.' };
            }
        }

        if (!response.ok) {
            throw new ApiError(response.status, {
                message:
                    typeof json.message === 'string'
                        ? json.message
                        : 'Permintaan tidak dapat diproses. Silakan coba lagi.',
                errors: json.errors as Record<string, string[]> | undefined,
                code: typeof json.code === 'string' ? json.code : undefined,
            });
        }

        return json as T;
    } finally {
        window.clearTimeout(timeoutId);
    }
}
