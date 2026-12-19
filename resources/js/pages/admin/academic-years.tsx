import { router, useForm } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CForm,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";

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
            <h1 className="h4 fw-bold mb-4">Tahun Ajaran &amp; Semester</h1>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Tambah Periode
                        </CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post("/admin/academic-years");
                                }}
                            >
                                <div className="mb-3">
                                    <CFormLabel>Tahun Ajaran</CFormLabel>
                                    <CFormInput
                                        placeholder="2026/2027"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData("name", e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Semester</CFormLabel>
                                    <CFormSelect
                                        value={form.data.semester}
                                        onChange={(e) =>
                                            form.setData(
                                                "semester",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="Ganjil">Ganjil</option>
                                        <option value="Genap">Genap</option>
                                    </CFormSelect>
                                </div>
                                <CFormCheck
                                    className="mb-3"
                                    label="Jadikan periode aktif"
                                    checked={form.data.is_active}
                                    onChange={(e) =>
                                        form.setData(
                                            "is_active",
                                            e.target.checked,
                                        )
                                    }
                                />
                                <CButton
                                    type="submit"
                                    color="primary"
                                    className="w-100"
                                >
                                    Simpan Periode
                                </CButton>
                            </CForm>
                        </CCardBody>
                    </CCard>
                </CCol>
                <CCol lg={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardBody>
                            <CTable
                                hover
                                responsive
                                className="align-middle mb-0"
                            >
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell>
                                            Tahun Ajaran
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Semester
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Status
                                        </CTableHeaderCell>
                                        <CTableHeaderCell className="text-end">
                                            Aksi
                                        </CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {academicYears.map((y) => (
                                        <CTableRow key={y.id}>
                                            <CTableDataCell className="fw-semibold">
                                                {y.name}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                {y.semester}
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                <CBadge
                                                    color={
                                                        y.is_active
                                                            ? "success"
                                                            : "secondary"
                                                    }
                                                >
                                                    {y.is_active
                                                        ? "Aktif"
                                                        : "Arsip"}
                                                </CBadge>
                                            </CTableDataCell>
                                            <CTableDataCell className="text-end">
                                                {!y.is_active && (
                                                    <CButton
                                                        size="sm"
                                                        color="primary"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.post(
                                                                `/admin/academic-years/${y.uuid}/activate`,
                                                            )
                                                        }
                                                    >
                                                        Aktifkan
                                                    </CButton>
                                                )}
                                            </CTableDataCell>
                                        </CTableRow>
                                    ))}
                                </CTableBody>
                            </CTable>
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>
        </DashboardLayout>
    );
}
