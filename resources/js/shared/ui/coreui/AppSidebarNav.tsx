import { Link, usePage } from '@inertiajs/react';
import CIcon from '@coreui/icons-react';
import { CNavItem, CNavTitle, CSidebarNav } from '@coreui/react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import type { NavEntry } from '@/app/navigation/roleNavigation';

interface AppSidebarNavProps {
    items: NavEntry[];
}

export function AppSidebarNav({ items }: AppSidebarNavProps) {
    const { url } = usePage();

    const isActive = (href?: string): boolean => {
        if (!href) {
            return false;
        }
        const currentPath = url.split('?')[0];
        if (href === '/dashboard') {
            return currentPath === '/dashboard';
        }
        return currentPath === href || currentPath.startsWith(`${href}/`);
    };

    return (
        <CSidebarNav as={SimpleBar}>
            {items.map((item, idx) => {
                if (item.sectionTitle) {
                    return (
                        <CNavTitle key={`title-${idx}-${item.label}`}>
                            {item.label}
                        </CNavTitle>
                    );
                }

                const active = isActive(item.href);

                return (
                    <CNavItem key={`item-${idx}-${item.label}`}>
                        <Link
                            href={item.href ?? '#'}
                            className={`nav-link${active ? ' active' : ''}`}
                        >
                            {item.icon && (
                                <CIcon
                                    customClassName="nav-icon"
                                    icon={item.icon}
                                />
                            )}
                            <span>{item.label}</span>
                        </Link>
                    </CNavItem>
                );
            })}
        </CSidebarNav>
    );
}
