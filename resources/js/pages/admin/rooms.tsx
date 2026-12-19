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
    const form = useForm({ code: '', name: '', capacity: '36', location: '' });

    return (
        <DashboardLayout title="Ruang Ujian" breadcrumbs={[{ label: 'Ruang Ujian' }]}>
            <h1 className="h4 fw-bold mb-4">Ruang Ujian</h1>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">Tambah Ruang</CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post('/admin/rooms', {
                                        onSuccess: () => form.reset('code', 'name', 'location'),
                                    });
                                }}
                            >
                                <div className="mb-3">
                                    <CFormLabel>Kode Ruang</CFormLabel>
                                    <CFormInput
                                        placeholder="LAB-2"
                                        value={form.data.code}
                                        onChange={(e) => form.setData('code', e.target.value.toUpperCase())}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Nama Ruang</CFormLabel>
                                    <CFormInput
                                        placeholder="Lab Komputer 2"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Kapasitas Kursi</CFormLabel>
                                    <CFormInput
                                        type="number"
                                        min="1"
                                        value={form.data.capacity}
                                        onChange={(e) => form.setData('capacity', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Lokasi</CFormLabel>
                                    <CFormInput
                                        placeholder="Gedung B Lantai 1"
                                        value={form.data.location}
                                        onChange={(e) => form.setData('location', e.target.value)}
                                    />
                                </div>
                                <CButton type="submit" color="primary" className="w-100">
                                    Simpan Ruang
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
                                        <CTableHeaderCell>Nama Ruang</CTableHeaderCell>
                                        <CTableHeaderCell>Kapasitas</CTableHeaderCell>
                                        <CTableHeaderCell>Lokasi</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {rooms.map((r) => (
                                        <CTableRow key={r.id}>
                                            <CTableDataCell className="fw-semibold">{r.code}</CTableDataCell>
                                            <CTableDataCell>{r.name}</CTableDataCell>
                                            <CTableDataCell>{r.capacity}</CTableDataCell>
                                            <CTableDataCell>{r.location ?? '-'}</CTableDataCell>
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
