import { useForm } from "@inertiajs/react";
import { CForm, CFormInput } from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { AppButton } from "@/shared/ui/coreui/AppButton";
import { DataTable } from "@/shared/ui/coreui/DataTable";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { FormField } from "@/shared/ui/coreui/FormField";
import { PageHeader } from "@/shared/ui/coreui/PageHeader";

interface RoomsProps {
    rooms: Array<{
        id: number;
        code: string;
        name: string;
        capacity: number;
        location: string | null;
    }>;
}

export default function RoomsPage({ rooms }: RoomsProps) {
    const form = useForm({ code: "", name: "", capacity: "36", location: "" });

    return (
        <DashboardLayout
            title="Ruang Ujian"
            breadcrumbs={[{ label: "Ruang Ujian" }]}
        >
            <PageHeader
                eyebrow="PELAKSANAAN"
                title="Ruang ujian"
                description="Siapkan ruang dan kapasitas yang digunakan saat ujian berlangsung."
            />
            <div className="row g-4">
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-transparent fw-semibold">
                            Tambah ruang
                        </div>
                        <div className="card-body">
                            <CForm
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    form.post("/admin/rooms", {
                                        onSuccess: () =>
                                            form.reset(
                                                "code",
                                                "name",
                                                "location",
                                            ),
                                    });
                                }}
                            >
                                <FormField label="Kode ruang" required>
                                    <CFormInput
                                        placeholder="LAB-2"
                                        value={form.data.code}
                                        onChange={(event) =>
                                            form.setData(
                                                "code",
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Nama ruang" required>
                                    <CFormInput
                                        placeholder="Lab Komputer 2"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                "name",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Kapasitas kursi" required>
                                    <CFormInput
                                        type="number"
                                        min="1"
                                        value={form.data.capacity}
                                        onChange={(event) =>
                                            form.setData(
                                                "capacity",
                                                event.target.value,
                                            )
                                        }
                                    />
                                </FormField>
                                <FormField label="Lokasi">
                                    <CFormInput
                                        placeholder="Gedung B Lantai 1"
                                        value={form.data.location}
                                        onChange={(event) =>
                                            form.setData(
                                                "location",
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
                                    Simpan ruang
                                </AppButton>
                            </CForm>
                        </div>
                    </div>
                </div>
                <div className="col-lg-8">
                    <DataTable
                        rows={rooms}
                        rowKey={(row) => row.id}
                        empty={
                            <EmptyState
                                title="Belum ada ruang ujian"
                                description="Tambahkan ruang untuk mengatur pelaksanaan ujian sekolah."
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
                                label: "Nama ruang",
                                render: (row) => row.name,
                            },
                            {
                                key: "capacity",
                                label: "Kapasitas",
                                render: (row) => row.capacity,
                            },
                            {
                                key: "location",
                                label: "Lokasi",
                                render: (row) => row.location ?? "-",
                            },
                        ]}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
