import { CBadge, CCard, CCardBody } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

interface ReadinessProps {
    checks: Array<{
        label: string;
        passed: boolean;
        message: string;
    }>;
}

export default function ReadinessPage({ checks }: ReadinessProps) {
    return (
        <DashboardLayout
            title="Kesiapan Sistem"
            breadcrumbs={[{ label: "Kesiapan Sistem" }]}
        >
            <h1 className="h4 fw-bold mb-1">Pemeriksaan Kesiapan Sistem</h1>
            <p className="text-body-secondary small mb-4">
                Pemeriksaan lingkungan dasar sebelum pelaksanaan ujian.
            </p>
            <CCard className="border-0 shadow-sm mb-4">
                <CCardBody className="d-flex flex-column gap-2">
                    {checks.map((c) => (
                        <div
                            key={c.label}
                            className="d-flex justify-content-between align-items-center border rounded-3 p-3"
                        >
                            <div>
                                <div className="fw-semibold">{c.label}</div>
                                <div className="small text-body-secondary">
                                    {c.message}
                                </div>
                            </div>
                            <CBadge color={c.passed ? "success" : "danger"}>
                                {c.passed ? "Siap" : "Perlu Perbaikan"}
                            </CBadge>
                        </div>
                    ))}
                </CCardBody>
            </CCard>
            <FlashAlert variant="warning">
                <strong>Catatan Kapasitas:</strong> Target 1.000 siswa serentak
                adalah <em>target kualifikasi</em> dan belum boleh diklaim
                tercapai sebelum dilakukan uji beban JMeter pada paket shared
                hosting aktual dengan izin penyedia hosting.
            </FlashAlert>
        </DashboardLayout>
    );
}
