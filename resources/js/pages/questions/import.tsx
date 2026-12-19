import { useRef, useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import {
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
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilCloudDownload,
    cilCloudUpload,
    cilFile,
    cilSpreadsheet,
    cilText,
} from "@coreui/icons";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface ImportIndexProps {
    banks: Array<{
        id: number;
        uuid: string;
        name: string;
        subject: { name: string };
    }>;
    batches: Array<{
        id: number;
        uuid: string;
        original_filename: string;
        file_type: string;
        status: string;
        total_rows: number;
        valid_rows: number;
        warning_rows: number;
        failed_rows: number;
        question_bank: { name: string };
    }>;
}

export default function QuestionImportPage({
    banks,
    batches,
}: ImportIndexProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const form = useForm<{
        question_bank_id: string;
        custom_bank_name: string;
        file: File | null;
    }>({
        question_bank_id: "",
        custom_bank_name: "",
        file: null,
    });

    const selectFile = (file: File | null) => {
        if (!file) {
            return;
        }
        form.setData("file", file);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post("/question-imports/upload", { forceFormData: true });
    };

    return (
        <DashboardLayout
            title="Impor Soal"
            breadcrumbs={[
                { label: "Bank Soal", href: "/questions" },
                { label: "Impor Soal" },
            ]}
        >
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <p className="text-primary text-uppercase small fw-semibold mb-1">
                        BANK SOAL
                    </p>
                    <h1 className="h3 fw-bold mb-1">
                        Unggah soal dengan cepat
                    </h1>
                    <p className="text-body-secondary mb-0">
                        Masukkan dokumen Word atau Excel. Semua soal akan
                        diperiksa terlebih dahulu sebelum disimpan.
                    </p>
                </div>
                <div className="d-flex gap-2">
                    <a
                        href="/question-imports/templates/xlsx"
                        className="btn btn-outline-success"
                    >
                        <CIcon icon={cilCloudDownload} className="me-1" />{" "}
                        Template Excel
                    </a>
                    <a
                        href="/question-imports/templates/docx"
                        className="btn btn-outline-primary"
                    >
                        <CIcon icon={cilCloudDownload} className="me-1" />{" "}
                        Contoh Word
                    </a>
                </div>
            </div>

            <CRow className="g-4 mb-4">
                <CCol lg={7}>
                    <CCard className="border-0 shadow-sm h-100">
                        <CCardHeader className="bg-transparent border-bottom py-3">
                            <div className="fw-semibold">
                                1. Pilih dokumen soal
                            </div>
                            <div className="small text-body-secondary">
                                Format .docx atau .xlsx, maksimal 10 MB
                            </div>
                        </CCardHeader>
                        <CCardBody>
                            <CForm onSubmit={handleSubmit}>
                                {banks.length === 0 && (
                                    <FlashAlert variant="info" className="mb-3">
                                        Belum ada bank soal. Pilih “Buat bank
                                        soal baru” di samping untuk membuatnya
                                        otomatis.
                                    </FlashAlert>
                                )}
                                <button
                                    type="button"
                                    className={`cbt-upload-dropzone ${isDragging ? "is-dragging" : ""}`}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    onDragOver={(event) => {
                                        event.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(event) => {
                                        event.preventDefault();
                                        setIsDragging(false);
                                        selectFile(
                                            event.dataTransfer.files[0] ?? null,
                                        );
                                    }}
                                >
                                    <span className="cbt-upload-dropzone-icon">
                                        <CIcon icon={cilCloudUpload} />
                                    </span>
                                    <strong className="fs-5">
                                        {form.data.file
                                            ? form.data.file.name
                                            : "Tarik dan lepas file di sini"}
                                    </strong>
                                    <span className="text-body-secondary small">
                                        atau klik untuk memilih dokumen dari
                                        perangkat
                                    </span>
                                    <span className="d-flex gap-2 mt-2">
                                        <span className="badge text-bg-light border">
                                            .DOCX
                                        </span>
                                        <span className="badge text-bg-light border">
                                            .XLSX
                                        </span>
                                    </span>
                                </button>
                                <CFormInput
                                    ref={fileInputRef}
                                    className="d-none"
                                    type="file"
                                    accept=".docx,.xlsx"
                                    onChange={(event) =>
                                        selectFile(
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                {form.errors.file && (
                                    <FlashAlert
                                        variant="error"
                                        className="mt-3"
                                    >
                                        {form.errors.file}
                                    </FlashAlert>
                                )}
                                <div className="d-flex align-items-center gap-2 small text-body-secondary mt-3">
                                    <CIcon icon={cilFile} /> File privat dan
                                    hanya dapat diakses sekolah Anda.
                                </div>
                            </CForm>
                        </CCardBody>
                    </CCard>
                </CCol>

                <CCol lg={5}>
                    <CCard className="border-0 shadow-sm h-100">
                        <CCardHeader className="bg-transparent border-bottom py-3">
                            <div className="fw-semibold">
                                2. Tentukan bank soal
                            </div>
                            <div className="small text-body-secondary">
                                Pilih tujuan penyimpanan dokumen
                            </div>
                        </CCardHeader>
                        <CCardBody>
                            <CForm onSubmit={handleSubmit}>
                                <CFormLabel htmlFor="question_bank_id">
                                    Bank soal tujuan
                                </CFormLabel>
                                <CFormSelect
                                    id="question_bank_id"
                                    value={form.data.question_bank_id}
                                    onChange={(event) => {
                                        form.setData(
                                            "question_bank_id",
                                            event.target.value,
                                        );
                                        if (event.target.value !== "custom") {
                                            form.setData(
                                                "custom_bank_name",
                                                "",
                                            );
                                        }
                                    }}
                                    required
                                >
                                    <option value="custom">
                                        Buat bank soal baru
                                    </option>
                                    <option value="">
                                        Pilih bank soal yang sudah ada...
                                    </option>
                                    {banks.map((bank) => (
                                        <option key={bank.id} value={bank.id}>
                                            {bank.name} — {bank.subject.name}
                                        </option>
                                    ))}
                                </CFormSelect>
                                {form.data.question_bank_id === "custom" && (
                                    <div className="mt-3">
                                        <CFormLabel htmlFor="custom_bank_name">
                                            Nama bank soal baru
                                        </CFormLabel>
                                        <CFormInput
                                            id="custom_bank_name"
                                            placeholder="Contoh: Penilaian Harian Matematika Kelas X"
                                            value={form.data.custom_bank_name}
                                            onChange={(event) =>
                                                form.setData(
                                                    "custom_bank_name",
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <div className="form-text">
                                            Bank soal baru akan dibuat otomatis
                                            dan menjadi tempat penyimpanan soal
                                            dari file ini.
                                        </div>
                                    </div>
                                )}
                                <div className="form-text mb-4">
                                    Pilih bank yang sudah ada, atau buat bank
                                    baru untuk file ini.
                                </div>
                                <CButton
                                    type="submit"
                                    color="primary"
                                    className="w-100 py-2 fw-semibold"
                                    disabled={
                                        form.processing || !form.data.file
                                    }
                                >
                                    <CIcon
                                        icon={cilCloudUpload}
                                        className="me-1"
                                    />
                                    {form.processing
                                        ? "Membaca dokumen..."
                                        : "Unggah & periksa soal"}
                                </CButton>
                            </CForm>
                            <div className="border-top mt-4 pt-3 small text-body-secondary">
                                <div className="fw-semibold text-body mb-2">
                                    Format yang didukung
                                </div>
                                <div className="d-flex gap-3">
                                    <span>
                                        <CIcon
                                            icon={cilSpreadsheet}
                                            className="me-1 text-success"
                                        />{" "}
                                        Excel
                                    </span>
                                    <span>
                                        <CIcon
                                            icon={cilText}
                                            className="me-1 text-primary"
                                        />{" "}
                                        Word
                                    </span>
                                </div>
                            </div>
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>

            {batches.length > 0 && (
                <CCard className="border-0 shadow-sm">
                    <CCardHeader className="bg-transparent border-bottom py-3 fw-semibold">
                        Riwayat unggahan terakhir
                    </CCardHeader>
                    <CCardBody>
                        <CTable hover responsive className="align-middle mb-0">
                            <CTableHead>
                                <CTableRow>
                                    <CTableHeaderCell>
                                        Nama File
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Bank Soal
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>
                                        Ringkasan
                                    </CTableHeaderCell>
                                    <CTableHeaderCell>Status</CTableHeaderCell>
                                    <CTableHeaderCell className="text-end">
                                        Aksi
                                    </CTableHeaderCell>
                                </CTableRow>
                            </CTableHead>
                            <CTableBody>
                                {batches.map((batch) => (
                                    <CTableRow key={batch.id}>
                                        <CTableDataCell className="fw-medium">
                                            {batch.original_filename}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {batch.question_bank.name}
                                        </CTableDataCell>
                                        <CTableDataCell className="small">
                                            {batch.valid_rows} siap ·{" "}
                                            {batch.warning_rows} perlu periksa ·{" "}
                                            {batch.failed_rows} gagal
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <StatusBadge
                                                status={
                                                    batch.status ===
                                                    "pending_review"
                                                        ? "needs_review"
                                                        : batch.status ===
                                                            "committed"
                                                          ? "confirmed"
                                                          : batch.status
                                                }
                                                label={
                                                    batch.status ===
                                                    "pending_review"
                                                        ? "Menunggu Pemeriksaan"
                                                        : batch.status ===
                                                            "committed"
                                                          ? "Sudah Disimpan"
                                                          : batch.status
                                                }
                                            />
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end">
                                            <Link
                                                href={`/question-imports/${batch.uuid}/preview`}
                                                className="btn btn-sm btn-outline-primary"
                                            >
                                                Periksa
                                            </Link>
                                        </CTableDataCell>
                                    </CTableRow>
                                ))}
                            </CTableBody>
                        </CTable>
                    </CCardBody>
                </CCard>
            )}
        </DashboardLayout>
    );
}
