import type { ReactNode } from "react";
import {
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilWarning } from "@coreui/icons";
import { AppButton } from "@/shared/ui/coreui/AppButton";

interface ConfirmDialogProps {
    visible: boolean;
    title: string;
    message: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmColor?: "danger" | "primary" | "warning" | "success";
    processing?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export function ConfirmDialog({
    visible,
    title,
    message,
    confirmLabel = "Lanjutkan",
    cancelLabel = "Batal",
    confirmColor = "danger",
    processing = false,
    onCancel,
    onConfirm,
}: ConfirmDialogProps) {
    return (
        <CModal
            visible={visible}
            onClose={onCancel}
            alignment="center"
            backdrop="static"
        >
            <CModalHeader>
                <CModalTitle className="d-flex align-items-center gap-2">
                    <CIcon icon={cilWarning} className="text-warning" />
                    {title}
                </CModalTitle>
            </CModalHeader>
            <CModalBody>{message}</CModalBody>
            <CModalFooter>
                <AppButton
                    color="secondary"
                    variant="outline"
                    onClick={onCancel}
                    disabled={processing}
                >
                    {cancelLabel}
                </AppButton>
                <AppButton
                    color={confirmColor}
                    onClick={onConfirm}
                    disabled={processing}
                    busy={processing}
                >
                    {confirmLabel}
                </AppButton>
            </CModalFooter>
        </CModal>
    );
}
