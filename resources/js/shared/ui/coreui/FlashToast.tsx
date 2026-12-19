import { useEffect, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

interface FlashProps {
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

type ToastState = {
    type: "success" | "error";
    message: string;
};

export function FlashToast() {
    const { props } = usePage<FlashProps>();
    const [toast, setToast] = useState<ToastState | null>(null);

    useEffect(() => {
        const message = props.flash?.error ?? props.flash?.success;
        if (!message) {
            return;
        }

        setToast({
            type: props.flash?.error ? "error" : "success",
            message,
        });

        const timeout = window.setTimeout(() => setToast(null), 3200);

        return () => window.clearTimeout(timeout);
    }, [props.flash?.error, props.flash?.success]);

    useEffect(() => {
        return router.on("flash", (event) => {
            const flash = event.detail.flash as {
                error?: string | null;
                success?: string | null;
            };
            const message = flash.error ?? flash.success;

            if (!message) {
                return;
            }

            setToast({
                type: flash.error ? "error" : "success",
                message,
            });
            window.setTimeout(() => setToast(null), 3200);
        });
    }, []);

    if (!toast) {
        return null;
    }

    return (
        <div
            className="cbt-flash-toast"
            role={toast.type === "error" ? "alert" : "status"}
        >
            <FlashAlert
                variant={toast.type}
                dismissible
                onDismiss={() => setToast(null)}
            >
                {toast.message}
            </FlashAlert>
        </div>
    );
}
