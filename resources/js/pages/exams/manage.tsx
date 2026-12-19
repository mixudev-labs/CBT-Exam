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
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CFormTextarea,
    CNav,
    CNavItem,
    CNavLink,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilCheckCircle,
    cilPeople,
    cilSettings,
    cilList,
    cilCalendar,
} from "@coreui/icons";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ExamManageProps {
    exam: {
        id: number;
        uuid: string;
        title: string;
        instructions: string | null;
        duration_minutes: number;
        shuffle_questions: boolean;
        shuffle_options: boolean;
        navigation_mode: string;
        passing_score: number;
        show_result_immediately: boolean;
        track_focus_events: boolean;
        status: string;
        subject: { name: string };
        selected_questions: Array<{ question_id: number }>;
        snapshot_questions: Array<{
            id: number;
            order_number: number;
            stem: string;
        }>;
        sessions: Array<{
            id: number;
            uuid: string;
            name: string;
            access_code: string;
            starts_at: string;
            ends_at: string;
            room: { id: number; name: string } | null;
            proctor_assignments: Array<{
                proctor: { id: number; name: string };
            }>;
        }>;
        candidates: Array<{
            id: number;
            student: {
                nis: string;
                name: string;
                class_group: { name: string } | null;
            };
        }>;
    };
    availableQuestions: Array<{
        id: number;
        question_type: string;
        stem: string;
        status: string;
        default_weight: number;
        question_bank: { name: string };
    }>;
    classes: Array<{ id: number; name: string; students_count: number }>;
    rooms: Array<{ id: number; name: string }>;
    proctors: Array<{ id: number; name: string }>;
    readiness: {
        ready: boolean;
        checks: Array<{
            key: string;
            label: string;
            passed: boolean;
            message: string;
        }>;
        warnings: string[];
    };
    hasAttempts: boolean;
}

