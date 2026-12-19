import { useForm } from '@inertiajs/react';
import {
    CButton,
    CCard,
    CCardBody,
    CCol,
    CForm,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CFormTextarea,
    CRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';

interface SchoolProps {
    school: {
        name: string;
        npsn: string | null;
        address: string | null;
        city: string | null;
        province: string | null;
        phone: string | null;
        email: string | null;
        principal_name: string | null;
        principal_nip: string | null;
        timezone: string;
    };
}

export default function SchoolProfilePage({ school }: SchoolProps) {
    const form = useForm({
        name: school.name,
        npsn: school.npsn ?? '',
        address: school.address ?? '',
        city: school.city ?? '',
        province: school.province ?? '',
        phone: school.phone ?? '',
        email: school.email ?? '',
        principal_name: school.principal_name ?? '',
        principal_nip: school.principal_nip ?? '',
        timezone: school.timezone,
    });

    return (
        <DashboardLayout
            title="Pengaturan Sekolah"
            breadcrumbs={[{ label: 'Pengaturan Sekolah' }]}
        >
            <h1 className="h4 fw-bold mb-4">Profil &amp; Pengaturan Sekolah</h1>
            <CCard className="border-0 shadow-sm">
                <CCardBody>
                    <CForm
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.put('/admin/school');
                        }}
                    >
                        <CRow className="g-3">
                            <CCol md={8}>
                                <CFormLabel>Nama Sekolah</CFormLabel>
                                <CFormInput
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    required
                                />
                            </CCol>
                            <CCol md={4}>
                                <CFormLabel>NPSN</CFormLabel>
                                <CFormInput
                                    value={form.data.npsn}
                                    onChange={(e) => form.setData('npsn', e.target.value)}
                                />
                            </CCol>
                            <CCol xs={12}>
                                <CFormLabel>Alamat</CFormLabel>
                                <CFormTextarea
                                    rows={2}
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                />
                            </CCol>
                            <CCol md={4}>
                                <CFormLabel>Kota / Kabupaten</CFormLabel>
                                <CFormInput
                                    value={form.data.city}
                                    onChange={(e) => form.setData('city', e.target.value)}
                                />
                            </CCol>
                            <CCol md={4}>
                                <CFormLabel>Provinsi</CFormLabel>
                                <CFormInput
                                    value={form.data.province}
                                    onChange={(e) => form.setData('province', e.target.value)}
                                />
                            </CCol>
                            <CCol md={4}>
                                <CFormLabel>Zona Waktu</CFormLabel>
                                <CFormSelect
                                    value={form.data.timezone}
                                    onChange={(e) => form.setData('timezone', e.target.value)}
                                >
                                    <option value="Asia/Jakarta">WIB (Asia/Jakarta)</option>
                                    <option value="Asia/Makassar">WITA (Asia/Makassar)</option>
                                    <option value="Asia/Jayapura">WIT (Asia/Jayapura)</option>
                                </CFormSelect>
                            </CCol>
                            <CCol md={6}>
                                <CFormLabel>Nama Kepala Sekolah</CFormLabel>
                                <CFormInput
                                    value={form.data.principal_name}
                                    onChange={(e) => form.setData('principal_name', e.target.value)}
                                />
                            </CCol>
                            <CCol md={6}>
                                <CFormLabel>Email Sekolah</CFormLabel>
                                <CFormInput
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />
                            </CCol>
                        </CRow>
                        <div className="mt-4">
                            <CButton type="submit" color="primary" disabled={form.processing}>
                                Simpan Profil Sekolah
                            </CButton>
                        </div>
                    </CForm>
                </CCardBody>
            </CCard>
        </DashboardLayout>
    );
}
