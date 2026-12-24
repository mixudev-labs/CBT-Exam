import { Link } from "@inertiajs/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ReportsIndexProps {
    exams: Array<{
        id: number;
        uuid: string;
        title: string;
        status: string;
        candidates_count: number;
        attempts_count: number;
        subject: { name: string };
    }>;
}

export default function ReportsIndexPage({ exams }: ReportsIndexProps) {
    return (
        <DashboardLayout
            title="Nilai & Laporan"
            breadcrumbs={[{ label: "Nilai & Laporan" }]}
        >
            <PageHeader
                eyebrow="LAPORAN SEKOLAH"
                title="Nilai & laporan ujian"
                description="Lihat hasil ujian, ketuntasan siswa, dan unduh rekap untuk kebutuhan sekolah."
            />

            <DataTable
                rows={exams}
                rowKey={(exam) => exam.uuid}
                empty={
                    <EmptyState
                        title="Belum ada laporan ujian"
                        description="Buat dan jalankan ujian untuk melihat rekap nilai dan statistik pelaksanaan."
                    />
                }
                columns={[
                    {
                        key: "title",
                        label: "Ujian",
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
                        key: "participants",
                        label: "Peserta",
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
                            <div className="d-flex justify-content-end gap-1">
                                <Link
                                    href={`/reports/exams/${exam.uuid}`}
                                    className="btn btn-sm btn-outline-primary"
                                >
                                    Lihat laporan
                                </Link>
                                <a
                                    href={`/reports/exams/${exam.uuid}/export-xlsx`}
                                    className="btn btn-sm btn-outline-success"
                                >
                                    Unduh Excel
                                </a>
                            </div>
                        ),
                    },
                ]}
            />
        </DashboardLayout>
    );
}
