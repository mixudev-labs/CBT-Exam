import { useForm } from '@inertiajs/react';
import {
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CForm,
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
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';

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
        grade_level: 'X',
        name: '',
        major: '',
        homeroom_teacher: '',
    });

    return (
        <DashboardLayout title="Kelas & Rombel" breadcrumbs={[{ label: 'Kelas & Rombel' }]}>
            <h1 className="h4 fw-bold mb-4">Kelas &amp; Rombongan Belajar</h1>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">Tambah Kelas</CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post('/admin/classes', {
                                        onSuccess: () => form.reset('name', 'major', 'homeroom_teacher'),
                                    });
                                }}
                            >
                                <div className="mb-3">
                                    <CFormLabel>Tingkat</CFormLabel>
                                    <CFormSelect
                                        value={form.data.grade_level}
                                        onChange={(e) => form.setData('grade_level', e.target.value)}
                                    >
                                        <option value="X">Kelas X</option>
                                        <option value="XI">Kelas XI</option>
                                        <option value="XII">Kelas XII</option>
                                    </CFormSelect>
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Nama Kelas</CFormLabel>
                                    <CFormInput
                                        placeholder="Contoh: X-B atau XI IPA 2"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Jurusan / Program</CFormLabel>
                                    <CFormInput
                                        placeholder="Opsional"
                                        value={form.data.major}
                                        onChange={(e) => form.setData('major', e.target.value)}
                                    />
                                </div>
                                <CButton type="submit" color="primary" className="w-100">
                                    Simpan Kelas
                                </CButton>
                            </CForm>
                        </CCardBody>
                    </CCard>
                </CCol>
                <CCol lg={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardBody>
                            <CTable hover responsive className="align-middle mb-0">
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell>Tingkat</CTableHeaderCell>
                                        <CTableHeaderCell>Nama Kelas</CTableHeaderCell>
                                        <CTableHeaderCell>Jurusan</CTableHeaderCell>
                                        <CTableHeaderCell>Jumlah Siswa</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {classes.map((c) => (
                                        <CTableRow key={c.id}>
                                            <CTableDataCell>{c.grade_level}</CTableDataCell>
                                            <CTableDataCell className="fw-semibold">{c.name}</CTableDataCell>
                                            <CTableDataCell>{c.major ?? '-'}</CTableDataCell>
                                            <CTableDataCell>{c.students_count}</CTableDataCell>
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
