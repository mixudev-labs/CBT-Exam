import type { ReactNode } from 'react';
import { Head } from '@inertiajs/react';
import { CCol, CContainer, CRow } from '@coreui/react';
import { CbtBrandMark } from '@/shared/ui/coreui/CbtBrandMark';
import { FlashToast } from '@/shared/ui/coreui/FlashToast';

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    return (
        <>
            <Head title={title} />
            <FlashToast />
            <div className="min-vh-100 d-flex flex-column justify-content-center py-4 bg-body-tertiary">
                <CContainer>
                    <CRow className="justify-content-center">
                        <CCol md={10} lg={9} xl={8}>
                            <div className="mb-3 d-flex align-items-center justify-content-between">
                                <div className="bg-dark rounded-3 px-3 py-2">
                                    <CbtBrandMark />
                                </div>
                                {subtitle && (
                                    <span className="text-body-secondary small d-none sm-inline">
                                        {subtitle}
                                    </span>
                                )}
                            </div>
                            {children}
                        </CCol>
                    </CRow>
                </CContainer>
            </div>
        </>
    );
}
