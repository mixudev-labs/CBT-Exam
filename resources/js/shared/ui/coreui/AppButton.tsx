import type { ComponentProps } from "react";
import { CButton } from "@coreui/react";

type AppButtonProps = ComponentProps<typeof CButton> & {
    busy?: boolean;
    busyLabel?: string;
};

export function AppButton({
    busy = false,
    busyLabel = "Memproses...",
    children,
    className,
    disabled,
    ...props
}: AppButtonProps) {
    return (
        <CButton
            {...props}
            className={`cbt-app-button ${className ?? ""}`.trim()}
            disabled={disabled || busy}
            aria-busy={busy}
        >
            {busy ? busyLabel : children}
        </CButton>
    );
}
