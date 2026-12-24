import {
    CBadge,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { DashboardBrand } from '@/pages/dashboard/components/DashboardBrand';
import { MainChart } from '@/pages/dashboard/components/MainChart';
import { WidgetsDropdown } from '@/pages/dashboard/components/WidgetsDropdown';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';

interface DashboardProps {
    role: string;
    stats: Record<string, number>;
    upcomingExams: Array<{
        id: number;
        uuid: string;
        title: string;
        subject_name: string;
        status: string;
        duration_minutes: number;
        sessions_count: number;
    }>;
    pendingTasks: Array<{ title: string; href: string; tone: string }>;
}

const STAT_LABELS: Record<string, string> = {
    students: 'Siswa aktif',
    classes: 'Kelas',
    subjects: 'Mata pelajaran',
    questions: 'Soal',
    active_exams: 'Ujian aktif',
    open_incidents: 'Kejadian terbuka',
    my_exams: 'Ujian saya',
    draft_questions: 'Soal draft',
    ungraded_essays: 'Esai menunggu koreksi',
    assigned_sessions: 'Sesi ditugaskan',
    active_attempts: 'Sedang mengerjakan',
    submitted_attempts: 'Sudah mengumpulkan',
    total_exams: 'Total ujian',
    published_results: 'Hasil diterbitkan',
    total_students: 'Total siswa',
};

export default function DashboardPage({
    role,
    stats,
    upcomingExams,
    pendingTasks,
}: DashboardProps) {
    const statEntries = Object.entries(stats).filter(
        ([key]) => STAT_LABELS[key],
    );

    return (
        <DashboardLayout title="Dashboard">
            <DashboardBrand className="mb-4" />
            <WidgetsDropdown className="mb-4" stats={stats} />
            <CRow className="g-3 mb-4">
                {statEntries.map(([key, value]) => (
                    <CCol key={key} xs={6} md={4} xl={3}>
                        <CCard className="border-0 shadow-sm h-100">
                            <CCardBody>
                                <div className="small text-body-secondary">
                                    {STAT_LABELS[key]}
                                </div>
                                <div className="fs-3 fw-bold">{value}</div>
                            </CCardBody>
                        </CCard>
                    </CCol>
                ))}
            </CRow>
            <CRow className="g-4">
                <CCol xl={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Ujian terbaru
                        </CCardHeader>
                        <CCardBody className="p-0">
                            {upcomingExams.length === 0 ? (
                                <div className="p-4 text-body-secondary small">
                                    Belum ada ujian yang dapat ditampilkan.
                                </div>
                            ) : (
                                <CTable
                                    hover
                                    responsive
                                    className="align-middle mb-0"
                                >
                                    <CTableHead>
                                        <CTableRow>
                                            <CTableHeaderCell>
                                                Ujian
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                Mapel
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                Sesi
                                            </CTableHeaderCell>
                                            <CTableHeaderCell>
                                                Status
                                            </CTableHeaderCell>
                                        </CTableRow>
                                    </CTableHead>
                                    <CTableBody>
                                        {upcomingExams.map((exam) => (
                                            <CTableRow key={exam.id}>
                                                <CTableDataCell className="fw-semibold">
                                                    {exam.title}
                                                    <div className="small text-body-secondary">
                                                        {exam.duration_minutes}{' '}
                                                        menit
                                                    </div>
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    {exam.subject_name}
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    {exam.sessions_count}
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    <StatusBadge
                                                        status={exam.status}
                                                    />
                                                </CTableDataCell>
                                            </CTableRow>
                                        ))}
                                    </CTableBody>
                                </CTable>
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>
                <CCol xl={4}>
                    <CCard className="border-0 shadow-sm mb-4">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Tugas yang perlu ditindaklanjuti
                        </CCardHeader>
                        <CCardBody>
                            {pendingTasks.length === 0 ? (
                                <div className="small text-body-secondary">
                                    Tidak ada tugas tertunda.
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-2">
                                    {pendingTasks.map((task) => (
                                        <a
                                            key={task.href + task.title}
                                            href={task.href}
                                            className="d-flex justify-content-between align-items-center gap-2 text-decoration-none"
                                        >
                                            <span className="small text-body">
                                                {task.title}
                                            </span>
                                            <CBadge
                                                color={
                                                    task.tone === 'danger'
                                                        ? 'danger'
                                                        : 'warning'
                                                }
                                            >
                                                Buka
                                            </CBadge>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </CCardBody>
                    </CCard>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Aktivitas peran
                        </CCardHeader>
                        <CCardBody className="small text-body-secondary">
                            Dashboard menampilkan ringkasan khusus untuk peran{' '}
                            <strong className="text-body">{role}</strong>.
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>
            <CCard className="border-0 shadow-sm mt-4">
                <CCardBody>
                    <MainChart />
                </CCardBody>
            </CCard>
        </DashboardLayout>
    );
}
