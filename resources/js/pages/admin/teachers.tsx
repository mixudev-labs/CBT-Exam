import { useForm } from '@inertiajs/react';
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
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { ROLE_LABELS, type UserRole } from '@/app/navigation/roleNavigation';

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
        name: '',
        email: '',
        role: 'teacher',
        password: '',
        nip: '',
    });

    return (
        <DashboardLayout title="Guru & Staf" breadcrumbs={[{ label: 'Guru & Staf' }]}>
            <h1 className="h4 fw-bold mb-4">Guru, Operator &amp; Pengawas</h1>
            <CRow className="g-4">
                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">Tambah Akun Staf</CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post('/admin/teachers', {
                                        onSuccess: () => form.reset('name', 'email', 'password', 'nip'),
                                    });
                                }}
                            >
                                <div className="mb-2">
                                    <CFormLabel>Nama Lengkap</CFormLabel>
                                    <CFormInput
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-2">
                                    <CFormLabel>Email</CFormLabel>
                                    <CFormInput
                                        type="email"
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="mb-2">
                                    <CFormLabel>Peran</CFormLabel>
                                    <CFormSelect
                                        value={form.data.role}
                                        onChange={(e) => form.setData('role', e.target.value)}
                                    >
                                        <option value="teacher">Guru</option>
                                        <option value="proctor">Pengawas Ujian</option>
                                        <option value="operator">Operator Sekolah</option>
                                        <option value="principal">Kepala Sekolah</option>
                                        <option value="admin">Administrator Sekolah</option>
                                    </CFormSelect>
                                </div>
                                <div className="mb-2">
                                    <CFormLabel>NIP (opsional)</CFormLabel>
                                    <CFormInput
                                        value={form.data.nip}
                                        onChange={(e) => form.setData('nip', e.target.value)}
                                    />
                                </div>
                                <div className="mb-3">
                                    <CFormLabel>Kata Sandi Awal (min. 8 karakter)</CFormLabel>
                                    <CFormInput
                                        type="password"
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                        required
                                    />
                                </div>
                                <CButton type="submit" color="primary" className="w-100">
                                    Buat Akun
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
                                        <CTableHeaderCell>Nama</CTableHeaderCell>
                                        <CTableHeaderCell>Email</CTableHeaderCell>
                                        <CTableHeaderCell>Peran</CTableHeaderCell>
                                        <CTableHeaderCell>NIP</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {staff.map((u) => (
                                        <CTableRow key={u.id}>
                                            <CTableDataCell className="fw-semibold">{u.name}</CTableDataCell>
                                            <CTableDataCell>{u.email}</CTableDataCell>
                                            <CTableDataCell>
                                                <CBadge color="primary">{ROLE_LABELS[u.role] ?? u.role}</CBadge>
                                            </CTableDataCell>
                                            <CTableDataCell>{u.teacher_profile?.nip ?? '-'}</CTableDataCell>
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
