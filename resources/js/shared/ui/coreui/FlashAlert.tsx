import type { ReactNode } from "react";
import CIcon from "@coreui/icons-react";
import { cilCheckCircle, cilInfo, cilWarning, cilX } from "@coreui/icons";

type FlashAlertVariant = "success" | "error" | "warning" | "info";

interface FlashAlertProps {
    variant: FlashAlertVariant;
    children: ReactNode;
    className?: string;
    dismissible?: boolean;
    onDismiss?: () => void;
}

const labels: Record<FlashAlertVariant, string> = {
    success: "Berhasil",
    error: "Perlu perhatian",
    warning: "Perhatian",
    info: "Informasi",
};

const icons = {
    success: cilCheckCircle,
    error: cilWarning,
    warning: cilWarning,
    info: cilInfo,
};

export function FlashAlert({
    variant,
    children,
    className = "",
    dismissible = false,
    onDismiss,
}: FlashAlertProps) {
    return (
        <div
            className={`cbt-flash-alert cbt-flash-alert-${variant} ${className}`.trim()}
            role={variant === "error" ? "alert" : "status"}
            aria-live={variant === "error" ? "assertive" : "polite"}
        >
            <span className="cbt-flash-alert-mark" aria-hidden="true">
                <CIcon icon={icons[variant]} className="cbt-flash-alert-icon" />
            </span>
            <span className="cbt-flash-alert-content">
                <strong className="cbt-flash-alert-label">
                    {labels[variant]}
                </strong>
                <span>{children}</span>
            </span>
            {dismissible && (
                <button
                    type="button"
                    className="cbt-flash-alert-close"
                    aria-label="Tutup pemberitahuan"
                    onClick={onDismiss}
                >
                    <CIcon icon={cilX} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
