import { CCard, CCardBody } from '@coreui/react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    description: string;
    action?: ReactNode;
    icon?: ReactNode;
}

export function EmptyState({
    title,
    description,
    action,
    icon,
}: EmptyStateProps) {
    return (
        <CCard className="border-dashed text-center">
            <CCardBody className="py-5">
                {icon && <div className="mb-3 text-body-secondary">{icon}</div>}
                <h5 className="fw-semibold mb-2">{title}</h5>
                <p
                    className="text-body-secondary mx-auto mb-3"
                    style={{ maxWidth: '30rem' }}
                >
                    {description}
                </p>
                {action}
            </CCardBody>
        </CCard>
    );
}
