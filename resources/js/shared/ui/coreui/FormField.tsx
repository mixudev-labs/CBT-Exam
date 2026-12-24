import type { ReactNode } from "react";

interface FormFieldProps {
    label: string;
    htmlFor?: string;
    required?: boolean;
    hint?: string;
    error?: string;
    children: ReactNode;
}

export function FormField({
    label,
    htmlFor,
    required,
    hint,
    error,
    children,
}: FormFieldProps) {
    return (
        <div className="cbt-form-field">
            <label htmlFor={htmlFor} className="form-label">
                {label}
                {required && (
                    <span className="text-danger ms-1" aria-hidden="true">
                        *
                    </span>
                )}
            </label>
            {children}
            {error ? (
                <div className="invalid-feedback d-block">{error}</div>
            ) : (
                hint && <div className="form-text">{hint}</div>
            )}
        </div>
    );
}
