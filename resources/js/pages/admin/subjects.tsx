import { useForm } from "@inertiajs/react";
import { CForm, CFormInput } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { AppButton } from "@/shared/ui/coreui/AppButton";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FormField } from "@/shared/ui/coreui/FormField";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";

interface SubjectsProps {
    subjects: Array<{
        id: number;
        code: string;
        name: string;
        group_name: string | null;
    }>;
}

export default function SubjectsPage({ subjects }: SubjectsProps) {
    const form = useForm({ code: "", name: "", group_name: "Wajib" });

    return (
        <DashboardLayout
            title="Mata Pelajaran"
            breadcrumbs={[{ label: "Mata Pelajaran" }]}
        >
            <PageHeader
                eyebrow="DATA SEKOLAH"
                title="Mata pelajaran"
                description="Kelola mata pelajaran yang digunakan dalam bank soal dan ujian."
            />
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-transparent fw-semibold">
                            Tambah mata pelajaran
                        </div>
                        <div className="card-body">
                            <CForm
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post("/admin/subjects", {
                                        onSuccess: () =>
                                            form.reset("code", "name"),
                                    });
                                }}
                            >
                                <FormField label="Kode" required>
                                    <CFormInput
                                        placeholder="Contoh: FIS"
                                        value={form.data.code}
                                        onChange={(event) =>
                                            form.setData(
                                                "code",
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Nama mata pelajaran" required>
                                    <CFormInput
                                        placeholder="Contoh: Fisika"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Kelompok">
                                    <CFormInput
                                        value={form.data.group_name}
                                        onChange={(event) =>
                                            form.setData(
                                                "group_name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <AppButton
                                    type="submit"
                                    color="primary"
                                    className="w-100"
                                    busy={form.processing}
                                    busyLabel="Menyimpan..."
                                >
                                    Simpan mapel
                                </AppButton>
                            </CForm>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <DataTable
                        rows={subjects}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                title="Belum ada mata pelajaran"
                                description="Tambahkan mata pelajaran pertama untuk mulai membuat bank soal."
                            />
                        }
                        columns={[
                            {
                                key: "code",
                                label: "Kode",
                                render: (row) => <strong>{row.code}</strong>,
                            },
                            {
                                key: "name",
                                label: "Nama",
                                render: (row) => row.name,
                            },
                            {
                                key: "group",
                                label: "Kelompok",
                                render: (row) => row.group_name ?? "-",
                            },
                        ]}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
