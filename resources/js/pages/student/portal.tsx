import { useState } from "react";
import { router } from "@inertiajs/react";
import { CButton, CCard, CCardBody, CCol, CRow } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilAccountLogout, cilClock, cilList, cilTask } from "@coreui/icons";
import { ExamFocusLayout } from "@/app/layouts/ExamFocusLayout";
import { CbtBrandMark } from "@/shared/ui/coreui/CbtBrandMark";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { ConfirmDialog } from "@/shared/ui/coreui/ConfirmDialog";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface StudentPortalProps {
    student: {
        name: string;
        nis: string;
        class_name: string | null;
    };
    session: {
        id: number;
        name: string;
        starts_at: string;
        ends_at: string;
        exam_title: string;
        subject_name: string | null;
        duration_minutes: number;
        instructions: string | null;
        question_count: number;
    } | null;
    attempt: {
        id: number;
        uuid: string;
        status: string;
        started_at: string;
        deadline_at: string;
        submitted_at: string | null;
        published_score: number | null;
    } | null;
}

export default function StudentPortal({
    student,
    session,
    attempt,
}: StudentPortalProps) {
    const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);

    const handleStartOrResume = () => {
        if (attempt && attempt.status === "in_progress") {
            router.visit(`/student/exam/${attempt.uuid}`);
            return;
        }
        router.post("/student/start");
    };

    const handleLogout = () => {
        setLogoutDialogVisible(true);
    };

    const confirmLogout = () => {
        router.post(
            "/logout",
            {},
            {
                onFinish: () => setLogoutDialogVisible(false),
            },
        );
    };

    const isFinished =
        attempt &&
        (attempt.status === "submitted" || attempt.status === "auto_submitted");

    return (
        <ExamFocusLayout
            title="Portal Ujian Siswa"
            topbar={
                <div className="container-xl py-2 d-flex align-items-center justify-content-between">
                    <div className="bg-dark rounded-3 px-2 py-1">
                        <CbtBrandMark />
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <div className="text-end d-none sm-block">
                            <div className="fw-semibold small">
                                {student.name}
                            </div>
                            <div
                                className="text-body-secondary"
                                style={{ fontSize: "0.75rem" }}
                            >
                                NIS {student.nis}
                                {student.class_name
                                    ? ` · ${student.class_name}`
                                    : ""}
                            </div>
                        </div>
                        <CButton
                            color="secondary"
                            variant="outline"
                            size="sm"
                            onClick={handleLogout}
                        >
                            <CIcon icon={cilAccountLogout} className="me-1" />
                            Keluar
                        </CButton>
                    </div>
                </div>
            }
        >
            <ConfirmDialog
                visible={logoutDialogVisible}
                title="Keluar dari ujian?"
                message="Sesi ujian akan ditutup. Pastikan Anda memang ingin keluar dari portal ujian."
                confirmLabel="Ya, keluar"
                onCancel={() => setLogoutDialogVisible(false)}
                onConfirm={confirmLogout}
            />
            <CRow className="justify-content-center">
                <CCol md={10} lg={8}>
                    {!session ? (
                        <FlashAlert variant="warning">
                            Belum ada sesi ujian aktif untuk akun Anda. Silakan
                            keluar dan masuk kembali menggunakan kode ujian dari
                            pengawas ruangan.
                        </FlashAlert>
                    ) : (
                        <CCard className="border-0 shadow-sm rounded-4">
                            <CCardBody className="p-4 p-md-5">
                                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                                    <div>
                                        <span className="text-primary small fw-semibold text-uppercase">
                                            {session.subject_name ?? "Ujian"}
                                        </span>
                                        <h1 className="h4 fw-bold mb-1">
                                            {session.exam_title}
                                        </h1>
                                        <p className="text-body-secondary small mb-0">
                                            {session.name}
                                        </p>
                                    </div>
                                    <StatusBadge
                                        status={attempt?.status ?? "ready"}
                                    />
                                </div>

                                <CRow className="g-3 my-3">
                                    <CCol sm={4}>
                                        <div className="border rounded-3 p-3 h-100 bg-body-tertiary">
                                            <div className="text-body-secondary small d-flex align-items-center gap-1 mb-1">
                                                <CIcon icon={cilClock} /> Durasi
                                            </div>
                                            <div className="fw-bold">
                                                {session.duration_minutes} menit
                                            </div>
                                        </div>
                                    </CCol>
                                    <CCol sm={4}>
                                        <div className="border rounded-3 p-3 h-100 bg-body-tertiary">
                                            <div className="text-body-secondary small d-flex align-items-center gap-1 mb-1">
                                                <CIcon icon={cilList} /> Jumlah
                                                Soal
                                            </div>
                                            <div className="fw-bold">
                                                {session.question_count} butir
                                            </div>
                                        </div>
                                    </CCol>
                                    <CCol sm={4}>
                                        <div className="border rounded-3 p-3 h-100 bg-body-tertiary">
                                            <div className="text-body-secondary small d-flex align-items-center gap-1 mb-1">
                                                <CIcon icon={cilTask} /> Peserta
                                            </div>
                                            <div className="fw-bold text-truncate">
                                                {student.name}
                                            </div>
                                        </div>
                                    </CCol>
                                </CRow>

                                {session.instructions && (
                                    <div className="mb-4">
                                        <h2 className="h6 fw-semibold mb-2">
                                            Petunjuk Pengerjaan
                                        </h2>
                                        <div className="bg-body-tertiary rounded-3 p-3 small">
                                            {session.instructions}
                                        </div>
                                    </div>
                                )}

                                {isFinished ? (
                                    <FlashAlert variant="success">
                                        <div className="fw-semibold mb-1">
                                            Jawaban ujian Anda sudah diterima
                                            server.
                                        </div>
                                        <div className="small">
                                            Status:{" "}
                                            {attempt.status === "auto_submitted"
                                                ? "Dikumpulkan otomatis saat waktu habis."
                                                : "Dikumpulkan oleh peserta."}
                                        </div>
                                        {attempt.published_score !== null ? (
                                            <div className="mt-3 p-3 bg-body border d-inline-block">
                                                <div className="small text-body-secondary">
                                                    Nilai Akhir Anda
                                                </div>
                                                <div className="fs-2 fw-bold text-primary">
                                                    {attempt.published_score}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="small mt-2 text-body-secondary">
                                                Nilai akan ditampilkan setelah
                                                guru selesai memeriksa dan
                                                menerbitkan hasil.
                                            </div>
                                        )}
                                    </FlashAlert>
                                ) : (
                                    <>
                                        <FlashAlert
                                            variant="info"
                                            className="mb-4"
                                        >
                                            Pastikan identitas Anda di atas
                                            sudah benar. Waktu pengerjaan
                                            mengikuti jam resmi server dan
                                            dimulai saat Anda menekan tombol di
                                            bawah.
                                        </FlashAlert>
                                        <CButton
                                            color="primary"
                                            size="lg"
                                            className="w-100 fw-semibold"
                                            onClick={handleStartOrResume}
                                        >
                                            {attempt?.status === "in_progress"
                                                ? "Lanjutkan Ujian"
                                                : "Mulai Ujian Sekarang"}
                                        </CButton>
                                    </>
                                )}
                            </CCardBody>
                        </CCard>
                    )}
                </CCol>
            </CRow>
        </ExamFocusLayout>
    );
}
