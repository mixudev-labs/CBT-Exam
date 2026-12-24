import { Link } from "@inertiajs/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface GradingIndexProps {
    exams: Array<{
        id: number;
        uuid: string;
        title: string;
        status: string;
        attempts_count: number;
        candidates_count: number;
        subject: { name: string };
    }>;
}

export default function GradingIndex({ exams }: GradingIndexProps) {
    return (
        <DashboardLayout
            title="Koreksi Jawaban"
            breadcrumbs={[{ label: "Koreksi Jawaban" }]}
        >
            <PageHeader
                eyebrow="PENILAIAN"
                title="Koreksi jawaban"
                description="Periksa jawaban esai, berikan nilai, lalu terbitkan hasil kepada siswa."
            />

            <DataTable
                rows={exams}
                rowKey={(exam) => exam.uuid}
                empty={
                    <EmptyState
                        title="Belum ada ujian untuk dikoreksi"
                        description="Setelah siswa mengumpulkan ujian, daftar koreksi akan muncul di halaman ini."
                    />
                }
                columns={[
                    {
                        key: "title",
                        label: "Judul ujian",
                        render: (exam) => (
                            <span className="fw-semibold">{exam.title}</span>
                        ),
                    },
                    {
                        key: "subject",
                        label: "Mata pelajaran",
                        render: (exam) => exam.subject.name,
                    },
                    {
                        key: "progress",
                        label: "Pengerjaan",
                        render: (exam) =>
                            `${exam.attempts_count} / ${exam.candidates_count}`,
                    },
                    {
                        key: "status",
                        label: "Status",
                        render: (exam) => <StatusBadge status={exam.status} />,
                    },
                    {
                        key: "actions",
                        label: "Aksi",
                        className: "text-end",
                        render: (exam) => (
                            <Link
                                href={`/grading/exams/${exam.uuid}`}
                                className="btn btn-sm btn-primary"
                            >
                                Periksa jawaban
                            </Link>
                        ),
                    },
                ]}
            />
        </DashboardLayout>
    );
}
