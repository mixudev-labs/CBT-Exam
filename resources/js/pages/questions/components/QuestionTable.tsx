import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCardHeader,
    CForm,
    CFormInput,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
} from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilPencil, cilTrash } from '@coreui/icons';
import { EmptyState } from '@/shared/ui/coreui/EmptyState';
import { StatusBadge } from '@/shared/ui/coreui/StatusBadge';
import { TYPE_LABELS, type QuestionItem } from './types';

interface QuestionTableProps {
    rows: QuestionItem[];
    selectedBankId: number | null;
    search: string;
    onSearchChange: (value: string) => void;
    onSearch: () => void;
    onEdit: (question: QuestionItem) => void;
    onArchive: (id: number) => void;
}

export function QuestionTable({
    rows,
    selectedBankId,
    search,
    onSearchChange,
    onSearch,
    onEdit,
    onArchive,
}: QuestionTableProps) {
    return (
        <CCard className="border-0 shadow-sm">
            <CCardHeader className="bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
                <span className="fw-semibold">Daftar Soal</span>
                <CForm
                    className="d-flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        onSearch();
                    }}
                >
                    <CFormInput
                        size="sm"
                        placeholder="Cari teks soal..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                    <CButton
                        type="submit"
                        size="sm"
                        color="secondary"
                        variant="outline"
                    >
                        Cari
                    </CButton>
                </CForm>
            </CCardHeader>
            <CCardBody>
                {rows.length === 0 ? (
                    <EmptyState
                        title="Belum ada soal di bank ini"
                        description="Tambahkan soal manual atau unggah file .docx/.xlsx untuk mulai mengisi bank soal."
                    />
                ) : (
                    <CTable hover responsive className="align-middle mb-0">
                        <CTableHead>
                            <CTableRow>
                                <CTableHeaderCell>Pertanyaan</CTableHeaderCell>
                                <CTableHeaderCell>Tipe</CTableHeaderCell>
                                <CTableHeaderCell>Kunci</CTableHeaderCell>
                                <CTableHeaderCell>Bobot</CTableHeaderCell>
                                <CTableHeaderCell>Status</CTableHeaderCell>
                                <CTableHeaderCell className="text-end">
                                    Aksi
                                </CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {rows.map((question) => {
                                const correctOption = question.options.find(
                                    (o) => o.is_correct,
                                );
                                const answer =
                                    question.question_type === 'essay'
                                        ? 'Manual'
                                        : question.question_type ===
                                            'short_answer'
                                          ? (question.expected_answer_text ??
                                            '-')
                                          : (correctOption?.option_key ?? '-');
                                return (
                                    <CTableRow key={question.id}>
                                        <CTableDataCell>
                                            <div
                                                className="fw-medium"
                                                style={{ maxWidth: '340px' }}
                                            >
                                                {question.stem}
                                            </div>
                                            {question.topic && (
                                                <span className="text-body-secondary small">
                                                    Topik: {question.topic}
                                                </span>
                                            )}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <CBadge
                                                color="light"
                                                textColor="dark"
                                            >
                                                {TYPE_LABELS[
                                                    question.question_type
                                                ] ?? question.question_type}
                                            </CBadge>
                                        </CTableDataCell>
                                        <CTableDataCell className="fw-semibold">
                                            {answer}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            {question.default_weight}
                                        </CTableDataCell>
                                        <CTableDataCell>
                                            <StatusBadge
                                                status={question.status}
                                            />
                                        </CTableDataCell>
                                        <CTableDataCell className="text-end">
                                            <CButton
                                                color="primary"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onEdit(question)}
                                                aria-label="Edit soal"
                                            >
                                                <CIcon icon={cilPencil} />
                                            </CButton>
                                            <CButton
                                                color="danger"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    onArchive(question.id)
                                                }
                                                aria-label="Arsipkan soal"
                                            >
                                                <CIcon icon={cilTrash} />
                                            </CButton>
                                        </CTableDataCell>
                                    </CTableRow>
                                );
                            })}
                        </CTableBody>
                    </CTable>
                )}
            </CCardBody>
        </CCard>
    );
}
