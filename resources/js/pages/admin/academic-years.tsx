import { router, useForm } from "@inertiajs/react";
import {
    CBadge,
    CForm,
    CFormCheck,
    CFormInput,
    CFormSelect,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { AppButton } from "@/shared/ui/coreui/AppButton";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FormField } from "@/shared/ui/coreui/FormField";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";

interface AcademicYearsProps {
    academicYears: Array<{
        id: number;
        uuid: string;
        name: string;
        semester: string;
        is_active: boolean;
    }>;
}

export default function AcademicYearsPage({
    academicYears,
}: AcademicYearsProps) {
    const form = useForm({
        name: "2026/2027",
        semester: "Genap",
        is_active: true,
    });

    return (
        <DashboardLayout
            title="Tahun Ajaran"
            breadcrumbs={[{ label: "Tahun Ajaran" }]}
        >
            <PageHeader
                eyebrow="DATA SEKOLAH"
                title="Tahun ajaran & semester"
                description="Atur periode belajar yang digunakan untuk data kelas dan ujian."
            />
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-transparent fw-semibold">
                            Tambah periode
                        </div>
                        <div className="card-body">
                            <CForm
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post("/admin/academic-years");
                                }}
                            >
                                <FormField label="Tahun ajaran" required>
                                    <CFormInput
                                        placeholder="2026/2027"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Semester" required>
                                    <CFormSelect
                                        value={form.data.semester}
                                        onChange={(event) =>
                                            form.setData(
                                                "semester",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="Ganjil">Ganjil</option>
                                        <option value="Genap">Genap</option>
                                    </CFormSelect>
                                </FormField>
                                <CFormCheck
                                    className="mb-3"
                                    label="Jadikan periode aktif"
                                    checked={form.data.is_active}
                                    onChange={(event) =>
                                        form.setData(
                                            "is_active",
                                            event.target.checked,
                                        )
                                    }
                                />
                                <AppButton
                                    type="submit"
                                    color="primary"
                                    className="w-100"
                                    busy={form.processing}
                                    busyLabel="Menyimpan..."
                                >
                                    Simpan periode
                                </AppButton>
                            </CForm>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <DataTable
                        rows={academicYears}
                        rowKey={(row) => row.uuid}
                        empty={
                            <EmptyState
                                title="Belum ada tahun ajaran"
                                description="Tambahkan periode belajar pertama untuk mulai mengatur kalender ujian."
                            />
                        }
                        columns={[
                            {
                                key: "name",
                                label: "Tahun ajaran",
                                render: (row) => <strong>{row.name}</strong>,
                            },
                            {
                                key: "semester",
                                label: "Semester",
                                render: (row) => row.semester,
                            },
                            {
                                key: "status",
                                label: "Status",
                                render: (row) => (
                                    <CBadge
                                        color={
                                            row.is_active
                                                ? "success"
                                                : "secondary"
                                        }
                                    >
                                        {row.is_active ? "Aktif" : "Arsip"}
                                    </CBadge>
                                ),
                            },
                            {
                                key: "actions",
                                label: "Aksi",
                                className: "text-end",
                                render: (row) =>
                                    !row.is_active && (
                                        <AppButton
                                            size="sm"
                                            color="primary"
                                            variant="outline"
                                            onClick={() =>
                                                router.post(
                                                    `/admin/academic-years/${row.uuid}/activate`,
                                                )
                                            }
                                        >
                                            Aktifkan
                                        </AppButton>
                                    ),
                            },
                        ]}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
