import { useState, type FormEvent } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    CButton,
    CCard,
    CCardBody,
    CCol,
    CContainer,
    CForm,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CInputGroup,
    CInputGroupText,
    CRow,
    CTooltip,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilArrowRight, cilLockLocked } from "@coreui/icons";
import { logo } from "@/assets/coreui/brand/logo";
import { eye } from "@/assets/coreui/icons/eye";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

/**
 * Diadaptasi dari coreui-react-v1.0.1/src/views/authentication/login/Login.jsx.
 * Struktur template dipertahankan, dengan form autentikasi admin CBT.
 */
export default function AdminLoginPage() {
    const form = useForm({
        email: "",
        password: "",
        remember: false,
    });
    const [showPassword, setShowPassword] = useState(false);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post("/admin/login", {
            onFinish: () => form.reset("password"),
        });
    };

    return (
        <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center py-4">
            <Head title="Masuk Admin" />
            <CContainer>
                <CRow className="justify-content-center">
                    <CCol md={8} lg={6} xl={5}>
                        <div className="d-flex flex-column gap-4">
                            <div className="text-center">
                                <CIcon icon={logo} height={48} />
                            </div>

                            <CCard className="p-4">
                                <CCardBody className="d-flex flex-column gap-4">
                                    <div className="text-center">
                                        <p className="text-primary fw-semibold small mb-1">
                                            ADMINISTRASI SEKOLAH
                                        </p>
                                        <h1 className="h5 mb-0">
                                            Masuk ke akun pengelola
                                        </h1>
                                    </div>

                                    {form.errors.email && (
                                        <FlashAlert variant="error">
                                            {form.errors.email}
                                        </FlashAlert>
                                    )}

                                    <CForm
                                        className="row gy-3"
                                        onSubmit={submit}
                                        noValidate
                                    >
                                        <CCol xs={12}>
                                            <CFormLabel htmlFor="email">
                                                Email atau username
                                            </CFormLabel>
                                            <CFormInput
                                                id="email"
                                                type="text"
                                                placeholder="nama@sekolah.sch.id"
                                                autoComplete="username"
                                                value={form.data.email}
                                                onChange={(event) =>
                                                    form.setData(
                                                        "email",
                                                        event.target.value,
                                                    )
                                                }
                                                invalid={Boolean(
                                                    form.errors.email,
                                                )}
                                                required
                                                autoFocus
                                            />
                                        </CCol>

                                        <CCol xs={12}>
                                            <div className="d-flex justify-content-between">
                                                <CFormLabel htmlFor="password">
                                                    Kata sandi
                                                </CFormLabel>
                                                <span className="small text-body-secondary">
                                                    Hubungi admin sekolah jika
                                                    lupa
                                                </span>
                                            </div>
                                            <CInputGroup>
                                                <CFormInput
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? "text"
                                                            : "password"
                                                    }
                                                    placeholder="Masukkan kata sandi"
                                                    autoComplete="current-password"
                                                    value={form.data.password}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            "password",
                                                            event.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                                <CInputGroupText>
                                                    <CTooltip
                                                        content={
                                                            showPassword
                                                                ? "Sembunyikan kata sandi"
                                                                : "Tampilkan kata sandi"
                                                        }
                                                    >
                                                        <CButton
                                                            type="button"
                                                            color="link"
                                                            className="p-0 link-secondary"
                                                            aria-label={
                                                                showPassword
                                                                    ? "Sembunyikan kata sandi"
                                                                    : "Tampilkan kata sandi"
                                                            }
                                                            onClick={() =>
                                                                setShowPassword(
                                                                    (value) =>
                                                                        !value,
                                                                )
                                                            }
                                                        >
                                                            <CIcon
                                                                icon={eye}
                                                                size="sm"
                                                            />
                                                        </CButton>
                                                    </CTooltip>
                                                </CInputGroupText>
                                            </CInputGroup>
                                        </CCol>

                                        <CCol xs={12}>
                                            <CFormCheck
                                                id="rememberMe"
                                                label="Ingat perangkat ini"
                                                checked={form.data.remember}
                                                onChange={(event) =>
                                                    form.setData(
                                                        "remember",
                                                        event.target.checked,
                                                    )
                                                }
                                            />
                                        </CCol>

                                        <CCol xs={12}>
                                            <CButton
                                                color="primary"
                                                type="submit"
                                                className="w-100 d-flex align-items-center justify-content-center gap-2"
                                                disabled={form.processing}
                                            >
                                                <CIcon icon={cilLockLocked} />
                                                {form.processing
                                                    ? "Memeriksa akun..."
                                                    : "Masuk ke dashboard"}
                                                {!form.processing && (
                                                    <CIcon
                                                        icon={cilArrowRight}
                                                    />
                                                )}
                                            </CButton>
                                        </CCol>
                                    </CForm>

                                    <div className="position-relative">
                                        <hr />
                                        <div className="position-absolute top-50 start-50 translate-middle bg-body px-2 text-body-tertiary text-uppercase small">
                                            atau
                                        </div>
                                    </div>

                                    <div className="text-center text-body-secondary small">
                                        Peserta ujian?{" "}
                                        <Link href="/">
                                            Masuk sebagai siswa
                                        </Link>
                                    </div>
                                </CCardBody>
                            </CCard>

                            <div className="text-center text-body-secondary small">
                                Akses admin digunakan untuk mengelola
                                pelaksanaan ujian sekolah.
                            </div>
                        </div>
                    </CCol>
                </CRow>
            </CContainer>
        </div>
    );
}
