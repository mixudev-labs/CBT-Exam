import { useForm } from '@inertiajs/react';
import {
    CButton,
    CCard,
    CCardBody,
    CCol,
    CForm,
    CFormCheck,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CFormTextarea,
    CRow,
} from '@coreui/react';
import { useState } from 'react';
import { ConfirmDialog } from '@/shared/ui/coreui/ConfirmDialog';
import type { ExamManageProps } from '@/pages/exams/components/types';

interface ExamSettingsTabProps {
    exam: ExamManageProps['exam'];
}

export function ExamSettingsTab({ exam }: ExamSettingsTabProps) {
    const [confirmVisible, setConfirmVisible] = useState(false);
    const form = useForm({
        title: exam.title,
        instructions: exam.instructions ?? '',
        duration_minutes: String(exam.duration_minutes),
        shuffle_questions: exam.shuffle_questions,
        shuffle_options: exam.shuffle_options,
        navigation_mode: exam.navigation_mode,
        passing_score: String(exam.passing_score),
        show_result_immediately: exam.show_result_immediately,
        track_focus_events: exam.track_focus_events,
    });

    const saveSettings = () => {
        setConfirmVisible(false);
        form.put(`/exams/${exam.uuid}/settings`, { preserveScroll: true });
    };

    return (
        <>
            <CCard className="border-0 shadow-sm">
                <CCardBody>
                    <CForm
                        onSubmit={(e) => {
                            e.preventDefault();
                            setConfirmVisible(true);
                        }}
                    >
                        <CRow className="g-3">
                            <CCol md={8}>
                                <CFormLabel>Judul Ujian</CFormLabel>
                                <CFormInput
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    required
                                />
                            </CCol>
                            <CCol md={2}>
                                <CFormLabel>Durasi (mnt)</CFormLabel>
                                <CFormInput
                                    type="number"
                                    min="5"
                                    value={form.data.duration_minutes}
                                    onChange={(e) =>
                                        form.setData(
                                            'duration_minutes',
                                            e.target.value,
                                        )
                                    }
                                />
                            </CCol>
                            <CCol md={2}>
                                <CFormLabel>KKM</CFormLabel>
                                <CFormInput
                                    type="number"
                                    value={form.data.passing_score}
                                    onChange={(e) =>
                                        form.setData(
                                            'passing_score',
                                            e.target.value,
                                        )
                                    }
                                />
                            </CCol>
                            <CCol xs={12}>
                                <CFormLabel>Petunjuk Pengerjaan</CFormLabel>
                                <CFormTextarea
                                    rows={3}
                                    value={form.data.instructions}
                                    onChange={(e) =>
                                        form.setData(
                                            'instructions',
                                            e.target.value,
                                        )
                                    }
                                />
                            </CCol>
                            <CCol md={6}>
                                <CFormCheck
                                    label="Acak urutan soal per peserta"
                                    checked={form.data.shuffle_questions}
                                    onChange={(e) =>
                                        form.setData(
                                            'shuffle_questions',
                                            e.target.checked,
                                        )
                                    }
                                />
                                <CFormCheck
                                    label="Acak urutan pilihan jawaban (A–E)"
                                    checked={form.data.shuffle_options}
                                    onChange={(e) =>
                                        form.setData(
                                            'shuffle_options',
                                            e.target.checked,
                                        )
                                    }
                                />
                            </CCol>
                            <CCol md={6}>
                                <CFormLabel>Navigasi Soal</CFormLabel>
                                <CFormSelect
                                    value={form.data.navigation_mode}
                                    onChange={(e) =>
                                        form.setData(
                                            'navigation_mode',
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="free">
                                        Bebas berpindah antar soal
                                    </option>
                                    <option value="sequential">
                                        Berurutan (tidak boleh melompat)
                                    </option>
                                </CFormSelect>
                            </CCol>
                        </CRow>
                        <div className="mt-4">
                            <CButton
                                type="submit"
                                color="primary"
                                disabled={form.processing}
                            >
                                {form.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Pengaturan'}
                            </CButton>
                        </div>
                    </CForm>
                </CCardBody>
            </CCard>
            <ConfirmDialog
                visible={confirmVisible}
                title="Simpan pengaturan?"
                message="Perubahan aturan ujian akan diterapkan pada ujian ini."
                confirmLabel="Simpan"
                confirmColor="primary"
                onCancel={() => setConfirmVisible(false)}
                onConfirm={saveSettings}
            />
        </>
    );
}
