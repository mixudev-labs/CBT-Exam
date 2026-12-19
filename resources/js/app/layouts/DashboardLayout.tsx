import type { ReactNode } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { CContainer } from '@coreui/react';
import {
    getNavigationForRole,
    type BreadcrumbItem,
    type SharedAuthUser,
} from '@/app/navigation/roleNavigation';
import { SidebarProvider } from '@/app/providers/SidebarContext';
import { AppFooter } from '@/shared/ui/coreui/AppFooter';
import { AppHeader } from '@/shared/ui/coreui/AppHeader';
import { AppSidebar } from '@/shared/ui/coreui/AppSidebar';
import { FlashToast } from '@/shared/ui/coreui/FlashToast';

interface SharedPageProps {
    auth: {
        user: SharedAuthUser | null;
    };
    activeAcademicYear?: string | null;
    [key: string]: unknown;
}

interface DashboardLayoutProps {
    title: string;
    breadcrumbs?: BreadcrumbItem[];
    children: ReactNode;
}

export function DashboardLayout({
    title,
    breadcrumbs = [],
    children,
}: DashboardLayoutProps) {
    const { props } = usePage<SharedPageProps>();
    const user = props.auth?.user ?? null;
    const navItems = user ? getNavigationForRole(user.role) : [];

    return (
        <SidebarProvider>
            <Head title={title} />
            <FlashToast />
            <div>
                <AppSidebar items={navItems} />
                <div className="wrapper d-flex flex-column min-vh-100">
                    <AppHeader
                        user={user}
                        breadcrumbs={breadcrumbs}
                        activeAcademicYear={props.activeAcademicYear ?? null}
                    />
                    <main className="body flex-grow-1 pb-5">
                        <CContainer fluid className="px-4">
                            {children}
                        </CContainer>
                    </main>
                    <AppFooter />
                </div>
            </div>
        </SidebarProvider>
    );
}
