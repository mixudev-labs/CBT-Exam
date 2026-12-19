import { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CForm,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface PreviewRow {
    row_number: number;
    nis: string;
    name: string;
    class_name: string;
    gender: string;
    nisn: string;
    status: string;
    warning: string | null;
}

interface StudentsProps {
    students: {
        data: Array<{
            id: number;
            nis: string;
            nisn: string | null;
            name: string;
            gender: string | null;
            status: string;
            class_group: { name: string } | null;
        }>;
    };
    classes: Array<{ id: number; name: string; grade_level: string }>;
    filters: { search: string; class_group_id: string };
}

function getCookie(name: string): string {
    const match = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : "";
}

export default function StudentsPage({
    students,
    classes,
    filters,
}: StudentsProps) {
    const [search, setSearch] = useState(filters.search);
    const [importModal, setImportModal] = useState(false);
    const [previewRows, setPreviewRows] = useState<PreviewRow[]>([]);
    const [importError, setImportError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const form = useForm({
        nis: "",
        nisn: "",
        name: "",
        gender: "L",
        class_group_id: classes[0]?.id ? String(classes[0].id) : "",
    });

    const handlePreviewUpload = async (file: File | null) => {
        if (!file) {
            return;
        }
        setUploading(true);
        setImportError(null);
        const body = new FormData();
        body.append("file", file);
        try {
            const res = await fetch("/admin/students/import/preview", {
                method: "POST",
                body,
                credentials: "same-origin",
                headers: {
                    Accept: "application/json",
                    "X-XSRF-TOKEN": getCookie("XSRF-TOKEN"),
                },
            });
            const json = (await res.json()) as {
                data?: PreviewRow[];
                message?: string;
            };
            if (!res.ok) {
                setImportError(
                    json.message ?? "File Excel tidak dapat dibaca.",
                );
                return;
            }
            setPreviewRows(json.data ?? []);
        } catch {
            setImportError(
                "Gagal membaca file Excel. Pastikan format .xlsx valid.",
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <DashboardLayout
            title="Data Siswa"
            breadcrumbs={[{ label: "Data Siswa" }]}
        >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h1 className="h4 fw-bold mb-1">Data Siswa</h1>
                    <p className="text-body-secondary small mb-0">
                        Tambah siswa satu per satu atau impor massal melalui
                        template Excel (.xlsx).
                    </p>
                </div>
                <div className="d-flex gap-2">
                    <a
                        href="/admin/students/template"
                        className="btn btn-outline-success"
                    >
                        Unduh Template Excel
                    </a>
                    <CButton
                        color="primary"
                        onClick={() => setImportModal(true)}
                    >
                        Impor Excel (Preview)
                    </CButton>
                </div>
            </div>

            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Tambah Siswa Manual
                        </CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post("/admin/students", {
                                        onSuccess: () =>
                                            form.reset("nis", "nisn", "name"),
                                    });
                                }}
                            >
                                <div className="mb-2">
                                    <CFormLabel>NIS</CFormLabel>
                                    <CFormInput
                                        value={form.data.nis}
                                        onChange={(e) =>
                                            form.setData("nis", e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="mb-2">
                                    <CFormLabel>Nama Lengkap</CFormLabel>
                                    <CFormInput
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData("name", e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="mb-2">
                                    <CFormLabel>Kelas</CFormLabel>
                                    <CFormSelect
                                        value={form.data.class_group_id}
                                        onChange={(e) =>
                                            form.setData(
                                                "class_group_id",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="">
                                            -- Pilih Kelas --
                                        </option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Jenis Kelamin</CFormLabel>
                                    <CFormSelect
                                        value={form.data.gender}
                                        onChange={(e) =>
                                            form.setData(
                                                "gender",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="L">Laki-laki (L)</option>
                                        <option value="P">Perempuan (P)</option>
                                    </CFormSelect>
                                </div>
                                <CButton
                                    type="submit"
                                    color="primary"
                                    className="w-100"
                                >
                                    Simpan Siswa
                                </CButton>
                            </CForm>
                        </CCardBody>
                    </CCard>
                </CCol>
                <CCol lg={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <span className="fw-semibold">Daftar Siswa</span>
                            <CForm
                                className="d-flex gap-2"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    router.get("/admin/students", { search });
                                }}
                            >
                                <CFormInput
                                    size="sm"
                                    placeholder="Cari NIS atau nama..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                <CButton
                                    type="submit"
                                    size="sm"
                                    color="secondary"
                                    variant="outline"
                                >
                                    Cari
                                </CButton>
                            </CForm>
                        </CCardHeader>
                        <CCardBody>
                            <CTable
                                hover
                                responsive
                                className="align-middle mb-0"
                            >
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell>NIS</CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Nama Lengkap
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Kelas
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>L/P</CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Status
                                        </CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {students.data.map((s) => (
                                        <CTableRow key={s.id}>
                                            <CTableDataCell className="fw-medium">
                                                {s.nis}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                {s.name}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                {s.class_group?.name ?? "-"}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                {s.gender ?? "-"}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                <StatusBadge
                                                    status={s.status}
                                                />
                                            </CTableDataCell>
                                        </CTableRow>
                                    ))}
                                </CTableBody>
                            </CTable>
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>

            <CModal
                size="lg"
                visible={importModal}
                onClose={() => setImportModal(false)}
            >
                <CModalHeader>
                    <CModalTitle>
                        Impor Data Siswa dari Excel (.xlsx)
                    </CModalTitle>
                </CModalHeader>
                <CModalBody>
                    {importError && (
                        <FlashAlert variant="error">{importError}</FlashAlert>
                    )}
                    <div className="mb-3">
                        <CFormLabel>
                            Pilih file Excel (.xlsx) sesuai template
                        </CFormLabel>
                        <CFormInput
                            type="file"
                            accept=".xlsx"
                            onChange={(e) =>
                                void handlePreviewUpload(
                                    e.target.files?.[0] ?? null,
                                )
                            }
                            disabled={uploading}
                        />
                    </div>
                    {previewRows.length > 0 && (
                        <CTable small responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>NIS</CTableHeaderCell>
                                    <CTableHeaderCell>Nama</CTableHeaderCell>
                                    <CTableHeaderCell>Kelas</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {previewRows.map((r) => (
                                    <CTableRow key={r.row_number}>
                                        <CTableDataCell>{r.nis}</CTableDataCell>
                                        <CTableDataCell>
                                            {r.name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {r.class_name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge
                                                color={
                                                    r.status === "valid"
                                                        ? "success"
                                                        : r.status === "update"
                                                          ? "info"
                                                          : "danger"
                                                }
                                            >
                                                {r.status}
                                            </CBadge>
                                            {r.warning && (
                                                <div className="small text-body-secondary">
                                                    {r.warning}
                                                </div>
                                            )}
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    )}
                </CModalBody>
                <CModalFooter>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => setImportModal(false)}
                    >
                        Tutup
                    </CButton>
                    <CButton
                        color="primary"
                        disabled={previewRows.length === 0}
                        onClick={() => {
                            router.post(
                                "/admin/students/import/commit",
                                {
                                    rows: previewRows.map((r) => ({
                                        row_number: r.row_number,
                                        nis: r.nis,
                                        name: r.name,
                                        class_name: r.class_name,
                                        gender: r.gender,
                                        nisn: r.nisn,
                                        status: r.status,
                                        warning: r.warning,
                                    })),
                                },
                                {
                                    onSuccess: () => {
                                        setImportModal(false);
                                        setPreviewRows([]);
                                    },
                                },
                            );
                        }}
                    >
                        Simpan Hasil Impor ({previewRows.length} baris)
                    </CButton>
                </CModalFooter>
            </CModal>
        </DashboardLayout>
    );
}
