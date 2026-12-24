import { useForm } from "@inertiajs/react";
import { CBadge, CForm, CFormInput, CFormSelect } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { AppButton } from "@/shared/ui/coreui/AppButton";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FormField } from "@/shared/ui/coreui/FormField";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";
import { ROLE_LABELS, type UserRole } from "@/app/navigation/roleNavigation";

interface TeachersProps {
    staff: Array<{
        id: number;
        name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        teacher_profile: { nip: string | null } | null;
    }>;
}

export default function TeachersPage({ staff }: TeachersProps) {
    const form = useForm({
        name: "",
        email: "",
        role: "teacher",
        password: "",
        nip: "",
    });

    return (
        <DashboardLayout
            title="Guru & Staf"
            breadcrumbs={[{ label: "Guru & Staf" }]}
        >
            <PageHeader
                eyebrow="DATA SEKOLAH"
                title="Guru, operator, dan pengawas"
                description="Buat dan kelola akun staf yang membantu pelaksanaan ujian."
            />
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-transparent fw-semibold">
                            Tambah akun staf
                        </div>
                        <div className="card-body">
                            <CForm
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post("/admin/teachers", {
                                        onSuccess: () =>
                                            form.reset(
                                                "name",
                                                "email",
                                                "password",
                                                "nip",
                                            ),
                                    });
                                }}
                            >
                                <FormField label="Nama lengkap" required>
                                    <CFormInput
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Email" required>
                                    <CFormInput
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                "email",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Peran" required>
                                    <CFormSelect
                                        value={form.data.role}
                                        onChange={(event) =>
                                            form.setData(
                                                "role",
                                                event.target.value,
                                            )
                                        }
                                    >
                                        <option value="teacher">Guru</option>
                                        <option value="proctor">
                                            Pengawas ujian
                                        </option>
                                        <option value="operator">
                                            Operator sekolah
                                        </option>
                                        <option value="principal">
                                            Kepala sekolah
                                        </option>
                                        <option value="admin">
                                            Administrator sekolah
                                        </option>
                                    </CFormSelect>
                                </FormField>
                                <FormField label="NIP" hint="Opsional">
                                    <CFormInput
                                        value={form.data.nip}
                                        onChange={(event) =>
                                            form.setData(
                                                "nip",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField
                                    label="Kata sandi awal"
                                    hint="Minimal 8 karakter"
                                    required
                                >
                                    <CFormInput
                                        type="password"
                                        value={form.data.password}
                                        onChange={(event) =>
                                            form.setData(
                                                "password",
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
                                    busyLabel="Membuat akun..."
                                >
                                    Buat akun
                                </AppButton>
                            </CForm>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <DataTable
                        rows={staff}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                title="Belum ada akun staf"
                                description="Buat akun guru, operator, atau pengawas untuk mulai membagi tugas."
                            />
                        }
                        columns={[
                            {
                                key: "name",
                                label: "Nama",
                                render: (row) => <strong>{row.name}</strong>,
                            },
                            {
                                key: "email",
                                label: "Email",
                                render: (row) => row.email,
                            },
                            {
                                key: "role",
                                label: "Peran",
                                render: (row) => (
                                    <CBadge color="primary">
                                        {ROLE_LABELS[row.role] ?? row.role}
                                    </CBadge>
                                ),
                            },
                            {
                                key: "nip",
                                label: "NIP",
                                render: (row) =>
                                    row.teacher_profile?.nip ?? "-",
                            },
                        ]}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
