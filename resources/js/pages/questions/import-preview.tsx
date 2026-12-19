import { useMemo, useState } from "react";
import { Link, router } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCol,
    CFormCheck,
    CFormInput,
    CFormSelect,
    CFormTextarea,
    CRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilArrowLeft,
    cilCheckCircle,
    cilCloudUpload,
    cilList,
    cilWarning,
} from "@coreui/icons";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { apiRequest } from "@/shared/api/httpClient";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";
import { StatusBadge } from "@/shared/ui/coreui/StatusBadge";

interface StagingRow {
    id: number;
    row_number: number;
    source_context: string | null;
    question_type: string;
    stem: string | null;
    options_json: Array<{ key: string; content: string }> | null;
    answer_key: string | null;
    weight: number;
    status: string;
    warnings_json: string[] | null;
    is_selected: boolean;
}

interface PreviewProps {
    batch: {
        id: number;
        original_filename: string;
        total_rows: number;
        valid_rows: number;
        warning_rows: number;
        failed_rows: number;
        status: string;
        question_bank: { id: number; name: string };
        rows: StagingRow[];
    };
}

type RowFilter = "all" | "ready" | "review" | "failed";

const rowFilterLabels: Record<RowFilter, string> = {
    all: "Semua soal",
    ready: "Siap disimpan",
    review: "Perlu diperiksa",
    failed: "Gagal dibaca",
};

