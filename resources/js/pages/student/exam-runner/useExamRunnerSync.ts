import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    generateOperationId,
    getPendingOperationsForAttempt,
    putPendingOperation,
    removePendingOperation,
    type PendingAnswerOperation,
} from '@/modules/exam-runner/indexedDbBuffer';
import { ApiError, apiRequest } from '@/shared/api/httpClient';
import type { AttemptProps, SaveStatus, StudentQuestion } from './types';

interface UseExamRunnerSyncArgs {
    attempt: AttemptProps;
    initialQuestions: StudentQuestion[];
}

export function useExamRunnerSync({
    attempt,
    initialQuestions,
}: UseExamRunnerSyncArgs) {
    const [questions, setQuestions] = useState(initialQuestions);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
    const [saveMessage, setSaveMessage] = useState('Tersimpan');
    const [pendingCount, setPendingCount] = useState(0);
    const [isOnline, setIsOnline] = useState(
        typeof navigator !== 'undefined' ? navigator.onLine : true,
    );
    const [remainingSeconds, setRemainingSeconds] = useState(
        attempt.remaining_seconds,
    );
    const [submitting, setSubmitting] = useState(false);
    const [helpText, setHelpText] = useState('');
    const [helpFeedback, setHelpFeedback] = useState<string | null>(null);

    const serverOffsetMsRef = useRef(
        new Date(attempt.server_now).getTime() - Date.now(),
    );
    const deadlineMsRef = useRef(new Date(attempt.deadline_at).getTime());
    const retryTimerRef = useRef<number | null>(null);
    const textDebounceRef = useRef<number | null>(null);
    const submitOpIdRef = useRef(generateOperationId());
    const versionMapRef = useRef<Record<number, number>>({});

    useEffect(() => {
        versionMapRef.current = Object.fromEntries(
            initialQuestions.map((q) => [q.id, q.answer.answer_version ?? 0]),
        );
    }, [initialQuestions]);

    const flushPendingOperations = useCallback(async () => {
        const pending = await getPendingOperationsForAttempt(attempt.id);
        setPendingCount(pending.length);
        if (pending.length === 0) {
            setSaveStatus('saved');
            setSaveMessage('Tersimpan');
            return;
        }

        setSaveStatus('saving');
        setSaveMessage(`Menyinkronkan ${pending.length} perubahan...`);

        try {
            const response = await apiRequest<{
                data: {
                    results: Array<{
                        client_operation_id: string;
                        status: string;
                    }>;
                    server_now: string;
                };
            }>(`/api/v1/attempts/${attempt.uuid}/sync`, {
                method: 'POST',
                body: { operations: pending },
            });

            serverOffsetMsRef.current =
                new Date(response.data.server_now).getTime() - Date.now();

            await Promise.all(
                response.data.results
                    .filter(
                        (result) =>
                            result.status === 'SAVED' ||
                            result.status === 'IGNORED_STALE',
                    )
                    .map((result) =>
                        removePendingOperation(result.client_operation_id),
                    ),
            );

            const remaining = await getPendingOperationsForAttempt(attempt.id);
            setPendingCount(remaining.length);
            setSaveStatus(remaining.length === 0 ? 'saved' : 'pending');
            setSaveMessage(
                remaining.length === 0
                    ? 'Tersimpan'
                    : `${remaining.length} jawaban menunggu sinkronisasi`,
            );
        } catch (error) {
            if (error instanceof ApiError && error.status === 409) {
                router.visit('/student');
                return;
            }
            setSaveStatus(navigator.onLine ? 'error' : 'offline');
            setSaveMessage(
                navigator.onLine
                    ? 'Gagal menyimpan — akan mencoba ulang otomatis'
                    : 'Koneksi terputus — jawaban tersimpan sementara di perangkat',
            );
        }
    }, [attempt.id, attempt.uuid]);

    const sendOperation = useCallback(
        async (operation: PendingAnswerOperation, retryAttempt = 0) => {
            await putPendingOperation(operation);
            setSaveStatus('saving');
            setSaveMessage('Menyimpan...');

            try {
                const question = questions.find(
                    (item) => item.id === operation.exam_question_id,
                );
                const response = await apiRequest<{
                    data: { server_now: string; deadline_at: string };
                }>(
                    `/api/v1/attempts/${attempt.uuid}/answers/${question?.uuid}`,
                    {
                        method: 'PUT',
                        body: operation,
                    },
                );

                serverOffsetMsRef.current =
                    new Date(response.data.server_now).getTime() - Date.now();
                deadlineMsRef.current = new Date(
                    response.data.deadline_at,
                ).getTime();
                await removePendingOperation(operation.client_operation_id);

                const remaining = await getPendingOperationsForAttempt(
                    attempt.id,
                );
                setPendingCount(remaining.length);
                if (remaining.length === 0) {
                    setSaveStatus('saved');
                    setSaveMessage('Tersimpan');
                } else {
                    void flushPendingOperations();
                }
            } catch (error) {
                if (error instanceof ApiError && error.status === 409) {
                    router.visit('/student');
                    return;
                }

                const pending = await getPendingOperationsForAttempt(
                    attempt.id,
                );
                setPendingCount(pending.length);
                const offline =
                    typeof navigator !== 'undefined' && !navigator.onLine;
                setSaveStatus(offline ? 'offline' : 'error');
                setSaveMessage(
                    offline
                        ? 'Koneksi terputus — jawaban tersimpan sementara di perangkat'
                        : 'Gagal menyimpan — mencoba ulang otomatis...',
                );

                if (retryAttempt < 5 && !offline) {
                    const delay =
                        Math.min(16000, 1000 * 2 ** retryAttempt) +
                        Math.floor(Math.random() * 500);
                    if (retryTimerRef.current) {
                        window.clearTimeout(retryTimerRef.current);
                    }
                    retryTimerRef.current = window.setTimeout(
                        () => void sendOperation(operation, retryAttempt + 1),
                        delay,
                    );
                }
            }
        },
        [attempt.id, attempt.uuid, flushPendingOperations, questions],
    );

    useEffect(() => {
        void flushPendingOperations();
        const handleOnline = () => {
            setIsOnline(true);
            void flushPendingOperations();
        };
        const handleOffline = () => {
            setIsOnline(false);
            setSaveStatus('offline');
            setSaveMessage(
                'Koneksi terputus — jawaban tersimpan sementara di perangkat',
            );
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            if (retryTimerRef.current) {
                window.clearTimeout(retryTimerRef.current);
            }
            if (textDebounceRef.current) {
                window.clearTimeout(textDebounceRef.current);
            }
        };
    }, [flushPendingOperations]);

    useEffect(() => {
        const tick = () => {
            const serverNow = Date.now() + serverOffsetMsRef.current;
            const left = Math.max(
                0,
                Math.floor((deadlineMsRef.current - serverNow) / 1000),
            );
            setRemainingSeconds(left);
            if (left === 0) {
                void apiRequest(`/api/v1/attempts/${attempt.uuid}/submit`, {
                    method: 'POST',
                    body: { client_operation_id: submitOpIdRef.current },
                }).finally(() => router.visit('/student'));
            }
        };

        tick();
        const interval = window.setInterval(tick, 1000);
        return () => window.clearInterval(interval);
    }, [attempt.id, attempt.uuid]);

    const updateLocalAnswer = useCallback(
        (
            questionId: number,
            patch: Partial<StudentQuestion['answer']>,
            debounceText = false,
        ) => {
            const nextVersion = (versionMapRef.current[questionId] ?? 0) + 1;
            versionMapRef.current[questionId] = nextVersion;
            let updatedAnswer: StudentQuestion['answer'] | null = null;

            setQuestions((previous) =>
                previous.map((question) => {
                    if (question.id !== questionId) {
                        return question;
                    }
                    updatedAnswer = {
                        ...question.answer,
                        ...patch,
                        answer_version: nextVersion,
                    };
                    return { ...question, answer: updatedAnswer };
                }),
            );
            setSaveStatus('pending');
            setSaveMessage('Belum disimpan');

            const send = () => {
                const current =
                    updatedAnswer ??
                    questions.find((q) => q.id === questionId)?.answer;
                if (!current) {
                    return;
                }
                void sendOperation({
                    client_operation_id: generateOperationId(),
                    attempt_id: attempt.id,
                    exam_question_id: questionId,
                    answer_version: nextVersion,
                    selected_option_key: current.selected_option_key,
                    answer_text: current.answer_text,
                    is_flagged: current.is_flagged,
                    client_changed_at: new Date().toISOString(),
                });
            };

            if (debounceText) {
                if (textDebounceRef.current) {
                    window.clearTimeout(textDebounceRef.current);
                }
                textDebounceRef.current = window.setTimeout(send, 650);
            } else {
                send();
            }
        },
        [attempt.id, questions, sendOperation],
    );

    const handleSubmitExam = useCallback(async () => {
        setSubmitting(true);
        try {
            await flushPendingOperations();
            await apiRequest(`/api/v1/attempts/${attempt.uuid}/submit`, {
                method: 'POST',
                body: { client_operation_id: submitOpIdRef.current },
            });
            router.visit('/student');
        } catch {
            setSubmitting(false);
            setSaveStatus('error');
            setSaveMessage(
                'Gagal mengirim pengumpulan ujian. Periksa koneksi lalu coba lagi.',
            );
        }
    }, [attempt.uuid, flushPendingOperations]);

    const handleSendHelp = useCallback(async () => {
        if (!helpText.trim()) {
            return;
        }
        try {
            await apiRequest(`/api/v1/attempts/${attempt.uuid}/help-request`, {
                method: 'POST',
                body: { description: helpText.trim() },
            });
            setHelpFeedback('Permintaan bantuan telah dikirim ke pengawas.');
            setHelpText('');
        } catch {
            setHelpFeedback(
                'Gagal mengirim permintaan bantuan. Angkat tangan untuk memanggil pengawas.',
            );
        }
    }, [attempt.uuid, helpText]);

    return {
        questions,
        saveStatus,
        saveMessage,
        pendingCount,
        isOnline,
        remainingSeconds,
        submitting,
        helpText,
        setHelpText,
        helpFeedback,
        setHelpFeedback,
        flushPendingOperations,
        updateLocalAnswer,
        handleSubmitExam,
        handleSendHelp,
    };
}
