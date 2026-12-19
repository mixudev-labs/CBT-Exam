import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import {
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
    cilChevronBottom,
    cilChevronTop,
    cilCloudUpload,
    cilList,
} from "@coreui/icons";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { apiRequest } from "@/shared/api/httpClient";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

interface StagingRow {
    id: number;
    uuid: string;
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
        uuid: string;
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

const questionTypeLabels: Record<string, string> = {
    single_choice: "Pilihan ganda",
    true_false: "Benar / salah",
    short_answer: "Isian singkat",
    essay: "Esai",
};

export default function QuestionImportPreview({
    batch: initial,
}: PreviewProps) {
    const [batch, setBatch] = useState(initial);
    const [savingRowId, setSavingRowId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [collapsedRows, setCollapsedRows] = useState<Set<number>>(new Set());

    const saveRow = async (row: StagingRow, patch: Partial<StagingRow>) => {
        setSavingRowId(row.id);
        setErrorMessage(null);

        try {
            const response = await apiRequest<{
                data: {
                    row: StagingRow;
                    batch: {
                        total_rows: number;
                        valid_rows: number;
                        warning_rows: number;
                        failed_rows: number;
                    };
                };
            }>(`/api/v1/imports/${batch.uuid}/rows/${row.uuid}`, {
                method: "PATCH",
                body: patch,
            });

            setBatch((previous) => ({
                ...previous,
                ...response.data.batch,
                rows: previous.rows.map((currentRow) =>
                    currentRow.id === row.id ? response.data.row : currentRow,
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
    const pageCount = Math.max(1, Math.ceil(batch.rows.length / pageSize));
    const visibleRows = batch.rows.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    const commit = (draftOnly: boolean) => {
        router.post(`/question-imports/${batch.uuid}/commit`, {
            draft_only: draftOnly,
        });
    };

    const toggleCollapsed = (rowId: number) => {
        setCollapsedRows((previous) => {
            const next = new Set(previous);
            if (next.has(rowId)) {
                next.delete(rowId);
            } else {
                next.add(rowId);
            }
            return next;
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
                    <span className="small text-body-secondary">
                        Menampilkan soal{" "}
                        {Math.min(
                            (currentPage - 1) * pageSize + 1,
                            batch.rows.length,
                        )}
                        –{Math.min(currentPage * pageSize, batch.rows.length)}{" "}
                        dari {batch.rows.length}
                    </span>
                    <div className="d-flex align-items-center gap-2">
                        <CFormSelect
                            size="sm"
                            className="cbt-import-page-size"
                            value={pageSize}
                            onChange={(event) => {
                                setPageSize(Number(event.target.value));
                                setCurrentPage(1);
                            }}
                            aria-label="Jumlah soal per halaman"
                        >
                            <option value={10}>10 soal</option>
                            <option value={20}>20 soal</option>
                            <option value={30}>30 soal</option>
                            <option value={50}>50 soal</option>
                        </CFormSelect>
                        <span className="small text-body-secondary">
                            per halaman
                        </span>
                    </div>
                </div>

                <div className="d-flex flex-column gap-3">
                    {visibleRows.map((row) => {
                        const isCollapsed = collapsedRows.has(row.id);

                        return (
                            <CCard
                                key={row.id}
                                className="cbt-import-question-card"
                            >
                                <CCardBody>
                                    <div
                                        className={`cbt-import-question-header ${isCollapsed ? "is-collapsed" : ""}`}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => toggleCollapsed(row.id)}
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                            ) {
                                                event.preventDefault();
                                                toggleCollapsed(row.id);
                                            }
                                        }}
                                        aria-expanded={!isCollapsed}
                                    >
                                        <div className="cbt-import-question-title">
                                            <span
                                                className="cbt-import-question-check"
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <CFormCheck
                                                    checked={row.is_selected}
                                                    disabled={
                                                        row.status ===
                                                            "failed" ||
                                                        row.status ===
                                                            "imported"
                                                    }
                                                    onChange={(event) =>
                                                        void saveRow(row, {
                                                            is_selected:
                                                                event.target
                                                                    .checked,
                                                        })
                                                    }
                                                    aria-label={`Pilih soal ${row.row_number}`}
                                                />
                                            </span>
                                            <span className="cbt-import-question-number">
                                                {row.row_number}
                                            </span>
                                            <span className="cbt-import-question-label">
                                                <strong>
                                                    Soal {row.row_number}
                                                </strong>
                                                {row.source_context && (
                                                    <small>
                                                        {row.source_context}
                                                    </small>
                                                )}
                                            </span>
                                        </div>
                                        <span className="cbt-import-collapse-button">
                                            <span>
                                                {isCollapsed ? "Buka" : "Tutup"}
                                            </span>
                                            <CIcon
                                                icon={
                                                    isCollapsed
                                                        ? cilChevronBottom
                                                        : cilChevronTop
                                                }
                                            />
                                        </span>
                                    </div>

                                    {!isCollapsed &&
                                        row.warnings_json &&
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

                                    {!isCollapsed && (
                                        <div className="cbt-import-question-layout">
                                            <aside className="cbt-import-question-meta">
                                                <div className="cbt-import-meta-item">
                                                    <span>Jenis soal</span>
                                                    <strong>
                                                        {questionTypeLabels[
                                                            row.question_type
                                                        ] ?? row.question_type}
                                                    </strong>
                                                </div>
                                                <div className="cbt-import-meta-item">
                                                    <span>Kunci jawaban</span>
                                                    <CFormInput
                                                        size="sm"
                                                        placeholder="Contoh: B"
                                                        defaultValue={
                                                            row.answer_key ?? ""
                                                        }
                                                        onBlur={(event) =>
                                                            void saveRow(row, {
                                                                answer_key:
                                                                    event.target
                                                                        .value,
                                                            })
                                                        }
                                                    />
                                                </div>
                                                <div className="cbt-import-meta-item">
                                                    <span>Bobot nilai</span>
                                                    <CFormInput
                                                        size="sm"
                                                        type="number"
                                                        step="0.5"
                                                        defaultValue={String(
                                                            row.weight,
                                                        )}
                                                        onBlur={(event) =>
                                                            void saveRow(row, {
                                                                weight:
                                                                    Number(
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    ) || 1,
                                                            })
                                                        }
                                                    />
                                                </div>
                                            </aside>

                                            <section className="cbt-import-question-content">
                                                <label className="cbt-import-field-label">
                                                    Isi soal
                                                </label>
                                                <CFormTextarea
                                                    rows={3}
                                                    defaultValue={
                                                        row.stem ?? ""
                                                    }
                                                    onBlur={(event) =>
                                                        void saveRow(row, {
                                                            stem: event.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                                {row.options_json &&
                                                    row.options_json.length >
                                                        0 && (
                                                        <div className="cbt-import-options mt-3">
                                                            <div className="cbt-import-field-label">
                                                                Pilihan jawaban
                                                            </div>
                                                            <div className="d-flex flex-column gap-1">
                                                                {row.options_json.map(
                                                                    (
                                                                        option,
                                                                    ) => (
                                                                        <div
                                                                            key={
                                                                                option.key
                                                                            }
                                                                            className="cbt-import-option"
                                                                        >
                                                                            <strong>
                                                                                {
                                                                                    option.key
                                                                                }
                                                                            </strong>
                                                                            <span>
                                                                                {
                                                                                    option.content
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                            </section>
                                        </div>
                                    )}
                                    {savingRowId === row.id && (
                                        <span className="visually-hidden">
                                            Menyimpan perubahan
                                        </span>
                                    )}
                                </CCardBody>
                            </CCard>
                        );
                    })}

                    {batch.rows.length === 0 && (
                        <div className="cbt-import-empty">
                            <CIcon icon={cilList} />
                            <strong>Belum ada soal</strong>
                            <span>
                                Dokumen belum menghasilkan soal untuk diperiksa.
                            </span>
                        </div>
                    )}
                </div>

                {pageCount > 1 && (
                    <nav
                        className="cbt-import-pagination"
                        aria-label="Navigasi halaman soal"
                    >
                        <CButton
                            size="sm"
                            color="secondary"
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((page) => page - 1)}
                        >
                            Sebelumnya
                        </CButton>
                        <span>
                            Halaman {currentPage} dari {pageCount}
                        </span>
                        <CButton
                            size="sm"
                            color="secondary"
                            variant="outline"
                            disabled={currentPage === pageCount}
                            onClick={() => setCurrentPage((page) => page + 1)}
                        >
                            Berikutnya
                        </CButton>
                    </nav>
                )}
            </div>
        </DashboardLayout>
    );
}
