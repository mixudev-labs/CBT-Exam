import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import {
    CButton,
    CCard,
    CCardBody,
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
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from "@coreui/react";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { EmptyState } from "@/shared/ui/coreui/EmptyState";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ExamsPageProps {
    exams: {
        data: Array<{
            id: number;
            uuid: string;
            title: string;
            status: string;
            duration_minutes: number;
            passing_score: number;
            subject: { name: string };
            selected_questions_count: number;
            snapshot_questions_count: number;
            sessions_count: number;
            candidates_count: number;
        }>;
    };
    subjects: Array<{ id: number; name: string; code: string }>;
}

export default function ExamsIndexPage({ exams, subjects }: ExamsPageProps) {
    const [createOpen, setCreateOpen] = useState(false);

    const form = useForm({
        title: "",
        subject_id: subjects[0]?.id ? String(subjects[0].id) : "",
        exam_type: "daily",
        duration_minutes: "60",
        passing_score: "75",
        instructions:
            "Bacalah setiap soal dengan saksama sebelum memilih jawaban.",
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post("/exams", {
            onSuccess: () => {
                setCreateOpen(false);
                form.reset("title");
            },
        });
    };

    return (
        <DashboardLayout
            title="Ujian & Jadwal"
            breadcrumbs={[{ label: "Ujian & Jadwal" }]}
        >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h1 className="h4 fw-bold mb-1">Ujian &amp; Jadwal</h1>
                    <p className="text-body-secondary small mb-0">
                        Kelola paket soal, jadwal sesi, kode akses, dan peserta
                        ujian.
                    </p>
                </div>
                <CButton color="primary" onClick={() => setCreateOpen(true)}>
                    + Buat Ujian Baru
                </CButton>
            </div>

            {exams.data.length === 0 ? (
                <EmptyState
                    title="Belum ada ujian"
                    description="Buat ujian pertama Anda dengan langkah sederhana: isi informasi, pilih soal, atur jadwal, dan terbitkan."
                    action={
                        <CButton
                            color="primary"
                            onClick={() => setCreateOpen(true)}
                        >
                            Buat Ujian Pertama
                        </CButton>
                    }
                />
            ) : (
                <CCard className="border-0 shadow-sm">
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>
                                        Judul Ujian
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Mapel</CTableHeaderCell>
                                    <CTableHeaderCell>Soal</CTableHeaderCell>
                                    <CTableHeaderCell>Sesi</CTableHeaderCell>
                                    <CTableHeaderCell>Peserta</CTableHeaderCell>
                                    <CTableHeaderCell>Durasi</CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                    <CTableHeaderCell className="text-end">
                                        Aksi
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {exams.data.map((exam) => (
                                    <CTableRow key={exam.id}>
                                        <CTableDataCell className="fw-semibold">
                                            {exam.title}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {exam.subject.name}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {exam.snapshot_questions_count > 0
                                                ? exam.snapshot_questions_count
                                                : exam.selected_questions_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {exam.sessions_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {exam.candidates_count}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {exam.duration_minutes} mnt
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <StatusBadge status={exam.status} />
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end d-flex gap-1 justify-content-end">
                                            <Link
                                                href={`/exams/${exam.uuid}/manage`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Atur
                                            </Link>
                                            <Link
                                                href={`/reports/exams/${exam.uuid}`}
                                                className="btn btn-sm btn-outline-secondary"
                                            >
                                                Laporan
                                            </Link>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </CCardBody>
                </CCard>
            )}

            <CModal visible={createOpen} onClose={() => setCreateOpen(false)}>
                <CForm onSubmit={submit}>
                    <CModalHeader>
                        <CModalTitle>Langkah 1 — Informasi Ujian</CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        <div className="mb-3">
                            <CFormLabel>Nama Ujian</CFormLabel>
                            <CFormInput
                                placeholder="Contoh: PTS Ganjil Matematika Kelas X"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData("title", e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <CFormLabel>Mata Pelajaran</CFormLabel>
                            <CFormSelect
                                value={form.data.subject_id}
                                onChange={(e) =>
                                    form.setData("subject_id", e.target.value)
                                }
                                required
                            >
                                {subjects.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </CFormSelect>
                        </div>
                        <div className="mb-3 d-flex gap-2">
                            <div className="flex-fill">
                                <CFormLabel>Durasi (menit)</CFormLabel>
                                <CFormInput
                                    type="number"
                                    min="5"
                                    value={form.data.duration_minutes}
                                    onChange={(e) =>
                                        form.setData(
                                            "duration_minutes",
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="flex-fill">
                                <CFormLabel>KKM / Batas Tuntas</CFormLabel>
                                <CFormInput
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={form.data.passing_score}
                                    onChange={(e) =>
                                        form.setData(
                                            "passing_score",
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>
                        <div className="mb-3">
                            <CFormLabel>Petunjuk untuk Siswa</CFormLabel>
                            <CFormTextarea
                                rows={3}
                                value={form.data.instructions}
                                onChange={(e) =>
                                    form.setData("instructions", e.target.value)
                                }
                            />
                        </div>
                    </CModalBody>
                    <CModalFooter>
                        <CButton
                            color="secondary"
                            variant="outline"
                            onClick={() => setCreateOpen(false)}
                        >
                            Batal
                        </CButton>
                        <CButton
                            type="submit"
                            color="primary"
                            disabled={form.processing}
                        >
                            Buat &amp; Lanjutkan
                        </CButton>
                    </CModalFooter>
                </CForm>
            </CModal>
        </DashboardLayout>
    );
}