export default function QuestionImportPreview({
    batch: initial,
}: PreviewProps) {
    const [batch, setBatch] = useState(initial);
    const [savingRowId, setSavingRowId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [rowFilter, setRowFilter] = useState<RowFilter>("all");
    const [search, setSearch] = useState("");

    const saveRow = async (row: StagingRow, patch: Partial<StagingRow>) => {
        setSavingRowId(row.id);
        setErrorMessage(null);

        try {
            const res = await apiRequest<{
                data: {
                    row: StagingRow;
                    batch: {
                        total_rows: number;
                        valid_rows: number;
                        warning_rows: number;
                        failed_rows: number;
                    };
                };
            }>(`/api/v1/imports/${batch.id}/rows/${row.id}`, {
                method: "PATCH",
                body: patch,
            });

            setBatch((previous) => ({
                ...previous,
                ...res.data.batch,
                rows: previous.rows.map((currentRow) =>
                    currentRow.id === row.id ? res.data.row : currentRow,
                ),
            }));
        } catch {
            setErrorMessage(
                `Perubahan soal nomor ${row.row_number} belum tersimpan. Coba lagi.`,
            );
        } finally {
            setSavingRowId(null);
        }
    };

    const selectedCount = batch.rows.filter(
        (row) =>
            row.is_selected &&
            row.status !== "failed" &&
            row.status !== "imported",
    ).length;

    const filteredRows = useMemo(() => {
        const query = search.trim().toLowerCase();

        return batch.rows.filter((row) => {
            const matchesFilter =
                rowFilter === "all" ||
                (rowFilter === "ready" && row.status === "valid") ||
                (rowFilter === "review" && row.status === "needs_review") ||
                (rowFilter === "failed" && row.status === "failed");
            const searchableText =
                `${row.row_number} ${row.stem ?? ""} ${row.source_context ?? ""}`.toLowerCase();

            return matchesFilter && (!query || searchableText.includes(query));
        });
    }, [batch.rows, rowFilter, search]);

    const commit = (draftOnly: boolean) => {
        router.post(`/question-imports/${batch.id}/commit`, {
            draft_only: draftOnly,
        });
    };

    return (
        <DashboardLayout
            title="Pemeriksaan Hasil Impor Soal"
            breadcrumbs={[
                { label: "Bank Soal", href: "/questions" },
                { label: "Impor Soal", href: "/question-imports" },
                { label: "Pemeriksaan" },
            ]}
        >
            <div className="cbt-import-preview">
                <div className="cbt-import-preview-heading">
                    <div>
                        <Link
                            href="/question-imports"
                            className="btn btn-link btn-sm p-0 mb-3 text-decoration-none"
                        >
                            <CIcon icon={cilArrowLeft} className="me-1" />{" "}
                            Kembali ke impor soal
                        </Link>
                        <p className="text-primary text-uppercase small fw-semibold mb-1">
                            PEMERIKSAAN SOAL
                        </p>
                        <h1 className="h3 fw-bold mb-1">
                            Periksa soal sebelum disimpan
                        </h1>
                        <p className="text-body-secondary mb-0">
                            {batch.original_filename} · Bank soal:{" "}
                            <strong>{batch.question_bank.name}</strong>
                        </p>
                    </div>
                    <div className="cbt-import-preview-actions">
                        <CButton
                            color="secondary"
                            variant="outline"
                            size="sm"
                            disabled={selectedCount === 0}
                            onClick={() => commit(true)}
                        >
                            Simpan sebagai draf ({selectedCount})
                        </CButton>
                        <CButton
                            color="primary"
                            size="sm"
                            disabled={selectedCount === 0}
                            onClick={() => commit(false)}
                        >
                            Simpan soal ({selectedCount})
                        </CButton>
                    </div>
                </div>

                <CRow className="g-2 mb-4">
                    <CCol xs={6} md={3}>
                        <div className="cbt-import-stat">
                            <span>Total soal</span>
                            <strong>{batch.total_rows}</strong>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-import-stat is-success">
                            <span>Siap disimpan</span>
                            <strong>{batch.valid_rows}</strong>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-import-stat is-warning">
                            <span>Perlu diperiksa</span>
                            <strong>{batch.warning_rows}</strong>
                        </div>
                    </CCol>
                    <CCol xs={6} md={3}>
                        <div className="cbt-import-stat is-danger">
                            <span>Gagal dibaca</span>
                            <strong>{batch.failed_rows}</strong>
                        </div>
                    </CCol>
                </CRow>

                {errorMessage && (
                    <FlashAlert variant="error" className="mb-3">
                        {errorMessage}
                    </FlashAlert>
                )}

                <div className="cbt-import-preview-toolbar">
                    <div
                        className="cbt-import-filter-group"
                        role="tablist"
                        aria-label="Saring soal"
                    >
                        {(Object.keys(rowFilterLabels) as RowFilter[]).map(
                            (filter) => (
                                <button
                                    key={filter}
                                    type="button"
                                    className={
                                        rowFilter === filter ? "is-active" : ""
                                    }
                                    onClick={() => setRowFilter(filter)}
                                >
                                    {rowFilterLabels[filter]}
                                </button>
                            ),
                        )}
                    </div>
                    <CFormInput
                        size="sm"
                        className="cbt-import-search"
                        placeholder="Cari nomor atau isi soal..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="small text-body-secondary">
                        Menampilkan {filteredRows.length} dari{" "}
                        {batch.rows.length} soal
                    </div>
                    <div className="small text-body-secondary d-flex align-items-center gap-1">
                        <CIcon icon={cilCloudUpload} /> Perubahan tersimpan
                        otomatis
                    </div>
                </div>

                <div className="d-flex flex-column gap-3">
                    {filteredRows.map((row) => (
                        <CCard
                            key={row.id}
                            className="cbt-import-question-card"
                        >
                            <CCardBody>
                                <div className="cbt-import-question-header">
                                    <CFormCheck
                                        checked={row.is_selected}
                                        disabled={
                                            row.status === "failed" ||
                                            row.status === "imported"
                                        }
                                        onChange={(event) =>
                                            void saveRow(row, {
                                                is_selected:
                                                    event.target.checked,
                                            })
                                        }
                                        label={
                                            <span className="fw-semibold">
                                                Soal {row.row_number}
                                                {row.source_context && (
                                                    <small className="text-body-secondary ms-2 fw-normal">
                                                        {row.source_context}
                                                    </small>
                                                )}
                                            </span>
                                        }
                                    />
                                    <div className="d-flex align-items-center gap-2">
                                        {savingRowId === row.id && (
                                            <span className="small text-body-secondary">
                                                Menyimpan...
                                            </span>
                                        )}
                                        <StatusBadge status={row.status} />
                                    </div>
                                </div>

                                {row.warnings_json &&
                                    row.warnings_json.length > 0 && (
                                        <FlashAlert
                                            variant="warning"
                                            className="mb-3"
                                        >
                                            <ul className="mb-0 ps-3">
                                                {row.warnings_json.map(
                                                    (warning, index) => (
                                                        <li key={index}>
                                                            {warning}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </FlashAlert>
                                    )}

                                <CRow className="g-2 mb-3">
                                    <CCol md={4}>
                                        <label className="cbt-import-field-label">
                                            Jenis soal
                                        </label>
                                        <CFormSelect
                                            size="sm"
                                            value={row.question_type}
                                            onChange={(event) =>
                                                void saveRow(row, {
                                                    question_type:
                                                        event.target.value,
                                                })
                                            }
                                        >
                                            <option value="single_choice">
                                                Pilihan ganda
                                            </option>
                                            <option value="true_false">
                                                Benar / salah
                                            </option>
                                            <option value="short_answer">
                                                Isian singkat
                                            </option>
                                            <option value="essay">Esai</option>
                                        </CFormSelect>
                                    </CCol>
                                    <CCol md={4}>
                                        <label className="cbt-import-field-label">
                                            Kunci jawaban
                                        </label>
                                        <CFormInput
                                            size="sm"
                                            placeholder="Contoh: B"
                                            defaultValue={row.answer_key ?? ""}
                                            onBlur={(event) =>
                                                void saveRow(row, {
                                                    answer_key:
                                                        event.target.value,
                                                })
                                            }
                                        />
                                    </CCol>
                                    <CCol md={4}>
                                        <label className="cbt-import-field-label">
                                            Bobot nilai
                                        </label>
                                        <CFormInput
                                            size="sm"
                                            type="number"
                                            step="0.5"
                                            defaultValue={String(row.weight)}
                                            onBlur={(event) =>
                                                void saveRow(row, {
                                                    weight:
                                                        Number(
                                                            event.target.value,
                                                        ) || 1,
                                                })
                                            }
                                        />
                                    </CCol>
                                </CRow>

                                <label className="cbt-import-field-label">
                                    Isi soal
                                </label>
                                <CFormTextarea
                                    rows={3}
                                    defaultValue={row.stem ?? ""}
                                    onBlur={(event) =>
                                        void saveRow(row, {
                                            stem: event.target.value,
                                        })
                                    }
                                />

                                {row.options_json &&
                                    row.options_json.length > 0 && (
                                        <div className="cbt-import-options mt-3">
                                            <div className="cbt-import-field-label">
                                                Pilihan jawaban
                                            </div>
                                            <div className="d-flex flex-column gap-1">
                                                {row.options_json.map(
                                                    (option) => (
                                                        <div
                                                            key={option.key}
                                                            className="cbt-import-option"
                                                        >
                                                            <strong>
                                                                {option.key}
                                                            </strong>
                                                            <span>
                                                                {option.content}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    )}
                            </CCardBody>
                        </CCard>
                    ))}

                    {filteredRows.length === 0 && (
                        <div className="cbt-import-empty">
                            <CIcon icon={cilList} />
                            <strong>Tidak ada soal yang cocok</strong>
                            <span>
                                Ubah kata pencarian atau pilih saringan soal
                                yang lain.
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