export default function ExamManagePage({
    exam,
    availableQuestions,
    classes,
    rooms,
    proctors,
    readiness,
    hasAttempts,
}: ExamManageProps) {
    const [tab, setTab] = useState<
        "questions" | "sessions" | "candidates" | "settings" | "publish"
    >("questions");
    const [selectedIds, setSelectedIds] = useState<number[]>(
        exam.selected_questions.map((sq) => sq.question_id),
    );
    const [sessionModalOpen, setSessionModalOpen] = useState(false);
    const [editingSessionId, setEditingSessionId] = useState<number | null>(
        null,
    );

    const sessionForm = useForm({
        name: `Sesi ${exam.sessions.length + 1}`,
        room_id: rooms[0]?.id ? String(rooms[0].id) : "",
        access_code: "",
        starts_at: new Date().toISOString().slice(0, 16),
        ends_at: new Date(Date.now() + 2 * 3600 * 1000)
            .toISOString()
            .slice(0, 16),
        proctor_user_id: proctors[0]?.id ? String(proctors[0].id) : "",
    });

    const candidateForm = useForm({
        class_group_id: classes[0]?.id ? String(classes[0].id) : "",
        exam_session_id: exam.sessions[0]?.id
            ? String(exam.sessions[0].id)
            : "",
    });

    const settingsForm = useForm({
        title: exam.title,
        instructions: exam.instructions ?? "",
        duration_minutes: String(exam.duration_minutes),
        shuffle_questions: exam.shuffle_questions,
        shuffle_options: exam.shuffle_options,
        navigation_mode: exam.navigation_mode,
        passing_score: String(exam.passing_score),
        show_result_immediately: exam.show_result_immediately,
        track_focus_events: exam.track_focus_events,
    });

    const toggleQuestion = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    return (
        <DashboardLayout
            title={exam.title}
            breadcrumbs={[
                { label: "Ujian & Jadwal", href: "/exams" },
                { label: exam.title },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                    <span className="small text-primary fw-semibold">
                        {exam.subject.name}
                    </span>
                    <h1 className="h4 fw-bold mb-1">{exam.title}</h1>
                </div>
                <StatusBadge status={exam.status} />
            </div>

            <div className="cbt-exam-manage-tabs">
                <aside
                    className="cbt-exam-manage-nav"
                    aria-label="Menu pengaturan ujian"
                >
                    <div className="cbt-exam-manage-nav-title">
                        Pengaturan ujian
                    </div>
                    <button
                        type="button"
                        className={tab === "questions" ? "is-active" : ""}
                        onClick={() => setTab("questions")}
                    >
                        <CIcon icon={cilList} />
                        <span>
                            <strong>Pilih soal</strong>
                            <small>{selectedIds.length} soal dipilih</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === "sessions" ? "is-active" : ""}
                        onClick={() => setTab("sessions")}
                    >
                        <CIcon icon={cilCalendar} />
                        <span>
                            <strong>Jadwal ujian</strong>
                            <small>{exam.sessions.length} sesi dibuat</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === "candidates" ? "is-active" : ""}
                        onClick={() => setTab("candidates")}
                    >
                        <CIcon icon={cilPeople} />
                        <span>
                            <strong>Peserta ujian</strong>
                            <small>{exam.candidates.length} peserta</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === "settings" ? "is-active" : ""}
                        onClick={() => setTab("settings")}
                    >
                        <CIcon icon={cilSettings} />
                        <span>
                            <strong>Aturan ujian</strong>
                            <small>Durasi dan cara mengerjakan</small>
                        </span>
                    </button>
                    <button
                        type="button"
                        className={tab === "publish" ? "is-active" : ""}
                        onClick={() => setTab("publish")}
                    >
                        <CIcon icon={cilCheckCircle} />
                        <span>
                            <strong>Periksa & terbitkan</strong>
                            <small>Pastikan semuanya siap</small>
                        </span>
                    </button>
                </aside>

                <section className="cbt-exam-manage-panel">
                    {tab === "questions" && (
                        <CCard className="border-0 shadow-sm">
                            <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center">
                                <span className="fw-semibold">
                                    Pilih Soal dari Bank Soal (
                                    {selectedIds.length} dipilih)
                                </span>
                                <CButton
                                    color="primary"
                                    size="sm"
                                    disabled={hasAttempts}
                                    onClick={() =>
                                        router.put(
                                            `/exams/${exam.uuid}/questions`,
                                            {
                                                question_ids: selectedIds,
                                            },
                                        )
                                    }
                                >
                                    Simpan Pilihan Soal
                                </CButton>
                            </CCardHeader>
                            <CCardBody>
                                {hasAttempts && (
                                    <FlashAlert variant="warning">
                                        Soal tidak dapat diubah karena sudah ada
                                        siswa yang mulai mengerjakan ujian ini.
                                    </FlashAlert>
                                )}
                                {availableQuestions.length === 0 ? (
                                    <FlashAlert variant="info">
                                        Belum ada soal untuk mata pelajaran{" "}
                                        <strong>{exam.subject.name}</strong>.
                                        Tambahkan soal terlebih dahulu di menu
                                        Bank Soal atau Unggah Soal.
                                    </FlashAlert>
                                ) : (
                                    <CTable
                                        hover
                                        responsive
                                        className="align-middle mb-0"
                                    >
                                        <CTableHead>
                                            <CTableRow>
                                                <CTableHeaderCell
                                                    style={{ width: "40px" }}
                                                ></CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Pertanyaan
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Tipe
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Bobot
                                                </CTableHeaderCell>
                                                <CTableHeaderCell>
                                                    Status
                                                </CTableHeaderCell>
                                            </CTableRow>
                                        </CTableHead>
                                        <CTableBody>
                                            {availableQuestions.map((q) => (
                                                <CTableRow key={q.id}>
                                                    <CTableDataCell>
                                                        <CFormCheck
                                                            checked={selectedIds.includes(
                                                                q.id,
                                                            )}
                                                            disabled={
                                                                hasAttempts
                                                            }
                                                            onChange={() =>
                                                                toggleQuestion(
                                                                    q.id,
                                                                )
                                                            }
                                                        />
                                                    </CTableDataCell>
                                                    <CTableDataCell>
                                                        {q.stem}
                                                    </CTableDataCell>
                                                    <CTableDataCell className="small">
                                                        {q.question_type}
                                                    </CTableDataCell>
                                                    <CTableDataCell>
                                                        {q.default_weight}
                                                    </CTableDataCell>
                                                    <CTableDataCell>
                                                        <StatusBadge
                                                            status={q.status}
                                                        />
                                                    </CTableDataCell>
                                                </CTableRow>
                                            ))}
                                        </CTableBody>
                                    </CTable>
                                )}
                            </CCardBody>
                        </CCard>
                    )}

                    {tab === "sessions" && (
                        <CRow className="g-4">
                            <CCol lg={12}>
                                <CCard className="border-0 shadow-sm">
                                    <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="fw-semibold">
                                                Daftar sesi ujian
                                            </div>
                                            <div className="small text-body-secondary">
                                                Atur waktu, ruang, dan pengawas
                                                setiap sesi.
                                            </div>
                                        </div>
                                        <CButton
                                            color="primary"
                                            size="sm"
                                            onClick={() => {
                                                setEditingSessionId(null);
                                                setSessionModalOpen(true);
                                            }}
                                        >
                                            + Tambah sesi
                                        </CButton>
                                    </CCardHeader>
                                    <CCardBody>
                                        <CTable
                                            responsive
                                            hover
                                            className="align-middle mb-0"
                                        >
                                            <CTableHead>
                                                <CTableRow>
                                                    <CTableHeaderCell>
                                                        Sesi
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell className="d-none">
                                                        Waktu
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Ruang
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Pengawas
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Kode
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell className="text-end">
                                                        Aksi
                                                    </CTableHeaderCell>
                                                </CTableRow>
                                            </CTableHead>
                                            <CTableBody>
                                                {exam.sessions.map((s) => (
                                                    <CTableRow key={s.id}>
                                                        <CTableDataCell className="fw-semibold">
                                                            {s.name}
                                                        </CTableDataCell>
                                                        <CTableDataCell className="d-none">
                                                            {s.starts_at}
                                                            <br />
                                                            s.d. {s.ends_at}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            {s.room?.name ??
                                                                "-"}
                                                        </CTableDataCell>
                                                        <CTableDataCell className="small">
                                                            {s
                                                                .proctor_assignments[0]
                                                                ?.proctor
                                                                .name ??
                                                                "Belum dipilih"}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            <CBadge color="dark">
                                                                {s.access_code}
                                                            </CBadge>
                                                        </CTableDataCell>
                                                        <CTableDataCell className="text-end">
                                                            <CButton
                                                                size="sm"
                                                                color="info"
                                                                variant="outline"
                                                                className="me-1"
                                                                onClick={() => {
                                                                    setEditingSessionId(
                                                                        s.id,
                                                                    );
                                                                    sessionForm.setData(
                                                                        "name",
                                                                        s.name,
                                                                    );
                                                                    sessionForm.setData(
                                                                        "room_id",
                                                                        s.room
                                                                            ? String(
                                                                                  s
                                                                                      .room
                                                                                      .id,
                                                                              )
                                                                            : "",
                                                                    );
                                                                    sessionForm.setData(
                                                                        "starts_at",
                                                                        s.starts_at.slice(
                                                                            0,
                                                                            16,
                                                                        ),
                                                                    );
                                                                    sessionForm.setData(
                                                                        "ends_at",
                                                                        s.ends_at.slice(
                                                                            0,
                                                                            16,
                                                                        ),
                                                                    );
                                                                    sessionForm.setData(
                                                                        "proctor_user_id",
                                                                        s
                                                                            .proctor_assignments[0]
                                                                            ?.proctor
                                                                            ? String(
                                                                                  s
                                                                                      .proctor_assignments[0]
                                                                                      .proctor
                                                                                      .id,
                                                                              )
                                                                            : "",
                                                                    );
                                                                    setSessionModalOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                            >
                                                                Lihat
                                                            </CButton>
                                                            <CButton
                                                                size="sm"
                                                                color="secondary"
                                                                variant="outline"
                                                                onClick={() => {
                                                                    setEditingSessionId(
                                                                        s.id,
                                                                    );
                                                                    sessionForm.setData(
                                                                        "name",
                                                                        s.name,
                                                                    );
                                                                    sessionForm.setData(
                                                                        "room_id",
                                                                        s.room
                                                                            ? String(
                                                                                  s
                                                                                      .room
                                                                                      .id,
                                                                              )
                                                                            : "",
                                                                    );
                                                                    sessionForm.setData(
                                                                        "starts_at",
                                                                        s.starts_at.slice(
                                                                            0,
                                                                            16,
                                                                        ),
                                                                    );
                                                                    sessionForm.setData(
                                                                        "ends_at",
                                                                        s.ends_at.slice(
                                                                            0,
                                                                            16,
                                                                        ),
                                                                    );
                                                                    sessionForm.setData(
                                                                        "proctor_user_id",
                                                                        s
                                                                            .proctor_assignments[0]
                                                                            ?.proctor
                                                                            ? String(
                                                                                  s
                                                                                      .proctor_assignments[0]
                                                                                      .proctor
                                                                                      .id,
                                                                              )
                                                                            : "",
                                                                    );
                                                                    setSessionModalOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                            >
                                                                Ubah
                                                            </CButton>
                                                        </CTableDataCell>
                                                    </CTableRow>
                                                ))}
                                            </CTableBody>
                                        </CTable>
                                    </CCardBody>
                                </CCard>
                                <CModal
                                    visible={sessionModalOpen}
                                    onClose={() => setSessionModalOpen(false)}
                                >
                                    <CForm
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const url = editingSessionId
                                                ? `/exams/${exam.uuid}/sessions/${editingSessionId}`
                                                : `/exams/${exam.uuid}/sessions`;
                                            const request = editingSessionId
                                                ? sessionForm.put
                                                : sessionForm.post;
                                            request(url, {
                                                onSuccess: () =>
                                                    setSessionModalOpen(false),
                                            });
                                        }}
                                    >
                                        <CModalHeader>
                                            <CModalTitle>
                                                {editingSessionId
                                                    ? "Ubah sesi ujian"
                                                    : "Tambah sesi ujian"}
                                            </CModalTitle>
                                        </CModalHeader>
                                        <CModalBody>
                                            <CFormLabel>Nama sesi</CFormLabel>
                                            <CFormInput
                                                className="mb-3"
                                                value={sessionForm.data.name}
                                                onChange={(e) =>
                                                    sessionForm.setData(
                                                        "name",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <CFormLabel>Ruang</CFormLabel>
                                            <CFormSelect
                                                className="mb-3"
                                                value={sessionForm.data.room_id}
                                                onChange={(e) =>
                                                    sessionForm.setData(
                                                        "room_id",
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Tanpa ruang khusus
                                                </option>
                                                {rooms.map((r) => (
                                                    <option
                                                        key={r.id}
                                                        value={r.id}
                                                    >
                                                        {r.name}
                                                    </option>
                                                ))}
                                            </CFormSelect>
                                            <CFormLabel>Pengawas</CFormLabel>
                                            <CFormSelect
                                                className="mb-3"
                                                value={
                                                    sessionForm.data
                                                        .proctor_user_id
                                                }
                                                onChange={(e) =>
                                                    sessionForm.setData(
                                                        "proctor_user_id",
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Belum dipilih
                                                </option>
                                                {proctors.map((p) => (
                                                    <option
                                                        key={p.id}
                                                        value={p.id}
                                                    >
                                                        {p.name}
                                                    </option>
                                                ))}
                                            </CFormSelect>
                                            <CFormLabel>Mulai</CFormLabel>
                                            <CFormInput
                                                className="mb-3"
                                                type="datetime-local"
                                                value={
                                                    sessionForm.data.starts_at
                                                }
                                                onChange={(e) =>
                                                    sessionForm.setData(
                                                        "starts_at",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <CFormLabel>Selesai</CFormLabel>
                                            <CFormInput
                                                type="datetime-local"
                                                value={sessionForm.data.ends_at}
                                                onChange={(e) =>
                                                    sessionForm.setData(
                                                        "ends_at",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                        </CModalBody>
                                        <CModalFooter>
                                            <CButton
                                                color="secondary"
                                                variant="outline"
                                                onClick={() =>
                                                    setSessionModalOpen(false)
                                                }
                                            >
                                                Batal
                                            </CButton>
                                            <CButton
                                                color="primary"
                                                type="submit"
                                            >
                                                Simpan sesi
                                            </CButton>
                                        </CModalFooter>
                                    </CForm>
                                </CModal>
                            </CCol>
                            <CCol lg={7} className="d-none">
                                <CCard className="border-0 shadow-sm">
                                    <CCardBody>
                                        <CForm
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                sessionForm.post(
                                                    `/exams/${exam.uuid}/sessions`,
                                                );
                                            }}
                                        >
                                            <div className="mb-2">
                                                <CFormLabel>
                                                    Nama Sesi
                                                </CFormLabel>
                                                <CFormInput
                                                    value={
                                                        sessionForm.data.name
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "name",
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                            </div>
                                            <div className="mb-2">
                                                <CFormLabel>Ruang</CFormLabel>
                                                <CFormSelect
                                                    value={
                                                        sessionForm.data.room_id
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "room_id",
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        -- Tanpa Ruang Spesifik
                                                        --
                                                    </option>
                                                    {rooms.map((r) => (
                                                        <option
                                                            key={r.id}
                                                            value={r.id}
                                                        >
                                                            {r.name}
                                                        </option>
                                                    ))}
                                                </CFormSelect>
                                            </div>
                                            <div className="mb-2">
                                                <CFormLabel>
                                                    Pengawas
                                                </CFormLabel>
                                                <CFormSelect
                                                    value={
                                                        sessionForm.data
                                                            .proctor_user_id
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "proctor_user_id",
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        -- Pilih Pengawas --
                                                    </option>
                                                    {proctors.map((p) => (
                                                        <option
                                                            key={p.id}
                                                            value={p.id}
                                                        >
                                                            {p.name}
                                                        </option>
                                                    ))}
                                                </CFormSelect>
                                            </div>
                                            <div className="mb-2">
                                                <CFormLabel>Mulai</CFormLabel>
                                                <CFormInput
                                                    type="datetime-local"
                                                    value={
                                                        sessionForm.data
                                                            .starts_at
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "starts_at",
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                            </div>
                                            <div className="mb-2">
                                                <CFormLabel>Selesai</CFormLabel>
                                                <CFormInput
                                                    type="datetime-local"
                                                    value={
                                                        sessionForm.data.ends_at
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "ends_at",
                                                            e.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                            </div>
                                            <div className="mb-3">
                                                <CFormLabel>
                                                    Kode Akses (opsional,
                                                    otomatis jika kosong)
                                                </CFormLabel>
                                                <CFormInput
                                                    placeholder="Contoh: UJIAN1"
                                                    value={
                                                        sessionForm.data
                                                            .access_code
                                                    }
                                                    onChange={(e) =>
                                                        sessionForm.setData(
                                                            "access_code",
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                />
                                            </div>
                                            <CButton
                                                type="submit"
                                                color="primary"
                                                className="w-100"
                                            >
                                                Simpan Sesi
                                            </CButton>
                                        </CForm>
                                    </CCardBody>
                                </CCard>
                            </CCol>
                            <CCol lg={7} className="d-none">
                                <CCard className="border-0 shadow-sm">
                                    <CCardHeader className="bg-transparent fw-semibold">
                                        Daftar Sesi &amp; Kode Akses
                                    </CCardHeader>
                                    <CCardBody>
                                        <CTable
                                            responsive
                                            className="align-middle mb-0"
                                        >
                                            <CTableHead>
                                                <CTableRow>
                                                    <CTableHeaderCell>
                                                        Sesi
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Ruang
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Kode Akses
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell className="text-end">
                                                        Aksi
                                                    </CTableHeaderCell>
                                                </CTableRow>
                                            </CTableHead>
                                            <CTableBody>
                                                {exam.sessions.map((s) => (
                                                    <CTableRow key={s.id}>
                                                        <CTableDataCell className="fw-medium">
                                                            {s.name}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            {s.room?.name ??
                                                                "-"}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            <CBadge
                                                                color="dark"
                                                                className="fs-6 px-2 py-1"
                                                            >
                                                                {s.access_code}
                                                            </CBadge>
                                                        </CTableDataCell>
                                                        <CTableDataCell className="text-end">
                                                            <CButton
                                                                color="secondary"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    router.post(
                                                                        `/exams/${exam.uuid}/sessions/${s.uuid}/rotate-code`,
                                                                    )
                                                                }
                                                            >
                                                                Ganti Kode
                                                            </CButton>
                                                        </CTableDataCell>
                                                    </CTableRow>
                                                ))}
                                            </CTableBody>
                                        </CTable>
                                    </CCardBody>
                                </CCard>
                            </CCol>
                        </CRow>
                    )}

                    {tab === "candidates" && (
                        <CRow className="g-4">
                            <CCol lg={4}>
                                <CCard className="border-0 shadow-sm">
                                    <CCardHeader className="bg-transparent fw-semibold">
                                        Tambahkan Peserta per Kelas
                                    </CCardHeader>
                                    <CCardBody>
                                        <CForm
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                candidateForm.post(
                                                    `/exams/${exam.uuid}/candidates/by-class`,
                                                );
                                            }}
                                        >
                                            <div className="mb-3">
                                                <CFormLabel>
                                                    Pilih Kelas
                                                </CFormLabel>
                                                <CFormSelect
                                                    value={
                                                        candidateForm.data
                                                            .class_group_id
                                                    }
                                                    onChange={(e) =>
                                                        candidateForm.setData(
                                                            "class_group_id",
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    {classes.map((c) => (
                                                        <option
                                                            key={c.id}
                                                            value={c.id}
                                                        >
                                                            {c.name} (
                                                            {c.students_count}{" "}
                                                            siswa)
                                                        </option>
                                                    ))}
                                                </CFormSelect>
                                            </div>
                                            <CButton
                                                type="submit"
                                                color="primary"
                                                className="w-100"
                                            >
                                                Masukkan Seluruh Siswa Kelas
                                            </CButton>
                                        </CForm>
                                    </CCardBody>
                                </CCard>
                            </CCol>
                            <CCol lg={8}>
                                <CCard className="border-0 shadow-sm">
                                    <CCardHeader className="bg-transparent fw-semibold">
                                        Daftar Peserta Terdaftar (
                                        {exam.candidates.length})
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
                                                        NIS
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Nama
                                                    </CTableHeaderCell>
                                                    <CTableHeaderCell>
                                                        Kelas
                                                    </CTableHeaderCell>
                                                </CTableRow>
                                            </CTableHead>
                                            <CTableBody>
                                                {exam.candidates.map((c) => (
                                                    <CTableRow key={c.id}>
                                                        <CTableDataCell>
                                                            {c.student.nis}
                                                        </CTableDataCell>
                                                        <CTableDataCell className="fw-medium">
                                                            {c.student.name}
                                                        </CTableDataCell>
                                                        <CTableDataCell>
                                                            {c.student
                                                                .class_group
                                                                ?.name ?? "-"}
                                                        </CTableDataCell>
                                                    </CTableRow>
                                                ))}
                                            </CTableBody>
                                        </CTable>
                                    </CCardBody>
                                </CCard>
                            </CCol>
                        </CRow>
                    )}

                    {tab === "settings" && (
                        <CCard className="border-0 shadow-sm">
                            <CCardBody>
                                <CForm
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        settingsForm.put(
                                            `/exams/${exam.uuid}/settings`,
                                        );
                                    }}
                                >
                                    <CRow className="g-3">
                                        <CCol md={8}>
                                            <CFormLabel>Judul Ujian</CFormLabel>
                                            <CFormInput
                                                value={settingsForm.data.title}
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "title",
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>
                                                Durasi (mnt)
                                            </CFormLabel>
                                            <CFormInput
                                                type="number"
                                                min="5"
                                                value={
                                                    settingsForm.data
                                                        .duration_minutes
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "duration_minutes",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </CCol>
                                        <CCol md={2}>
                                            <CFormLabel>KKM</CFormLabel>
                                            <CFormInput
                                                type="number"
                                                value={
                                                    settingsForm.data
                                                        .passing_score
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "passing_score",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </CCol>
                                        <CCol xs={12}>
                                            <CFormLabel>
                                                Petunjuk Pengerjaan
                                            </CFormLabel>
                                            <CFormTextarea
                                                rows={3}
                                                value={
                                                    settingsForm.data
                                                        .instructions
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "instructions",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </CCol>
                                        <CCol md={6}>
                                            <CFormCheck
                                                label="Acak urutan soal per peserta"
                                                checked={
                                                    settingsForm.data
                                                        .shuffle_questions
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "shuffle_questions",
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            <CFormCheck
                                                label="Acak urutan pilihan jawaban (A–E)"
                                                checked={
                                                    settingsForm.data
                                                        .shuffle_options
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "shuffle_options",
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                        </CCol>
                                        <CCol md={6}>
                                            <CFormLabel>
                                                Navigasi Soal
                                            </CFormLabel>
                                            <CFormSelect
                                                value={
                                                    settingsForm.data
                                                        .navigation_mode
                                                }
                                                onChange={(e) =>
                                                    settingsForm.setData(
                                                        "navigation_mode",
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                <option value="free">
                                                    Bebas berpindah antar soal
                                                </option>
                                                <option value="sequential">
                                                    Berurutan (tidak boleh
                                                    melompat)
                                                </option>
                                            </CFormSelect>
                                        </CCol>
                                    </CRow>
                                    <div className="mt-4">
                                        <CButton type="submit" color="primary">
                                            Simpan Pengaturan
                                        </CButton>
                                    </div>
                                </CForm>
                            </CCardBody>
                        </CCard>
                    )}

                    {tab === "publish" && (
                        <CCard className="border-0 shadow-sm">
                            <CCardHeader className="bg-transparent fw-semibold">
                                Pemeriksaan Kesiapan Sebelum Terbit
                            </CCardHeader>
                            <CCardBody>
                                <div className="d-flex flex-column gap-2 mb-4">
                                    {readiness.checks.map((check) => (
                                        <div
                                            key={check.key}
                                            className="d-flex justify-content-between align-items-center border rounded-3 p-3"
                                        >
                                            <div>
                                                <div className="fw-semibold">
                                                    {check.label}
                                                </div>
                                                <div className="small text-body-secondary">
                                                    {check.message}
                                                </div>
                                            </div>
                                            <CBadge
                                                color={
                                                    check.passed
                                                        ? "success"
                                                        : "danger"
                                                }
                                            >
                                                {check.passed
                                                    ? "Siap"
                                                    : "Belum Siap"}
                                            </CBadge>
                                        </div>
                                    ))}
                                </div>

                                {readiness.warnings.length > 0 && (
                                    <FlashAlert variant="warning">
                                        <strong>Catatan Tambahan:</strong>
                                        <ul className="mb-0 ps-3 mt-1">
                                            {readiness.warnings.map(
                                                (w, idx) => (
                                                    <li key={idx}>{w}</li>
                                                ),
                                            )}
                                        </ul>
                                    </FlashAlert>
                                )}

                                <CButton
                                    color="primary"
                                    size="lg"
                                    disabled={!readiness.ready || hasAttempts}
                                    onClick={() =>
                                        router.post(
                                            `/exams/${exam.uuid}/publish`,
                                        )
                                    }
                                >
                                    {hasAttempts
                                        ? "Ujian terkunci"
                                        : "Terbitkan ujian"}
                                </CButton>
                                {hasAttempts && (
                                    <span className="cbt-exam-locked-note">
                                        <CIcon icon={cilSettings} /> Ujian sudah
                                        dimulai. Pengaturan tidak dapat diubah.
                                    </span>
                                )}
                            </CCardBody>
                        </CCard>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
