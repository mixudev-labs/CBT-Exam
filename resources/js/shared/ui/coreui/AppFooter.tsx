import React from 'react';
import { CFooter } from '@coreui/react';

function AppFooterComponent() {
    return (
        <CFooter className="px-4">
            <div>
                <a
                    href="https://coreui.io"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    CoreUI
                </a>
                <span className="ms-1">
                    &copy; 2026 creativeLabs &bull; Distributed by{' '}
                    <a
                        href="https://themewagon.com"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        ThemeWagon
                    </a>
                </span>
            </div>
            <div className="ms-auto">
                <span className="me-1">Powered by</span>
                <a
                    href="https://coreui.io/react"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    CoreUI React Admin &amp; Dashboard Template
                </a>
            </div>
        </CFooter>
    );
}

export const AppFooter = React.memo(AppFooterComponent);
