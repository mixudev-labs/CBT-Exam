import type { FormEvent } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    CButton,
    CCard,
    CCardBody,
    CCol,
    CContainer,
    CForm,
    CFormInput,
    CFormLabel,
    CRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilArrowRight, cilInfo } from "@coreui/icons";
import { logo } from "@/assets/coreui/brand/logo";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

/**
 * Diadaptasi dari coreui-react-v1.0.1/src/views/authentication/login/Login.jsx.
 * Struktur template dipertahankan, dengan form akses peserta ujian CBT.
 */
export default function StudentLoginPage() {
    const form = useForm({
        nis: "",
        access_code: "",
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post("/student/login");
    };

    return (
        <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center py-4">
            <Head title="Masuk Siswa" />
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
                                            PESERTA UJIAN
                                        </p>
                                        <h1 className="h5 mb-0">
                                            Masuk ruang ujian siswa
                                        </h1>
                                    </div>

                                    {form.errors.nis &&
                                        !form.errors.access_code && (
                                            <FlashAlert variant="error">
                                                {form.errors.nis}
                                            </FlashAlert>
                                        )}

                                    <CForm
                                        className="row gy-3"
                                        onSubmit={submit}
                                        noValidate
                                    >
                                        <CCol xs={12}>
                                            <CFormLabel htmlFor="nis">
                                                Nomor Induk Siswa (NIS)
                                            </CFormLabel>
                                            <CFormInput
                                                id="nis"
                                                type="text"
                                                placeholder="Contoh: 2026001"
                                                autoComplete="username"
                                                value={form.data.nis}
                                                onChange={(event) =>
                                                    form.setData(
                                                        "nis",
                                                        event.target.value,
                                                    )
                                                }
                                                invalid={Boolean(
                                                    form.errors.nis,
                                                )}
                                                required
                                                autoFocus
                                            />
                                            {form.errors.nis && (
                                                <div className="text-danger small mt-1">
                                                    {form.errors.nis}
                                                </div>
                                            )}
                                        </CCol>

                                        <CCol xs={12}>
                                            <CFormLabel htmlFor="access_code">
                                                Kode ujian
                                            </CFormLabel>
                                            <CFormInput
                                                id="access_code"
                                                type="text"
                                                placeholder="Contoh: UJIAN1"
                                                value={form.data.access_code}
                                                onChange={(event) =>
                                                    form.setData(
                                                        "access_code",
                                                        event.target.value.toUpperCase(),
                                                    )
                                                }
                                                invalid={Boolean(
                                                    form.errors.access_code,
                                                )}
                                                style={{
                                                    letterSpacing: "0.1em",
                                                }}
                                                required
                                                maxLength={20}
                                            />
                                            {form.errors.access_code && (
                                                <div className="text-danger small mt-1">
                                                    {form.errors.access_code}
                                                </div>
                                            )}
                                        </CCol>

                                        <CCol xs={12}>
                                            <CButton
                                                color="primary"
                                                type="submit"
                                                className="w-100 d-flex align-items-center justify-content-center gap-2"
                                                disabled={form.processing}
                                            >
                                                {form.processing
                                                    ? "Memeriksa data..."
                                                    : "Masuk ke ruang ujian"}
                                                {!form.processing && (
                                                    <CIcon
                                                        icon={cilArrowRight}
                                                    />
                                                )}
                                            </CButton>
                                        </CCol>
                                    </CForm>

                                    <div className="d-flex gap-2 align-items-start text-body-secondary small">
                                        <CIcon
                                            icon={cilInfo}
                                            className="flex-shrink-0 mt-1"
                                        />
                                        <span>
                                            Gunakan kode ujian dari pengawas.
                                            Jika mengalami kendala, hubungi
                                            pengawas ruangan.
                                        </span>
                                    </div>

                                    <div className="position-relative">
                                        <hr />
                                        <div className="position-absolute top-50 start-50 translate-middle bg-body px-2 text-body-tertiary text-uppercase small">
                                            atau
                                        </div>
                                    </div>

                                    <div className="text-center text-body-secondary small">
                                        Pengelola sekolah?{" "}
                                        <Link href="/admin">
                                            Masuk sebagai admin
                                        </Link>
                                    </div>
                                </CCardBody>
                            </CCard>

                            <div className="text-center text-body-secondary small">
                                Pastikan Anda berada di ruang ujian yang benar
                                sebelum masuk.
                            </div>
                        </div>
                    </CCol>
                </CRow>
            </CContainer>
        </div>
    );
}
