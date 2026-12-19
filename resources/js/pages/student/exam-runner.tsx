import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import {
    CBadge,
    CButton,
    CCard,
    CCardBody,
    CCol,
    CFormTextarea,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CRow,
    CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilArrowLeft,
    cilArrowRight,
    cilCheckCircle,
    cilClock,
    cilFlagAlt,
    cilInfo,
    cilWarning,
    cilWifiSignalOff,
} from "@coreui/icons";
import { ExamFocusLayout } from "@/app/layouts/ExamFocusLayout";
import {
    generateOperationId,
    getPendingOperationsForAttempt,
    putPendingOperation,
    removePendingOperation,
    type PendingAnswerOperation,
} from "@/modules/exam-runner/indexedDbBuffer";
import { apiRequest, ApiError } from "@/shared/api/httpClient";
import { FlashAlert } from "@/shared/ui/coreui/FlashAlert";

interface StudentQuestionOption {
    key: string;
    content: string;
}

interface StudentQuestion {
    id: number;
    uuid: string;
    order_number: number;
    question_type: "single_choice" | "true_false" | "short_answer" | "essay";
    stem: string;
    media_url: string | null;
    media_alt: string | null;
    weight: number;
    options: StudentQuestionOption[];
    answer: {
        selected_option_key: string | null;
        answer_text: string | null;
        is_flagged: boolean;
        answer_version: number;
        server_received_at: string | null;
    };
}

interface ExamRunnerProps {
    attempt: {
        id: number;
        uuid: string;
        status: string;
        started_at: string;
        deadline_at: string;
        server_now: string;
        remaining_seconds: number;
    };
    exam: {
        id: number;
        title: string;
        subject_name: string | null;
        duration_minutes: number;
        navigation_mode: "free" | "sequential";
        total_questions: number;
    };
    student: {
        name: string;
        nis: string;
        class_name: string | null;
    };
    questions: StudentQuestion[];
}

type SaveStatus = "saved" | "saving" | "pending" | "offline" | "error";

