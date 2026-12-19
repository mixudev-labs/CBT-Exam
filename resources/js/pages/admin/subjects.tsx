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
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';

interface SubjectsProps {
    subjects: Array<{
        id: number;
        code: string;
        name: string;
        group_name: string | null;
    }>;
}

export default function SubjectsPage({ subjects }: SubjectsProps) {
    const form = useForm({ code: '', name: '', group_name: 'Wajib' });

    return (
        <DashboardLayout title="Mata Pelajaran" breadcrumbs={[{ label: 'Mata Pelajaran' }]}>
            <h1 className="h4 fw-bold mb-4">Mata Pelajaran</h1>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">Tambah Mata Pelajaran</CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post('/admin/subjects', {
                                        onSuccess: () => form.reset('code', 'name'),
                                    });
                                }}
                            >
                                <div className="mb-3">
                                    <CFormLabel>Kode</CFormLabel>
                                    <CFormInput
                                        placeholder="Contoh: FIS"
                                        value={form.data.code}
                                        onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Nama Mata Pelajaran</CFormLabel>
                                    <CFormInput
                                        placeholder="Contoh: Fisika"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Kelompok</CFormLabel>
                                    <CFormInput
                                        value={form.data.group_name}
                                        onChange={(e) => form.setData('group_name', e.target.value)}
                                    />
                                </div>
                                <CButton type="submit" color="primary" className="w-100">
                                    Simpan Mapel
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
                                        <CTableHeaderCell>Kode</CTableHeaderCell>
                                        <CTableHeaderCell>Nama</CTableHeaderCell>
                                        <CTableHeaderCell>Kelompok</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {subjects.map((s) => (
                                        <CTableRow key={s.id}>
                                            <CTableDataCell className="fw-semibold">{s.code}</CTableDataCell>
                                            <CTableDataCell>{s.name}</CTableDataCell>
                                            <CTableDataCell>{s.group_name ?? '-'}</CTableDataCell>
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
