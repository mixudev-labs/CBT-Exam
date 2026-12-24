import { CBadge, CCard, CCardBody } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilCheckCircle, cilWarning } from '@coreui/icons';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { PageHeader } from '@/shared/ui/coreui/PageHeader';

interface ReadinessProps {
    checks: Array<{
        label: string;
        passed: boolean;
        message: string;
    }>;
}

export default function ReadinessPage({ checks }: ReadinessProps) {
    const passedCount = checks.filter((check) => check.passed).length;
    const allPassed = passedCount === checks.length;

    return (
        <DashboardLayout
            title="Kesiapan Sistem"
            breadcrumbs={[{ label: 'Kesiapan Sistem' }]}
        >
            <PageHeader
                eyebrow="SISTEM"
                title="Kesiapan sistem"
                description="Ringkasan pemeriksaan lingkungan server sebelum pelaksanaan ujian."
                actions={
                    <CBadge
                        color={allPassed ? 'success' : 'warning'}
                        className="px-3 py-2"
                    >
                        {passedCount}/{checks.length} terpenuhi
                    </CBadge>
                }
            />

            <CCard className="border-0 shadow-sm mb-3">
                <CCardBody className="p-0">
                    {checks.map((check, index) => (
                        <div
                            key={check.label}
                            className={`d-flex justify-content-between align-items-center gap-3 px-4 py-3 ${
                                index < checks.length - 1 ? 'border-bottom' : ''
                            }`}
                        >
                            <div className="d-flex align-items-start gap-3 min-w-0">
                                <CIcon
                                    icon={
                                        check.passed
                                            ? cilCheckCircle
                                            : cilWarning
                                    }
                                    className={`flex-shrink-0 mt-1 ${
                                        check.passed
                                            ? 'text-success'
                                            : 'text-danger'
                                    }`}
                                />
                                <div className="min-w-0">
                                    <div className="fw-semibold">
                                        {check.label}
                                    </div>
                                    <div className="small text-body-secondary">
                                        {check.message}
                                    </div>
                                </div>
                            </div>
                            <CBadge
                                color={check.passed ? 'success' : 'danger'}
                                className="flex-shrink-0"
                            >
                                {check.passed ? 'Siap' : 'Perlu perbaikan'}
                            </CBadge>
                        </div>
                    ))}
                </CCardBody>
            </CCard>

            <p className="small text-body-secondary mb-0">
                Catatan kapasitas: target 1.000 siswa serentak merupakan target
                kualifikasi dan perlu diverifikasi uji beban pada lingkungan
                hosting aktual.
            </p>
        </DashboardLayout>
    );
}
