import { CCard, CCardBody, CCol, CRow } from '@coreui/react';

interface WidgetsDropdownProps {
    className?: string;
    stats?: Record<string, number>;
}

const labels: Record<string, string> = {
    students: 'Siswa aktif',
    active_exams: 'Ujian aktif',
    questions: 'Soal',
    submitted_attempts: 'Terkumpul',
};

export function WidgetsDropdown({
    className,
    stats = {},
}: WidgetsDropdownProps) {
    const items = Object.entries(stats)
        .filter(([key]) => labels[key])
        .slice(0, 4);

    if (items.length === 0) {
        return null;
    }

    return (
        <CRow className={className} xs={{ gutter: 3 }}>
            {items.map(([key, value]) => (
                <CCol key={key} xs={6} xl={3}>
                    <CCard className="border-0 shadow-sm h-100">
                        <CCardBody>
                            <div className="small text-body-secondary">
                                {labels[key]}
                            </div>
                            <div className="fs-4 fw-bold">{value}</div>
                        </CCardBody>
                    </CCard>
                </CCol>
            ))}
        </CRow>
    );
}
