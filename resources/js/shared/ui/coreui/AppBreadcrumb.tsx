import { Link } from '@inertiajs/react';
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/react';
import type { BreadcrumbItem } from '@/app/navigation/roleNavigation';

export function AppBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
    return (
        <CBreadcrumb className="my-0 small">
            <CBreadcrumbItem>
                <Link href="/dashboard" className="text-decoration-none">
                    Beranda
                </Link>
            </CBreadcrumbItem>
            {items.map((item, idx) => {
                const isLast = idx === items.length - 1;
                if (isLast || !item.href) {
                    return (
                        <CBreadcrumbItem key={`${item.label}-${idx}`} active>
                            {item.label}
                        </CBreadcrumbItem>
                    );
                }
                return (
                    <CBreadcrumbItem key={`${item.label}-${idx}`}>
                        <Link
                            href={item.href}
                            className="text-decoration-none"
                        >
                            {item.label}
                        </Link>
                    </CBreadcrumbItem>
                );
            })}
        </CBreadcrumb>
    );
}
