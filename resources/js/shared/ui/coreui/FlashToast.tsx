import { useEffect, useSyncExternalStore } from 'react';
import { router, usePage } from '@inertiajs/react';
import { FlashAlert } from '@/shared/ui/coreui/FlashAlert';

interface FlashPayload {
    success?: string | null;
    error?: string | null;
}

interface FlashProps {
    flash?: FlashPayload;
    errors?: Record<string, string | string[]>;
    [key: string]: unknown;
}

type ToastState = {
    id: number;
    type: 'success' | 'error';
    message: string;
};

let currentToast: ToastState | null = null;
let toastCounter = 0;
let hideTimer: number | null = null;
let listenersAttached = false;
let initialFlashHandled = false;
let lastHandledVisitKey: string | null = null;
const subscribers = new Set<() => void>();

function notifySubscribers(): void {
    subscribers.forEach((listener) => listener());
}

function clearHideTimer(): void {
    if (hideTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(hideTimer);
        hideTimer = null;
    }
}

function dismissToast(): void {
    clearHideTimer();
    if (currentToast !== null) {
        currentToast = null;
        notifySubscribers();
    }
}

function pushToast(
    type: 'success' | 'error',
    message: string,
    visitKey?: string,
): void {
    if (!message) {
        return;
    }
    if (visitKey && lastHandledVisitKey === visitKey) {
        return;
    }
    if (visitKey) {
        lastHandledVisitKey = visitKey;
    }

    clearHideTimer();
    toastCounter += 1;
    currentToast = {
        id: toastCounter,
        type,
        message,
    };
    notifySubscribers();

    if (typeof window !== 'undefined') {
        hideTimer = window.setTimeout(() => {
            hideTimer = null;
            currentToast = null;
            notifySubscribers();
        }, 3200);
    }
}

function pushFromFlash(
    flash?: FlashPayload | null,
    visitKey?: string,
): boolean {
    if (!flash) {
        return false;
    }
    if (flash.error) {
        pushToast('error', flash.error, visitKey);
        return true;
    }
    if (flash.success) {
        pushToast('success', flash.success, visitKey);
        return true;
    }
    return false;
}

function firstErrorMessage(
    errors?: Record<string, string | string[]>,
): string | null {
    if (!errors) {
        return null;
    }
    for (const value of Object.values(errors)) {
        if (typeof value === 'string' && value.trim() !== '') {
            return value;
        }
        if (
            Array.isArray(value) &&
            typeof value[0] === 'string' &&
            value[0].trim() !== ''
        ) {
            return value[0];
        }
    }
    return null;
}

function ensureRouterListeners(): void {
    if (listenersAttached || typeof window === 'undefined') {
        return;
    }
    listenersAttached = true;

    router.on('flash', (event) => {
        const flash = event.detail.flash as FlashPayload | undefined;
        pushFromFlash(flash);
    });

    router.on('success', (event) => {
        const detail = event.detail as {
            visitId?: number;
            page?: { props?: FlashProps };
        };
        const visitKey =
            detail.visitId !== undefined
                ? `visit:${detail.visitId}`
                : undefined;
        pushFromFlash(detail.page?.props?.flash, visitKey);
    });

    router.on('error', (event) => {
        const detail = event.detail as {
            visitId?: number;
            errors?: Record<string, string | string[]>;
            page?: { props?: FlashProps };
        };
        const visitKey =
            detail.visitId !== undefined
                ? `visit-err:${detail.visitId}`
                : undefined;
        const shown = pushFromFlash(detail.page?.props?.flash, visitKey);
        if (!shown) {
            const firstErr = firstErrorMessage(detail.errors);
            if (firstErr) {
                pushToast('error', firstErr, visitKey);
            }
        }
    });
}

function subscribe(listener: () => void): () => void {
    subscribers.add(listener);
    return () => {
        subscribers.delete(listener);
    };
}

function getSnapshot(): ToastState | null {
    return currentToast;
}

function getServerSnapshot(): ToastState | null {
    return null;
}

export function FlashToast() {
    const { props } = usePage<FlashProps>();
    const toast = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    useEffect(() => {
        ensureRouterListeners();
        if (!initialFlashHandled) {
            initialFlashHandled = true;
            pushFromFlash(props.flash);
        }
    }, [props.flash]);

    if (!toast) {
        return null;
    }

    return (
        <div
            key={toast.id}
            className="cbt-flash-toast"
            role={toast.type === 'error' ? 'alert' : 'status'}
        >
            <FlashAlert
                variant={toast.type}
                dismissible
                onDismiss={dismissToast}
            >
                {toast.message}
            </FlashAlert>
        </div>
    );
}