function formatCountdown(totalSeconds: number): string {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export default function ExamRunner({
    attempt,
    exam,
    student,
    questions: initialQuestions,
}: ExamRunnerProps) {
    const [questions, setQuestions] =
        useState<StudentQuestion[]>(initialQuestions);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
    const [saveMessage, setSaveMessage] = useState<string>("Tersimpan");
    const [pendingCount, setPendingCount] = useState(0);
    const [isOnline, setIsOnline] = useState(
        typeof navigator !== "undefined" ? navigator.onLine : true,
    );
    const [submitModalOpen, setSubmitModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [helpModalOpen, setHelpModalOpen] = useState(false);
    const [helpText, setHelpText] = useState("");
    const [helpFeedback, setHelpFeedback] = useState<string | null>(null);

    // Offset waktu browser terhadap waktu server resmi agar ubah jam lokal tidak menipu countdown
    const serverOffsetMsRef = useRef<number>(
        new Date(attempt.server_now).getTime() - Date.now(),
    );
    const deadlineMsRef = useRef<number>(
        new Date(attempt.deadline_at).getTime(),
    );
    const [remainingSeconds, setRemainingSeconds] = useState<number>(
        attempt.remaining_seconds,
    );

    const retryTimerRef = useRef<number | null>(null);
    const textDebounceRef = useRef<number | null>(null);
    const submitOpIdRef = useRef<string>(generateOperationId());
    const versionMapRef = useRef<Record<number, number>>({});

    useEffect(() => {
        const map: Record<number, number> = {};
        for (const q of initialQuestions) {
            map[q.id] = q.answer.answer_version ?? 0;
        }
        versionMapRef.current = map;
    }, [initialQuestions]);

    const currentQuestion = questions[currentIdx];

    const isAnswered = useCallback((q: StudentQuestion): boolean => {
        if (
            q.question_type === "single_choice" ||
            q.question_type === "true_false"
        ) {
            return Boolean(q.answer.selected_option_key);
        }
        return Boolean(
            q.answer.answer_text && q.answer.answer_text.trim() !== "",
        );
    }, []);

    const answeredCount = useMemo(
        () => questions.filter((q) => isAnswered(q)).length,
        [questions, isAnswered],
    );
    const unansweredCount = questions.length - answeredCount;
    const flaggedCount = useMemo(
        () => questions.filter((q) => q.answer.is_flagged).length,
        [questions],
    );

    const flushPendingOperations = useCallback(async () => {
        const pending = await getPendingOperationsForAttempt(attempt.id);
        setPendingCount(pending.length);
        if (pending.length === 0) {
            setSaveStatus("saved");
            setSaveMessage("Tersimpan");
            return;
        }

        setSaveStatus("saving");
        setSaveMessage(`Menyinkronkan ${pending.length} perubahan...`);

        try {
            const response = await apiRequest<{
                data: {
                    results: Array<{
                        client_operation_id: string;
                        status: string;
                        http_status?: number;
                    }>;
                    server_now: string;
                };
            }>(`/api/v1/attempts/${attempt.uuid}/sync`, {
                method: "POST",
                body: { operations: pending },
            });

            serverOffsetMsRef.current =
                new Date(response.data.server_now).getTime() - Date.now();

            for (const res of response.data.results) {
                if (res.status === "SAVED" || res.status === "IGNORED_STALE") {
                    await removePendingOperation(res.client_operation_id);
                }
            }

            const remaining = await getPendingOperationsForAttempt(attempt.id);
            setPendingCount(remaining.length);
            if (remaining.length === 0) {
                setSaveStatus("saved");
                setSaveMessage("Tersimpan");
            } else {
                setSaveStatus("pending");
                setSaveMessage(
                    `${remaining.length} jawaban menunggu sinkronisasi`,
                );
            }
        } catch (err) {
            if (err instanceof ApiError && err.status === 409) {
                router.visit("/student");
                return;
            }
            setSaveStatus(navigator.onLine ? "error" : "offline");
            setSaveMessage(
                navigator.onLine
                    ? "Gagal menyimpan — akan mencoba ulang otomatis"
                    : "Koneksi terputus — jawaban tersimpan sementara di perangkat",
            );
        }
    }, [attempt.id]);

    const sendOperation = useCallback(
        async (op: PendingAnswerOperation, retryAttempt = 0) => {
            // Simpan ke buffer lokal IndexedDB sebelum dikirim ke server
            await putPendingOperation(op);
            setSaveStatus("saving");
            setSaveMessage("Menyimpan...");

            try {
                const res = await apiRequest<{
                    data: {
                        status: string;
                        canonical_version: number;
                        server_now: string;
                        deadline_at: string;
                    };
                }>(
                    `/api/v1/attempts/${attempt.uuid}/answers/${questions.find((question) => question.id === op.exam_question_id)?.uuid}`,
                    {
                        method: "PUT",
                        body: {
                            client_operation_id: op.client_operation_id,
                            answer_version: op.answer_version,
                            selected_option_key: op.selected_option_key,
                            answer_text: op.answer_text,
                            is_flagged: op.is_flagged,
                            client_changed_at: op.client_changed_at,
                        },
                    },
                );

                serverOffsetMsRef.current =
                    new Date(res.data.server_now).getTime() - Date.now();
                deadlineMsRef.current = new Date(
                    res.data.deadline_at,
                ).getTime();

                await removePendingOperation(op.client_operation_id);
                const remaining = await getPendingOperationsForAttempt(
                    attempt.id,
                );
                setPendingCount(remaining.length);

                if (remaining.length === 0) {
                    setSaveStatus("saved");
                    setSaveMessage("Tersimpan");
                } else {
                    void flushPendingOperations();
                }
            } catch (err) {
                if (err instanceof ApiError && err.status === 409) {
                    router.visit("/student");
                    return;
                }

                const pending = await getPendingOperationsForAttempt(
                    attempt.id,
                );
                setPendingCount(pending.length);

                const offline =
                    typeof navigator !== "undefined" && !navigator.onLine;
                setSaveStatus(offline ? "offline" : "error");
                setSaveMessage(
                    offline
                        ? "Koneksi terputus — jawaban tersimpan sementara di perangkat"
                        : "Gagal menyimpan — mencoba ulang otomatis...",
                );

                // Exponential backoff + jitter (maks 5 kali per perubahan)
                if (retryAttempt < 5 && !offline) {
                    const delay =
                        Math.min(16000, 1000 * 2 ** retryAttempt) +
                        Math.floor(Math.random() * 500);
                    if (retryTimerRef.current) {
                        window.clearTimeout(retryTimerRef.current);
                    }
                    retryTimerRef.current = window.setTimeout(() => {
                        void sendOperation(op, retryAttempt + 1);
                    }, delay);
                }
            }
        },
        [attempt.id, flushPendingOperations],
    );

    // Sync sisa buffer IndexedDB saat pertama kali dibuka / reconnect
    useEffect(() => {
        void flushPendingOperations();

        const handleOnline = () => {
            setIsOnline(true);
            void flushPendingOperations();
        };
        const handleOffline = () => {
            setIsOnline(false);
            setSaveStatus("offline");
            setSaveMessage(
                "Koneksi terputus — jawaban tersimpan sementara di perangkat",
            );
        };

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
            if (retryTimerRef.current) {
                window.clearTimeout(retryTimerRef.current);
            }
            if (textDebounceRef.current) {
                window.clearTimeout(textDebounceRef.current);
            }
        };
    }, [flushPendingOperations]);

    // Timer resmi server
    useEffect(() => {
        const tick = () => {
            const estimatedServerNow = Date.now() + serverOffsetMsRef.current;
            const left = Math.max(
                0,
                Math.floor((deadlineMsRef.current - estimatedServerNow) / 1000),
            );
            setRemainingSeconds(left);
            if (left === 0) {
                void apiRequest(`/api/v1/attempts/${attempt.uuid}/submit`, {
                    method: "POST",
                    body: { client_operation_id: submitOpIdRef.current },
                }).finally(() => {
                    router.visit("/student");
                });
            }
        };

        tick();
        const interval = window.setInterval(tick, 1000);
        return () => window.clearInterval(interval);
    }, [attempt.id]);

    const updateLocalAnswer = (
        questionId: number,
        patch: Partial<StudentQuestion["answer"]>,
        debounceText = false,
    ) => {
        const nextVersion = (versionMapRef.current[questionId] ?? 0) + 1;
        versionMapRef.current[questionId] = nextVersion;

        let updatedAnswer: StudentQuestion["answer"] | null = null;
        setQuestions((prev) =>
            prev.map((q) => {
                if (q.id !== questionId) {
                    return q;
                }
                updatedAnswer = {
                    ...q.answer,
                    ...patch,
                    answer_version: nextVersion,
                };
                return { ...q, answer: updatedAnswer };
            }),
        );

        setSaveStatus("pending");
        setSaveMessage("Belum disimpan");

        const buildAndSend = () => {
            const current =
                updatedAnswer ??
                questions.find((q) => q.id === questionId)?.answer;
            if (!current) {
                return;
            }
            const op: PendingAnswerOperation = {
                client_operation_id: generateOperationId(),
                attempt_id: attempt.id,
                exam_question_id: questionId,
                answer_version: nextVersion,
                selected_option_key: current.selected_option_key,
                answer_text: current.answer_text,
                is_flagged: current.is_flagged,
                client_changed_at: new Date().toISOString(),
            };
            void sendOperation(op);
        };

        if (debounceText) {
            if (textDebounceRef.current) {
                window.clearTimeout(textDebounceRef.current);
            }
            textDebounceRef.current = window.setTimeout(buildAndSend, 650);
        } else {
            buildAndSend();
        }
    };

    const handleSubmitExam = async () => {
        setSubmitting(true);
        try {
            // Pastikan tidak ada perubahan lokal tertinggal
            await flushPendingOperations();
            await apiRequest(`/api/v1/attempts/${attempt.uuid}/submit`, {
                method: "POST",
                body: { client_operation_id: submitOpIdRef.current },
            });
            router.visit("/student");
        } catch {
            setSubmitting(false);
            setSaveStatus("error");
            setSaveMessage(
                "Gagal mengirim pengumpulan ujian. Periksa koneksi lalu coba lagi.",
            );
        }
    };

    const handleSendHelp = async () => {
        if (!helpText.trim()) {
            return;
        }
        try {
            await apiRequest(`/api/v1/attempts/${attempt.uuid}/help-request`, {
                method: "POST",
                body: { description: helpText.trim() },
            });
            setHelpFeedback("Permintaan bantuan telah dikirim ke pengawas.");
            setHelpText("");
        } catch {
            setHelpFeedback(
                "Gagal mengirim permintaan bantuan. Angkat tangan untuk memanggil pengawas.",
            );
        }
    };

    const statusBadgeColor =
        saveStatus === "saved"
            ? "success"
            : saveStatus === "saving"
              ? "info"
              : saveStatus === "pending"
                ? "warning"
                : "danger";

    const timerUrgent = remainingSeconds <= 300;

    return (
        <ExamFocusLayout
            title={exam.title}
            topbar={
                <div className="container-xl py-2 d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div className="d-flex flex-column">
                        <span className="fw-bold text-truncate">
                            {exam.title}
                        </span>
                        <span className="small text-body-secondary">
                            {student.name} ({student.nis})
                        </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        {!isOnline && (
                            <CBadge
                                color="danger"
                                className="d-inline-flex align-items-center gap-1 px-2 py-2"
                            >
                                <CIcon icon={cilWifiSignalOff} /> Offline
                            </CBadge>
                        )}
                        <div
                            className={`px-3 py-1 rounded-pill border d-inline-flex align-items-center gap-2 ${
                                timerUrgent
                                    ? "bg-danger bg-opacity-10 border-danger text-danger"
                                    : "bg-body-tertiary border-secondary-subtle"
                            }`}
                            aria-live="polite"
                        >
                            <CIcon icon={cilClock} />
                            <span className="cbt-exam-timer fs-6">
                                {formatCountdown(remainingSeconds)}
                            </span>
                        </div>
                        <CButton
                            color="warning"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setHelpFeedback(null);
                                setHelpModalOpen(true);
                            }}
                        >
                            <CIcon icon={cilInfo} className="me-1" />
                            <span className="d-none d-sm-inline">Bantuan</span>
                        </CButton>
                    </div>
                </div>
            }
            footer={
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 small">
                    <div className="d-flex align-items-center gap-2">
                        {saveStatus === "saving" && <CSpinner size="sm" />}
                        <CBadge
                            color={statusBadgeColor}
                            shape="rounded-pill"
                            className="px-2 py-1"
                        >
                            {saveStatus === "saved" && (
                                <CIcon icon={cilCheckCircle} className="me-1" />
                            )}
                            {(saveStatus === "offline" ||
                                saveStatus === "error") && (
                                <CIcon icon={cilWarning} className="me-1" />
                            )}
                            {saveMessage}
                        </CBadge>
                        {pendingCount > 0 && (
                            <CButton
                                color="link"
                                size="sm"
                                className="p-0 text-decoration-none"
                                onClick={() => void flushPendingOperations()}
                            >
                                Coba kirim ulang ({pendingCount})
                            </CButton>
                        )}
                    </div>
                    <span className="text-body-secondary">
                        Terjawab: <strong>{answeredCount}</strong> /{" "}
                        {questions.length}
                    </span>
                </div>
            }
        >
            <CRow className="g-4">
                <CCol lg={4} xl={3} className="order-lg-1 order-2">
                    <CCard
                        className="border-0 shadow-sm sticky-lg-top"
                        style={{ top: "5rem" }}
                    >
                        <CCardBody>
                            <h2 className="h6 fw-semibold mb-3">
                                Navigasi Nomor Soal
                            </h2>
                            <div className="d-flex flex-wrap gap-2 mb-3">
                                {questions.map((q, idx) => {
                                    const classes = ["cbt-question-nav-btn"];
                                    if (idx === currentIdx) {
                                        classes.push("is-active");
                                    }
                                    if (q.answer.is_flagged) {
                                        classes.push("is-flagged");
                                    } else if (isAnswered(q)) {
                                        classes.push("is-answered");
                                    }

                                    return (
                                        <button
                                            key={q.id}
                                            type="button"
                                            className={classes.join(" ")}
                                            disabled={
                                                exam.navigation_mode ===
                                                    "sequential" &&
                                                idx > currentIdx
                                            }
                                            onClick={() => setCurrentIdx(idx)}
                                            aria-label={`Soal nomor ${idx + 1}`}
                                        >
                                            {idx + 1}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="small text-body-secondary d-flex flex-column gap-1 mb-3">
                                <span>
                                    <CBadge color="success" className="me-1">
                                        &nbsp;
                                    </CBadge>{" "}
                                    Terjawab ({answeredCount})
                                </span>
                                <span>
                                    <CBadge color="warning" className="me-1">
                                        &nbsp;
                                    </CBadge>{" "}
                                    Ditandai ({flaggedCount})
                                </span>
                                <span>
                                    <CBadge color="secondary" className="me-1">
                                        &nbsp;
                                    </CBadge>{" "}
                                    Belum dijawab ({unansweredCount})
                                </span>
                            </div>

                            <CButton
                                color="primary"
                                className="w-100 fw-semibold"
                                onClick={() => setSubmitModalOpen(true)}
                            >
                                Selesai &amp; Kumpulkan
                            </CButton>
                        </CCardBody>
                    </CCard>
                </CCol>

                <CCol lg={8} xl={9} className="order-lg-2 order-1">
                    {currentQuestion && (
                        <CCard className="border-0 shadow-sm rounded-4">
                            <CCardBody className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                                    <span className="fw-bold text-primary">
                                        Soal Nomor {currentIdx + 1} dari{" "}
                                        {questions.length}
                                    </span>
                                    <CBadge color="light" textColor="dark">
                                        Bobot: {currentQuestion.weight}
                                    </CBadge>
                                </div>

                                <div
                                    className="fs-5 mb-4"
                                    style={{ whiteSpace: "pre-line" }}
                                >
                                    {currentQuestion.stem}
                                </div>

                                {currentQuestion.media_url && (
                                    <div className="mb-4">
                                        <img
                                            src={currentQuestion.media_url}
                                            alt={
                                                currentQuestion.media_alt ??
                                                "Gambar soal"
                                            }
                                            className="img-fluid rounded border"
                                            style={{ maxHeight: "360px" }}
                                        />
                                    </div>
                                )}

                                {(currentQuestion.question_type ===
                                    "single_choice" ||
                                    currentQuestion.question_type ===
                                        "true_false") && (
                                    <div className="d-flex flex-column gap-2 mb-4">
                                        {currentQuestion.options.map((opt) => {
                                            const selected =
                                                currentQuestion.answer
                                                    .selected_option_key ===
                                                opt.key;
                                            return (
                                                <button
                                                    key={opt.key}
                                                    type="button"
                                                    className={`cbt-option-card${selected ? " is-selected" : ""}`}
                                                    onClick={() =>
                                                        updateLocalAnswer(
                                                            currentQuestion.id,
                                                            {
                                                                selected_option_key:
                                                                    opt.key,
                                                            },
                                                        )
                                                    }
                                                >
                                                    <span className="cbt-option-key">
                                                        {opt.key}
                                                    </span>
                                                    <span className="pt-1">
                                                        {opt.content}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {(currentQuestion.question_type ===
                                    "short_answer" ||
                                    currentQuestion.question_type ===
                                        "essay") && (
                                    <div className="mb-4">
                                        <CFormTextarea
                                            rows={
                                                currentQuestion.question_type ===
                                                "essay"
                                                    ? 6
                                                    : 2
                                            }
                                            placeholder={
                                                currentQuestion.question_type ===
                                                "essay"
                                                    ? "Tuliskan jawaban lengkap Anda di sini..."
                                                    : "Ketik jawaban singkat Anda..."
                                            }
                                            value={
                                                currentQuestion.answer
                                                    .answer_text ?? ""
                                            }
                                            onChange={(e) =>
                                                updateLocalAnswer(
                                                    currentQuestion.id,
                                                    {
                                                        answer_text:
                                                            e.target.value,
                                                    },
                                                    true,
                                                )
                                            }
                                        />
                                        <div className="form-text">
                                            Jawaban disimpan otomatis beberapa
                                            saat setelah Anda berhenti mengetik.
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex justify-content-between align-items-center pt-3 border-top flex-wrap gap-2">
                                    <CButton
                                        color="secondary"
                                        variant="outline"
                                        disabled={currentIdx === 0}
                                        onClick={() =>
                                            setCurrentIdx((i) =>
                                                Math.max(0, i - 1),
                                            )
                                        }
                                    >
                                        <CIcon
                                            icon={cilArrowLeft}
                                            className="me-1"
                                        />
                                        Sebelumnya
                                    </CButton>

                                    <CButton
                                        color="warning"
                                        variant={
                                            currentQuestion.answer.is_flagged
                                                ? undefined
                                                : "outline"
                                        }
                                        onClick={() =>
                                            updateLocalAnswer(
                                                currentQuestion.id,
                                                {
                                                    is_flagged:
                                                        !currentQuestion.answer
                                                            .is_flagged,
                                                },
                                            )
                                        }
                                    >
                                        <CIcon
                                            icon={cilFlagAlt}
                                            className="me-1"
                                        />
                                        {currentQuestion.answer.is_flagged
                                            ? "Lepas Tanda"
                                            : "Tandai Ragu"}
                                    </CButton>

                                    {currentIdx < questions.length - 1 ? (
                                        <CButton
                                            color="primary"
                                            onClick={() =>
                                                setCurrentIdx((i) =>
                                                    Math.min(
                                                        questions.length - 1,
                                                        i + 1,
                                                    ),
                                                )
                                            }
                                        >
                                            Berikutnya
                                            <CIcon
                                                icon={cilArrowRight}
                                                className="ms-1"
                                            />
                                        </CButton>
                                    ) : (
                                        <CButton
                                            color="success"
                                            onClick={() =>
                                                setSubmitModalOpen(true)
                                            }
                                        >
                                            Periksa &amp; Selesai
                                        </CButton>
                                    )}
                                </div>
                            </CCardBody>
                        </CCard>
                    )}
                </CCol>
            </CRow>

            <CModal
                visible={submitModalOpen}
                onClose={() => setSubmitModalOpen(false)}
                alignment="center"
            >
                <CModalHeader>
                    <CModalTitle>Konfirmasi Pengumpulan Jawaban</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <p className="mb-3">
                        Periksa ringkasan pengerjaan Anda sebelum mengumpulkan:
                    </p>
                    <ul className="mb-3">
                        <li>
                            Soal terjawab: <strong>{answeredCount}</strong>
                        </li>
                        <li>
                            Soal belum dijawab:{" "}
                            <strong
                                className={
                                    unansweredCount > 0 ? "text-danger" : ""
                                }
                            >
                                {unansweredCount}
                            </strong>
                        </li>
                        <li>
                            Soal ditandai ragu: <strong>{flaggedCount}</strong>
                        </li>
                    </ul>
                    {unansweredCount > 0 && (
                        <FlashAlert variant="warning">
                            Masih ada {unansweredCount} soal yang belum Anda
                            jawab. Setelah dikumpulkan, jawaban tidak dapat
                            diubah.
                        </FlashAlert>
                    )}
                </CModalBody>
                <CModalFooter>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => setSubmitModalOpen(false)}
                    >
                        Kembali Mengerjakan
                    </CButton>
                    <CButton
                        color="primary"
                        disabled={submitting}
                        onClick={() => void handleSubmitExam()}
                    >
                        {submitting
                            ? "Mengumpulkan..."
                            : "Ya, Kumpulkan Jawaban"}
                    </CButton>
                </CModalFooter>
            </CModal>

            <CModal
                visible={helpModalOpen}
                onClose={() => setHelpModalOpen(false)}
                alignment="center"
            >
                <CModalHeader>
                    <CModalTitle>Minta Bantuan Pengawas</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    {helpFeedback && (
                        <FlashAlert variant="info">{helpFeedback}</FlashAlert>
                    )}
                    <CFormTextarea
                        rows={3}
                        placeholder="Tuliskan kendala singkat (contoh: gambar soal nomor 3 belum tampil)."
                        value={helpText}
                        onChange={(e) => setHelpText(e.target.value)}
                    />
                </CModalBody>
                <CModalFooter>
                    <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => setHelpModalOpen(false)}
                    >
                        Tutup
                    </CButton>
                    <CButton
                        color="primary"
                        onClick={() => void handleSendHelp()}
                    >
                        Kirim Permintaan
                    </CButton>
                </CModalFooter>
            </CModal>
        </ExamFocusLayout>
    );
}
