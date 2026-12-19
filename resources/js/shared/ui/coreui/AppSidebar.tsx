import React from 'react';
import { Link } from '@inertiajs/react';
import CIcon from '@coreui/icons-react';
import {
    CCloseButton,
    CSidebar,
    CSidebarBrand,
    CSidebarFooter,
    CSidebarHeader,
    CSidebarToggler,
} from '@coreui/react';
import { logo } from '@/assets/coreui/brand/logo';
import { sygnet } from '@/assets/coreui/brand/sygnet';
import { useSidebar } from '@/app/providers/SidebarContext';
import type { NavEntry } from '@/app/navigation/roleNavigation';
import { AppSidebarNav } from '@/shared/ui/coreui/AppSidebarNav';

interface AppSidebarProps {
    items: NavEntry[];
}

function AppSidebarComponent({ items }: AppSidebarProps) {
    const {
        sidebarShow,
        sidebarUnfoldable,
        setSidebarShow,
        toggleSidebarUnfoldable,
    } = useSidebar();

    return (
        <CSidebar
            className="border-end"
            colorScheme="dark"
            position="fixed"
            unfoldable={sidebarUnfoldable}
            visible={sidebarShow}
            onVisibleChange={(visible) => setSidebarShow(visible)}
        >
            <CSidebarHeader className="border-bottom">
                <CSidebarBrand as={Link} href="/dashboard">
                    <CIcon
                        customClassName="sidebar-brand-full"
                        icon={logo}
                        height={32}
                    />
                    <CIcon
                        customClassName="sidebar-brand-narrow"
                        icon={sygnet}
                        height={32}
                    />
                </CSidebarBrand>
                <CCloseButton
                    className="d-lg-none"
                    dark
                    onClick={() => setSidebarShow(false)}
                    aria-label="Close sidebar"
                />
            </CSidebarHeader>

            <AppSidebarNav items={items} />

            <CSidebarFooter className="border-top d-none d-lg-flex">
                <CSidebarToggler
                    onClick={toggleSidebarUnfoldable}
                    aria-label="Toggle sidebar width"
                />
            </CSidebarFooter>
        </CSidebar>
    );
}

export const AppSidebar = React.memo(AppSidebarComponent);
