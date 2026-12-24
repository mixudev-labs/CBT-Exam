import type { ReactNode } from "react";

interface PageHeaderProps {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}

export function PageHeader({
    eyebrow,
    title,
    description,
    actions,
}: PageHeaderProps) {
    return (
        <div className="cbt-page-header">
            <div>
                {eyebrow && (
                    <div className="cbt-page-header-eyebrow">{eyebrow}</div>
                )}
                <h1 className="h4 fw-bold mb-1">{title}</h1>
                {description && (
                    <p className="text-body-secondary small mb-0">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="cbt-page-header-actions">{actions}</div>
            )}
        </div>
    );
}
