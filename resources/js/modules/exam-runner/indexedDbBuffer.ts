/**
 * Buffer lokal IndexedDB untuk operasi jawaban siswa yang belum dikonfirmasi server.
 * Catatan: IndexedDB BUKAN sumber nilai resmi — UI hanya menampilkan "Tersimpan"
 * setelah server mengonfirmasi commit database.
 */

export interface PendingAnswerOperation {
    client_operation_id: string;
    attempt_id: number;
    exam_question_id: number;
    answer_version: number;
    selected_option_key: string | null;
    answer_text: string | null;
    is_flagged: boolean;
    client_changed_at: string;
}

const DB_NAME = 'cbt_sekolah_buffer_v1';
const STORE_NAME = 'pending_operations';

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB tidak tersedia pada browser ini.'));
            return;
        }
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, {
                    keyPath: 'client_operation_id',
                });
                store.createIndex('attempt_id', 'attempt_id', {
                    unique: false,
                });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function putPendingOperation(
    op: PendingAnswerOperation,
): Promise<void> {
    try {
        const db = await openDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(op);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch {
        // Fallback aman: tetap lanjut kirim ke server meski IndexedDB diblokir browser
    }
}

export async function removePendingOperation(
    clientOperationId: string,
): Promise<void> {
    try {
        const db = await openDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(clientOperationId);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch {
        // ignore
    }
}

export async function getPendingOperationsForAttempt(
    attemptId: number,
): Promise<PendingAnswerOperation[]> {
    try {
        const db = await openDb();
        const result = await new Promise<PendingAnswerOperation[]>(
            (resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const index = tx.objectStore(STORE_NAME).index('attempt_id');
                const req = index.getAll(attemptId);
                req.onsuccess = () =>
                    resolve((req.result as PendingAnswerOperation[]) ?? []);
                req.onerror = () => reject(req.error);
            },
        );
        db.close();
        return result.sort((a, b) => a.answer_version - b.answer_version);
    } catch {
        return [];
    }
}

export function generateOperationId(): string {
    if (
        typeof crypto !== 'undefined' &&
        typeof crypto.randomUUID === 'function'
    ) {
        return crypto.randomUUID();
    }
    return `op-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
