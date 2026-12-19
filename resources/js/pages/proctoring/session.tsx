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
    CFormTextarea,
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
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface CandidateRow {
    candidate_id: number;
    student_id: number;
    nis: string;
    name: string;
    class_name: string;
    attendance_status: string;
    attempt_id: number | null;
    attempt_uuid: string | null;
    attempt_status: string;
    answers_count: number;
}

interface IncidentItem {
    id: number;
    uuid: string;
    category: string;
    description: string;
    status: string;
    resolution_note: string | null;
    student: { name: string; nis: string } | null;
}

interface SessionProps {
    session: {
        id: number;
        uuid: string;
        name: string;
        access_code: string;
        exam_title: string;
        subject_name: string | null;
        room_name: string | null;
    };
    candidates: CandidateRow[];
    incidents: IncidentItem[];
}

export default function ProctorSessionPage({
    session,
    candidates,
    incidents,
}: SessionProps) {
    const [extendTarget, setExtendTarget] = useState<CandidateRow | null>(null);
    const [extraMinutes, setExtraMinutes] = useState("10");
    const [extendReason, setExtendReason] = useState("");

    const incidentForm = useForm({
        student_id: "",
        category: "technical",
        description: "",
    });

    const summary = {
        total: candidates.length,
        present: candidates.filter((c) => c.attendance_status === "present")
            .length,
        working: candidates.filter((c) => c.attempt_status === "in_progress")
            .length,
        done: candidates.filter(
            (c) =>
                c.attempt_status === "submitted" ||
                c.attempt_status === "auto_submitted",
        ).length,
    };

    return (
        <DashboardLayout
            title={`Pengawasan — ${session.name}`}
            breadcrumbs={[
                { label: "Pengawasan", href: "/proctoring" },
                { label: session.name },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
                <div>
                    <span className="small text-primary fw-semibold">
                        {session.subject_name} · {session.room_name ?? "Ruang"}
                    </span>
                    <h1 className="h4 fw-bold mb-1">
                        {session.exam_title} — {session.name}
                    </h1>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <span className="small text-body-secondary">
                        Kode Akses:
                    </span>
                    <CBadge color="dark" className="fs-5 px-3 py-2">
                        {session.access_code}
                    </CBadge>
                    <CButton
                        color="secondary"
                        variant="outline"
                        size="sm"
                        onClick={() => router.reload()}
                    >
                        Muat Ulang Status
                    </CButton>
                </div>
            </div>

            <CRow className="g-3 mb-4">
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">
                            Total Peserta
                        </div>
                        <div className="fs-4 fw-bold">{summary.total}</div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Hadir</div>
                        <div className="fs-4 fw-bold text-primary">
                            {summary.present}
                        </div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">
                            Sedang Mengerjakan
                        </div>
                        <div className="fs-4 fw-bold text-info">
                            {summary.working}
                        </div>
                    </CCard>
                </CCol>
                <CCol xs={6} md={3}>
                    <CCard className="border-0 shadow-sm p-3 text-center">
                        <div className="small text-body-secondary">Selesai</div>
                        <div className="fs-4 fw-bold text-success">
                            {summary.done}
                        </div>
                    </CCard>
                </CCol>
            </CRow>

            <CRow className="g-4">
                <CCol lg={8}>
                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Daftar Peserta &amp; Kehadiran
                        </CCardHeader>
                        <CCardBody>
                            <CTable
                                hover
                                responsive
                                className="align-middle mb-0"
                            >
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell>
                                            Peserta
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Kehadiran
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Status Ujian
                                        </CTableHeaderCell>
                                        <CTableHeaderCell>
                                            Terjawab
                                        </CTableHeaderCell>
                                        <CTableHeaderCell className="text-end">
                                            Tindakan
                                        </CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {candidates.map((c) => (
                                        <CTableRow key={c.candidate_id}>
                                            <CTableDataCell>
                                                <div className="fw-medium">
                                                    {c.name}
                                                </div>
                                                <div className="small text-body-secondary">
                                                    {c.nis} · {c.class_name}
                                                </div>
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                <CFormSelect
                                                    size="sm"
                                                    style={{ width: "130px" }}
                                                    value={c.attendance_status}
                                                    onChange={(e) =>
                                                        router.patch(
                                                            `/proctoring/sessions/${session.uuid}/attendance`,
                                                            {
                                                                candidate_id:
                                                                    c.candidate_id,
                                                                attendance_status:
                                                                    e.target
                                                                        .value,
                                                            },
                                                        )
                                                    }
                                                >
                                                    <option value="pending">
                                                        Belum Diisi
                                                    </option>
                                                    <option value="present">
                                                        Hadir
                                                    </option>
                                                    <option value="absent">
                                                        Tidak Hadir
                                                    </option>
                                                    <option value="excused">
                                                        Izin
                                                    </option>
                                                </CFormSelect>
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                <StatusBadge
                                                    status={c.attempt_status}
                                                />
                                            </CTableDataCell>
                                            <CTableDataCell>
                                                {c.answers_count}
                                            </CTableDataCell>
                                            <CTableDataCell className="text-end">
                                                {c.attempt_id &&
                                                    c.attempt_status ===
                                                        "in_progress" && (
                                                        <CButton
                                                            color="warning"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                setExtendTarget(
                                                                    c,
                                                                )
                                                            }
                                                        >
                                                            + Waktu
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

                <CCol lg={4}>
                    <CCard className="border-0 shadow-sm mb-3">
                        <CCardHeader className="bg-transparent fw-semibold">
                            Catat Kejadian / Bantuan
                        </CCardHeader>
                        <CCardBody>
                            <CForm
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    incidentForm.post(
                                        `/proctoring/sessions/${session.uuid}/incidents`,
                                        {
                                            onSuccess: () =>
                                                incidentForm.reset(
                                                    "description",
                                                ),
                                        },
                                    );
                                }}
                            >
                                <div className="mb-2">
                                    <CFormLabel className="small">
                                        Siswa (opsional)
                                    </CFormLabel>
                                    <CFormSelect
                                        size="sm"
                                        value={incidentForm.data.student_id}
                                        onChange={(e) =>
                                            incidentForm.setData(
                                                "student_id",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="">
                                            -- Kejadian Umum --
                                        </option>
                                        {candidates.map((c) => (
                                            <option
                                                key={c.student_id}
                                                value={c.student_id}
                                            >
                                                {c.name} ({c.nis})
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                                <div className="mb-2">
                                    <CFormLabel className="small">
                                        Kategori
                                    </CFormLabel>
                                    <CFormSelect
                                        size="sm"
                                        value={incidentForm.data.category}
                                        onChange={(e) =>
                                            incidentForm.setData(
                                                "category",
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="technical">
                                            Kendala Teknis
                                        </option>
                                        <option value="connectivity">
                                            Gangguan Koneksi
                                        </option>
                                        <option value="help_request">
                                            Permintaan Bantuan
                                        </option>
                                        <option value="discipline">
                                            Catatan Tata Tertib
                                        </option>
                                        <option value="other">Lainnya</option>
                                    </CFormSelect>
                                </div>
                                <div className="mb-2">
                                    <CFormLabel className="small">
                                        Uraian Kejadian
                                    </CFormLabel>
                                    <CFormTextarea
                                        rows={2}
                                        value={incidentForm.data.description}
                                        onChange={(e) =>
                                            incidentForm.setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <CButton
                                    type="submit"
                                    color="primary"
                                    size="sm"
                                    className="w-100"
                                >
                                    Simpan Catatan
                                </CButton>
                            </CForm>
                        </CCardBody>
                    </CCard>

                    <CCard className="border-0 shadow-sm">
                        <CCardHeader className="bg-transparent fw-semibold small">
                            Riwayat Kejadian ({incidents.length})
                        </CCardHeader>
                        <CCardBody className="d-flex flex-column gap-2">
                            {incidents.length === 0 ? (
                                <span className="small text-body-secondary">
                                    Belum ada kejadian tercatat.
                                </span>
                            ) : (
                                incidents.map((inc) => (
                                    <div
                                        key={inc.id}
                                        className="border rounded p-2 small"
                                    >
                                        <div className="d-flex justify-content-between mb-1">
                                            <strong>
                                                {inc.student
                                                    ? inc.student.name
                                                    : "Umum"}
                                            </strong>
                                            <StatusBadge status={inc.status} />
                                        </div>
                                        <div className="text-body-secondary mb-2">
                                            {inc.description}
                                        </div>
                                        {inc.status !== "resolved" && (
                                            <CButton
                                                size="sm"
                                                color="success"
                                                variant="outline"
                                                onClick={() =>
                                                    router.patch(
                                                        `/proctoring/incidents/${inc.uuid}/resolve`,
                                                        {
                                                            resolution_note:
                                                                "Sudah ditangani oleh pengawas.",
                                                        },
                                                    )
                                                }
                                            >
                                                Tandai Selesai
                                            </CButton>
                                        )}
                                    </div>
                                ))
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>

            <CModal
                visible={extendTarget !== null}
                onClose={() => setExtendTarget(null)}
            >
                <CModalHeader>
                    <CModalTitle>Tambah Waktu Ujian</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <p className="small">
                        Siswa: <strong>{extendTarget?.name}</strong>. Tindakan
                        ini dicatat pada riwayat aktivitas.
                    </p>
                    <div className="mb-3">
                        <CFormLabel>Tambahan Menit</CFormLabel>
                        <CFormInput
                            type="number"
                            min="1"
                            max="120"
                            value={extraMinutes}
                            onChange={(e) => setExtraMinutes(e.target.value)}
                        />
                    </div>
                    <div className="mb-2">
                        <CFormLabel>Alasan Pemberian Waktu Tambahan</CFormLabel>
                        <CFormInput
                            placeholder="Contoh: Gangguan listrik ruang lab 10 menit"
                            value={extendReason}
                            onChange={(e) => setExtendReason(e.target.value)}
                            required
                        />
                    </div>
                </CModalBody>
                <CModalFooter>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => setExtendTarget(null)}
                    >
                        Batal
                    </CButton>
                    <CButton
                        color="primary"
                        disabled={!extendReason.trim()}
                        onClick={() => {
                            if (!extendTarget?.attempt_id) {
                                return;
                            }
                            router.post(
                                `/proctoring/attempts/${extendTarget.attempt_uuid}/extend-time`,
                                {
                                    extra_minutes: Number(extraMinutes),
                                    reason: extendReason,
                                },
                                {
                                    onSuccess: () => {
                                        setExtendTarget(null);
                                        setExtendReason("");
                                    },
                                },
                            );
                        }}
                    >
                        Berikan Waktu
                    </CButton>
                </CModalFooter>
            </CModal>
        </DashboardLayout>
    );
}
