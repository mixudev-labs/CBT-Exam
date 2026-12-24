import { useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CRow,
    CSpinner,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import { apiRequest } from '@/shared/api/httpClient';
import { FlashAlert } from '@/shared/ui/coreui/FlashAlert';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';
import {
    QUESTION_TYPE_LABELS,
    type BankQuestionItem,
    type QuestionBankItem,
    type SelectedQuestionSummaryItem,
} from '@/pages/exams/components/types';

interface ExamQuestionsTabProps {
    examUuid: string;
    examSubjectId: number;
    subjects: Array<{ id: number; name: string; code: string }>;
    questionBanks: QuestionBankItem[];
    selectedQuestionsSummary: SelectedQuestionSummaryItem[];
    selectedIds: number[];
    onChangeSelectedIds: React.Dispatch<React.SetStateAction<number[]>>;
    hasAttempts: boolean;
}

export function ExamQuestionsTab({
    examUuid,
    examSubjectId,
    subjects,
    questionBanks,
    selectedQuestionsSummary,
    selectedIds,
    onChangeSelectedIds,
    hasAttempts,
}: ExamQuestionsTabProps) {
    const [saving, setSaving] = useState(false);
    const [filterSubjectId, setFilterSubjectId] = useState<string>(() =>
        String(selectedQuestionsSummary[0]?.subject_id ?? examSubjectId),
    );
    const [selectedBankUuid, setSelectedBankUuid] = useState<string>(() => {
        const bankId = selectedQuestionsSummary[0]?.question_bank_id;
        return questionBanks.find((b) => b.id === bankId)?.uuid ?? '';
    });
    const [bankSearch, setBankSearch] = useState('');
    const [cache, setCache] = useState<Record<string, BankQuestionItem[]>>({});
    const [loadingUuid, setLoadingUuid] = useState<string | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saveConfirmVisible, setSaveConfirmVisible] = useState(false);

    const banksForSubject = useMemo(
        () =>
            questionBanks.filter(
                (bank) => String(bank.subject_id) === filterSubjectId,
            ),
        [questionBanks, filterSubjectId],
    );

    const activeBank = useMemo(
        () => banksForSubject.find((b) => b.uuid === selectedBankUuid) ?? null,
        [banksForSubject, selectedBankUuid],
    );

    useEffect(() => {
        if (!selectedBankUuid || !activeBank || cache[selectedBankUuid]) {
            return;
        }

        let cancelled = false;
        const controller = new AbortController();
        setLoadingUuid(selectedBankUuid);
        setLoadError(null);

        apiRequest<{ data: { questions: BankQuestionItem[] } }>(
            `/exams/${examUuid}/question-banks/${selectedBankUuid}/questions`,
            { signal: controller.signal },
        )
            .then((res) => {
                if (!cancelled) {
                    setCache((prev) => ({
                        ...prev,
                        [selectedBankUuid]: res.data.questions ?? [],
                    }));
                }
            })
            .catch((err: unknown) => {
                if (
                    cancelled ||
                    (err instanceof DOMException && err.name === 'AbortError')
                ) {
                    return;
                }
                setLoadError('Gagal memuat soal dari bank soal ini.');
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingUuid((cur) =>
                        cur === selectedBankUuid ? null : cur,
                    );
                }
            });

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [activeBank, cache, examUuid, selectedBankUuid]);

    const visibleQuestions = useMemo(() => {
        const items = selectedBankUuid ? (cache[selectedBankUuid] ?? []) : [];
        const keyword = bankSearch.trim().toLowerCase();
        return keyword
            ? items.filter((q) => q.stem.toLowerCase().includes(keyword))
            : items;
    }, [bankSearch, cache, selectedBankUuid]);

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
    const visibleSelectedCount = visibleQuestions.filter((q) =>
        selectedSet.has(q.id),
    ).length;
    const allVisibleSelected =
        visibleQuestions.length > 0 &&
        visibleSelectedCount === visibleQuestions.length;
    const someVisibleSelected =
        visibleSelectedCount > 0 &&
        visibleSelectedCount < visibleQuestions.length;

    const toggleQuestion = (id: number) => {
        if (hasAttempts) {
            return;
        }
        onChangeSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const selectAllVisible = () => {
        if (hasAttempts || visibleQuestions.length === 0) {
            return;
        }
        onChangeSelectedIds((prev) => {
            const next = new Set(prev);
            visibleQuestions.forEach((q) => next.add(q.id));
            return Array.from(next);
        });
    };

    const clearVisible = () => {
        if (hasAttempts || visibleQuestions.length === 0) {
            return;
        }
        const visibleSet = new Set(visibleQuestions.map((q) => q.id));
        onChangeSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    };

    const saveQuestions = () => {
        setSaveConfirmVisible(false);
        setSaving(true);
        router.put(
            `/exams/${examUuid}/questions`,
            { question_ids: selectedIds },
            { preserveScroll: true, onFinish: () => setSaving(false) },
        );
    };

    return (
        <>
            <CCard className="border-0 shadow-sm">
                <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div>
                        <span className="fw-semibold">
                            Pilih Soal dari Bank Soal
                        </span>
                        <div className="small text-body-secondary">
                            Total terpilih: {selectedIds.length} soal
                            {activeBank &&
                                ` · Di bank ini: ${visibleSelectedCount}/${visibleQuestions.length}`}
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                        <CButton
                            color="primary"
                            size="sm"
                            disabled={hasAttempts || saving}
                            onClick={() => setSaveConfirmVisible(true)}
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Pilihan Soal'}
                        </CButton>
                    </div>
                </CCardHeader>
                <CCardBody>
                    {hasAttempts && (
                        <FlashAlert variant="warning" className="mb-3">
                            Soal tidak dapat diubah karena sudah ada siswa yang
                            mulai mengerjakan ujian ini.
                        </FlashAlert>
                    )}

                    <CRow className="g-2 mb-3 align-items-end">
                        <CCol md={4}>
                            <CFormLabel className="small text-body-secondary mb-1">
                                Mata pelajaran
                            </CFormLabel>
                            <CFormSelect
                                value={filterSubjectId}
                                onChange={(e) => {
                                    setFilterSubjectId(e.target.value);
                                    setSelectedBankUuid('');
                                    setBankSearch('');
                                }}
                            >
                                {subjects.map((subject) => (
                                    <option key={subject.id} value={subject.id}>
                                        {subject.name}
                                    </option>
                                ))}
                            </CFormSelect>
                        </CCol>
                        <CCol md={5}>
                            <CFormLabel className="small text-body-secondary mb-1">
                                Bank soal
                            </CFormLabel>
                            <CFormSelect
                                value={selectedBankUuid}
                                onChange={(e) => {
                                    setSelectedBankUuid(e.target.value);
                                    setBankSearch('');
                                }}
                            >
                                <option value="">
                                    {banksForSubject.length === 0
                                        ? '-- Belum ada bank soal --'
                                        : '-- Pilih bank soal --'}
                                </option>
                                {banksForSubject.map((bank) => (
                                    <option key={bank.uuid} value={bank.uuid}>
                                        {bank.name}
                                        {bank.grade_level
                                            ? ` (${bank.grade_level})`
                                            : ''}{' '}
                                        — {bank.active_questions_count} soal
                                    </option>
                                ))}
                            </CFormSelect>
                        </CCol>
                        <CCol md={3}>
                            <CFormLabel className="small text-body-secondary mb-1">
                                Cari pertanyaan
                            </CFormLabel>
                            <CFormInput
                                placeholder="Kata kunci soal..."
                                value={bankSearch}
                                disabled={!activeBank}
                                onChange={(e) => setBankSearch(e.target.value)}
                            />
                        </CCol>
                    </CRow>

                    {!activeBank ? (
                        <div className="border rounded-2 p-4 text-center text-body-secondary small">
                            {banksForSubject.length === 0
                                ? 'Belum ada bank soal untuk mata pelajaran ini.'
                                : 'Pilih bank soal di atas untuk menampilkan daftar pertanyaan. Pilihan dari bank soal lain tetap tersimpan.'}
                        </div>
                    ) : loadingUuid === activeBank.uuid ? (
                        <div className="d-flex align-items-center justify-content-center gap-2 py-4 text-body-secondary small">
                            <CSpinner size="sm" />
                            <span>Memuat soal dari {activeBank.name}...</span>
                        </div>
                    ) : loadError ? (
                        <FlashAlert variant="error">{loadError}</FlashAlert>
                    ) : visibleQuestions.length === 0 ? (
                        <div className="border rounded-2 p-4 text-center text-body-secondary small">
                            Tidak ada soal aktif pada{' '}
                            <strong>{activeBank.name}</strong>.
                        </div>
                    ) : (
                        <>
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2 pb-2 border-bottom">
                                <span className="small text-body-secondary">
                                    {visibleQuestions.length} soal di{' '}
                                    <strong>{activeBank.name}</strong> · klik
                                    baris untuk ceklis/unceklis
                                </span>
                                <div className="d-flex gap-2">
                                    <CButton
                                        type="button"
                                        size="sm"
                                        color="primary"
                                        variant="outline"
                                        disabled={
                                            hasAttempts || allVisibleSelected
                                        }
                                        onClick={selectAllVisible}
                                    >
                                        All ({visibleQuestions.length})
                                    </CButton>
                                    <CButton
                                        type="button"
                                        size="sm"
                                        color="secondary"
                                        variant="outline"
                                        disabled={
                                            hasAttempts ||
                                            visibleSelectedCount === 0
                                        }
                                        onClick={clearVisible}
                                    >
                                        Clear
                                    </CButton>
                                </div>
                            </div>

                            <CTable
                                hover
                                responsive
                                className="align-middle mb-0"
                            >
                                <CTableHead>
                                    <CTableRow>
                                        <CTableHeaderCell
                                            style={{ width: '44px' }}
                                        >
                                            <CFormCheck
                                                aria-label="Pilih semua soal"
                                                checked={allVisibleSelected}
                                                indeterminate={
                                                    someVisibleSelected
                                                }
                                                disabled={hasAttempts}
                                                onChange={() =>
                                                    allVisibleSelected
                                                        ? clearVisible()
                                                        : selectAllVisible()
                                                }
                                            />
                                        </CTableHeaderCell>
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
                                    {visibleQuestions.map((q) => {
                                        const checked = selectedSet.has(q.id);
                                        return (
                                            <CTableRow
                                                key={q.id}
                                                active={checked}
                                                style={{
                                                    cursor: hasAttempts
                                                        ? 'default'
                                                        : 'pointer',
                                                }}
                                                onClick={() =>
                                                    toggleQuestion(q.id)
                                                }
                                            >
                                                <CTableDataCell
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <CFormCheck
                                                        checked={checked}
                                                        disabled={hasAttempts}
                                                        onChange={() =>
                                                            toggleQuestion(q.id)
                                                        }
                                                    />
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    {q.stem}
                                                </CTableDataCell>
                                                <CTableDataCell className="small text-nowrap">
                                                    {QUESTION_TYPE_LABELS[
                                                        q.question_type
                                                    ] ?? q.question_type}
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
                                        );
                                    })}
                                </CTableBody>
                            </CTable>
                        </>
                    )}
                </CCardBody>
            </CCard>
            <ConfirmDialog
                visible={saveConfirmVisible}
                title="Simpan pilihan soal?"
                message={`Simpan ${selectedIds.length} soal sebagai daftar soal ujian?`}
                confirmLabel="Simpan pilihan"
                confirmColor="primary"
                onCancel={() => setSaveConfirmVisible(false)}
                onConfirm={saveQuestions}
            />
        </>
    );
}
