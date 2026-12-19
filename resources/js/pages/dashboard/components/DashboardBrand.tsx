import type { CSSProperties } from 'react';
import { CCol, CRow, CWidgetStatsD } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cibFacebook, cibLinkedin, cibYoutube } from '@coreui/icons';

/**
 * Disalin langsung dari coreui-react-v1.0.1/src/views/dashboard/DashboardBrand.jsx
 */
export function DashboardBrand({ className }: { className?: string }) {
    return (
        <CRow className={className} xs={{ gutter: 4 }}>
            <CCol sm={6} lg={4}>
                <CWidgetStatsD
                    icon={
                        <CIcon
                            icon={cibFacebook}
                            height={52}
                            className="my-4 text-white"
                        />
                    }
                    values={[
                        { title: 'friends', value: '89k' },
                        { title: 'feeds', value: '459' },
                    ]}
                    style={
                        { '--cui-card-cap-bg': '#3b5998' } as CSSProperties
                    }
                />
            </CCol>
            <CCol sm={6} lg={4}>
                <CWidgetStatsD
                    icon={
                        <CIcon
                            icon={cibYoutube}
                            height={52}
                            className="my-4 text-white"
                        />
                    }
                    values={[
                        { title: 'subscribers', value: '973k' },
                        { title: 'new comments', value: '1.792' },
                    ]}
                    style={
                        { '--cui-card-cap-bg': '#ff0132' } as CSSProperties
                    }
                />
            </CCol>
            <CCol sm={6} lg={4}>
                <CWidgetStatsD
                    icon={
                        <CIcon
                            icon={cibLinkedin}
                            height={52}
                            className="my-4 text-white"
                        />
                    }
                    values={[
                        { title: 'contacts', value: '500+' },
                        { title: 'feeds', value: '292' },
                    ]}
                    style={
                        { '--cui-card-cap-bg': '#4875b4' } as CSSProperties
                    }
                />
            </CCol>
        </CRow>
    );
}
