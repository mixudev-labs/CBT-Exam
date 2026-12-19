import type { ReactNode } from 'react';
import { Head } from '@inertiajs/react';
import { FlashToast } from '@/shared/ui/coreui/FlashToast';

interface ExamFocusLayoutProps {
    title: string;
    topbar: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}

export function ExamFocusLayout({
    title,
    topbar,
    footer,
    children,
}: ExamFocusLayoutProps) {
    return (
        <div className="cbt-exam-shell">
            <Head title={title} />
            <FlashToast />
            <header className="cbt-exam-topbar">{topbar}</header>
            <main className="flex-grow-1 container-xl py-4">{children}</main>
            {footer && (
                <footer className="bg-white border-top py-2 px-3">
                    <div className="container-xl">{footer}</div>
                </footer>
            )}
        </div>
    );
}
