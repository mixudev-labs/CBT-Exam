import { useForm } from "@inertiajs/react";
import { CForm, CFormInput, CFormSelect } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { AppButton } from "@/shared/ui/coreui/AppButton";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FormField } from "@/shared/ui/coreui/FormField";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";

interface ClassesProps {
    classes: Array<{
        id: number;
        grade_level: string;
        name: string;
        major: string | null;
        homeroom_teacher: string | null;
        students_count: number;
    }>;
}

export default function ClassesPage({ classes }: ClassesProps) {
    const form = useForm({
        grade_level: "X",
        name: "",
        major: "",
        homeroom_teacher: "",
    });

    return (
        <DashboardLayout
            title="Kelas & Rombel"
            breadcrumbs={[{ label: "Kelas & Rombel" }]}
        >
            <PageHeader
                eyebrow="DATA SEKOLAH"
                title="Kelas & rombongan belajar"
                description="Atur daftar kelas dan jumlah siswa untuk pelaksanaan ujian."
            />
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-transparent fw-semibold">
                            Tambah kelas
                        </div>
                        <div className="card-body">
                            <CForm
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post("/admin/classes", {
                                        onSuccess: () =>
                                            form.reset(
                                                "name",
                                                "major",
                                                "homeroom_teacher",
                                            ),
                                    });
                                }}
                            >
                                <FormField label="Tingkat" required>
                                    <CFormSelect
                                        value={form.data.grade_level}
                                        onChange={(event) =>
                                            form.setData(
                                                "grade_level",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="X">Kelas X</option>
                                        <option value="XI">Kelas XI</option>
                                        <option value="XII">Kelas XII</option>
                                    </CFormSelect>
                                </FormField>
                                <FormField label="Nama kelas" required>
                                    <CFormInput
                                        placeholder="Contoh: X-B atau XI IPA 2"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField
                                    label="Jurusan / program"
                                    hint="Boleh dikosongkan"
                                >
                                    <CFormInput
                                        placeholder="Contoh: IPA"
                                        value={form.data.major}
                                        onChange={(event) =>
                                            form.setData(
                                                "major",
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
                                    Simpan kelas
                                </AppButton>
                            </CForm>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <DataTable
                        rows={classes}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                title="Belum ada kelas"
                                description="Tambahkan kelas pertama untuk mulai mengatur peserta ujian."
                            />
                        }
                        columns={[
                            {
                                key: "grade",
                                label: "Tingkat",
                                render: (row) => row.grade_level,
                            },
                            {
                                key: "name",
                                label: "Nama kelas",
                                render: (row) => <strong>{row.name}</strong>,
                            },
                            {
                                key: "major",
                                label: "Jurusan",
                                render: (row) => row.major ?? "-",
                            },
                            {
                                key: "students",
                                label: "Jumlah siswa",
                                render: (row) => row.students_count,
                            },
                        ]}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
