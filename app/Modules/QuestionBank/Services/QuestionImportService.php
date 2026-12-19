<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Services;

use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\QuestionBank\Models\QuestionBank;
use App\Modules\QuestionBank\Models\QuestionImportBatch;
use App\Modules\QuestionBank\Models\QuestionImportRow;
use App\Modules\QuestionBank\Models\QuestionOption;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\IOFactory as SpreadsheetIOFactory;
use PhpOffice\PhpWord\Element\Table;
use PhpOffice\PhpWord\Element\Text;
use PhpOffice\PhpWord\Element\TextRun;
use PhpOffice\PhpWord\IOFactory as WordIOFactory;
use Throwable;

/**
 * Parser dokumen konservatif untuk .xlsx dan .docx.
 * Prinsip: tidak pernah menebak kunci jawaban dan selalu menyimpan ke staging preview.
 */
class QuestionImportService
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function stageUpload(QuestionBank $bank, UploadedFile $file, User $user): QuestionImportBatch
    {
        $extension = strtolower($file->getClientOriginalExtension());
        if (! in_array($extension, ['xlsx', 'docx'], true)) {
            throw new \InvalidArgumentException('Format file belum didukung. Unggah dokumen .docx atau .xlsx.');
        }

        // Validasi header ZIP/OOXML untuk mencegah spoofing ekstensi
        $realPath = $file->getRealPath();
        if (! $realPath || ! $this->isValidOoxmlZip($realPath)) {
            throw new \InvalidArgumentException('File tidak valid atau rusak. Pastikan file disimpan dalam format Word (.docx) atau Excel (.xlsx) asli.');
        }

        $safeName = Str::uuid()->toString().'.'.$extension;
        $storedPath = $file->storeAs('private/imports', $safeName, 'local');
        if ($storedPath === false) {
            throw new \RuntimeException('Gagal menyimpan file unggahan ke penyimpanan privat.');
        }

        $batch = QuestionImportBatch::query()->create([
            'school_id' => $bank->school_id,
            'question_bank_id' => $bank->id,
            'uploaded_by' => $user->id,
            'original_filename' => substr($file->getClientOriginalName(), 0, 255),
            'stored_path' => $storedPath,
            'file_type' => $extension,
            'file_size_bytes' => $file->getSize() ?: 0,
            'status' => 'pending_review',
        ]);

        try {
            $fullPath = Storage::disk('local')->path($storedPath);
            $parsedRows = $extension === 'xlsx'
                ? $this->parseXlsx($fullPath)
                : $this->parseDocx($fullPath);

            if ($parsedRows === []) {
                $batch->update([
                    'status' => 'failed',
                    'error_summary' => 'Tidak ada butir soal yang dapat dikenali di dalam dokumen. Gunakan contoh template yang tersedia.',
                ]);

                return $batch;
            }

            $valid = 0;
            $warnings = 0;
            $failed = 0;

            DB::transaction(function () use ($batch, $parsedRows, &$valid, &$warnings, &$failed): void {
                foreach ($parsedRows as $idx => $row) {
                    $evaluation = $this->evaluateRow($row);
                    if ($evaluation['status'] === 'valid') {
                        $valid++;
                    } elseif ($evaluation['status'] === 'needs_review') {
                        $warnings++;
                    } else {
                        $failed++;
                    }

                    QuestionImportRow::query()->create([
                        'batch_id' => $batch->id,
                        'row_number' => $idx + 1,
                        'source_context' => $row['source_context'] ?? ('Item '.($idx + 1)),
                        'question_type' => $row['question_type'] ?? 'single_choice',
                        'stem' => $row['stem'] ?? '',
                        'options_json' => $row['options'] ?? [],
                        'answer_key' => $row['answer_key'] ?? null,
                        'weight' => max(0.5, (float) ($row['weight'] ?? 1.0)),
                        'topic' => $row['topic'] ?? null,
                        'difficulty' => in_array($row['difficulty'] ?? 'medium', ['easy', 'medium', 'hard'], true)
                            ? ($row['difficulty'] ?? 'medium')
                            : 'medium',
                        'status' => $evaluation['status'],
                        'warnings_json' => $evaluation['warnings'],
                        'is_selected' => $evaluation['status'] !== 'failed',
                    ]);
                }

                $batch->update([
                    'total_rows' => count($parsedRows),
                    'valid_rows' => $valid,
                    'warning_rows' => $warnings,
                    'failed_rows' => $failed,
                ]);
            });

            $this->auditLogger->record(
                action: 'question_import.staged',
                actor: $user,
                entityType: 'QuestionImportBatch',
                entityId: $batch->id,
                description: "Mengunggah dokumen soal {$batch->original_filename} ({$batch->total_rows} item terdeteksi).",
                metadata: [
                    'file_type' => $extension,
                    'total_rows' => $batch->total_rows,
                    'valid_rows' => $valid,
                    'warning_rows' => $warnings,
                    'failed_rows' => $failed,
                ],
            );
        } catch (Throwable $e) {
            report($e);
            $batch->update([
                'status' => 'failed',
                'error_summary' => 'Dokumen tidak dapat dibaca dengan benar. Periksa apakah file rusak atau terproteksi kata sandi.',
            ]);
        }

        return $batch->fresh(['rows']) ?? $batch;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateStagingRow(QuestionImportRow $row, array $data): QuestionImportRow
    {
        $row->fill([
            'question_type' => $data['question_type'] ?? $row->question_type,
            'stem' => $data['stem'] ?? $row->stem,
            'options_json' => $data['options_json'] ?? $row->options_json,
            'answer_key' => array_key_exists('answer_key', $data) ? $data['answer_key'] : $row->answer_key,
            'weight' => isset($data['weight']) ? (float) $data['weight'] : $row->weight,
            'topic' => array_key_exists('topic', $data) ? $data['topic'] : $row->topic,
            'difficulty' => $data['difficulty'] ?? $row->difficulty,
            'is_selected' => array_key_exists('is_selected', $data) ? (bool) $data['is_selected'] : $row->is_selected,
        ]);

        $evaluation = $this->evaluateRow([
            'question_type' => $row->question_type,
            'stem' => $row->stem,
            'options' => $row->options_json ?? [],
            'answer_key' => $row->answer_key,
        ]);

        $row->status = $evaluation['status'];
        $row->warnings_json = $evaluation['warnings'];
        $row->save();

        $this->recalculateBatchStats($row->batch);

        return $row;
    }

    public function commitBatch(QuestionImportBatch $batch, User $user, bool $saveAsDraftOnly = false): int
    {
        $imported = 0;

        DB::transaction(function () use ($batch, $user, $saveAsDraftOnly, &$imported): void {
            $rows = $batch->rows()
                ->where('is_selected', true)
                ->where('status', '!=', 'failed')
                ->where('status', '!=', 'imported')
                ->get();

            foreach ($rows as $row) {
                $status = ($saveAsDraftOnly || $row->status === 'needs_review') ? 'draft' : 'active';
                $question = Question::query()->create([
                    'question_bank_id' => $batch->question_bank_id,
                    'created_by' => $user->id,
                    'question_type' => $row->question_type,
                    'stem' => trim((string) $row->stem),
                    'topic' => $row->topic,
                    'difficulty' => $row->difficulty,
                    'default_weight' => $row->weight,
                    'expected_answer_text' => in_array($row->question_type, ['short_answer', 'essay'], true)
                        ? ($row->answer_key ? trim($row->answer_key) : null)
                        : null,
                    'status' => $status,
                    'version' => 1,
                ]);

                if (in_array($row->question_type, ['single_choice', 'true_false'], true)) {
                    $normalizedKey = strtoupper(trim((string) $row->answer_key));
                    $options = $row->options_json ?? [];
                    if ($row->question_type === 'true_false' && $options === []) {
                        $options = [
                            ['key' => 'T', 'content' => 'Benar'],
                            ['key' => 'F', 'content' => 'Salah'],
                        ];
                        if ($normalizedKey === 'BENAR' || $normalizedKey === 'B') {
                            $normalizedKey = 'T';
                        } elseif ($normalizedKey === 'SALAH' || $normalizedKey === 'S') {
                            $normalizedKey = 'F';
                        }
                    }

                    foreach ($options as $idx => $opt) {
                        $key = strtoupper(trim($opt['key']));
                        QuestionOption::query()->create([
                            'question_id' => $question->id,
                            'option_key' => $key,
                            'content' => trim($opt['content']),
                            'is_correct' => $normalizedKey !== '' && $key === $normalizedKey,
                            'sort_order' => $idx + 1,
                        ]);
                    }
                }

                $row->update(['status' => 'imported']);
                $imported++;
            }

            $batch->update([
                'status' => 'committed',
                'committed_at' => now(),
            ]);
        });

        $this->auditLogger->record(
            action: 'question_import.committed',
            actor: $user,
            entityType: 'QuestionImportBatch',
            entityId: $batch->id,
            description: "Menyimpan {$imported} soal hasil impor ke bank soal.",
            metadata: ['imported_count' => $imported, 'draft_only' => $saveAsDraftOnly],
        );

        return $imported;
    }

    public function recalculateBatchStats(QuestionImportBatch $batch): void
    {
        $rows = $batch->rows()->get();
        $batch->update([
            'total_rows' => $rows->count(),
            'valid_rows' => $rows->where('status', 'valid')->count(),
            'warning_rows' => $rows->where('status', 'needs_review')->count(),
            'failed_rows' => $rows->where('status', 'failed')->count(),
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function parseXlsx(string $filePath): array
    {
        $spreadsheet = SpreadsheetIOFactory::load($filePath);
        $sheet = $spreadsheet->getActiveSheet();
        $data = $sheet->toArray(null, true, true, true);

        if (count($data) < 2) {
            return [];
        }

        $headerRow = array_shift($data);
        $map = [];
        foreach ($headerRow as $col => $header) {
            $norm = strtolower(trim((string) $header));
            if (str_contains($norm, 'pertanyaan') || str_contains($norm, 'soal') || $norm === 'stem') {
                $map['stem'] = $col;
            } elseif (str_contains($norm, 'tipe') || $norm === 'type') {
                $map['type'] = $col;
            } elseif (preg_match('/^(opsi|pilihan)?\s*([a-e])$/i', $norm, $m)) {
                $map['opt_'.strtoupper($m[2])] = $col;
            } elseif (str_contains($norm, 'kunci') || $norm === 'answer' || $norm === 'key') {
                $map['key'] = $col;
            } elseif (str_contains($norm, 'bobot') || str_contains($norm, 'skor') || $norm === 'weight') {
                $map['weight'] = $col;
            } elseif (str_contains($norm, 'topik') || str_contains($norm, 'topic')) {
                $map['topic'] = $col;
            } elseif (str_contains($norm, 'kesulitan') || str_contains($norm, 'difficulty')) {
                $map['difficulty'] = $col;
            }
        }

        // Fallback kolom default jika header tidak standar
        $map['stem'] ??= 'B';
        $map['type'] ??= 'A';

        $results = [];
        $lineNumber = 1;
        foreach ($data as $row) {
            $lineNumber++;
            $stem = trim((string) ($row[$map['stem']] ?? ''));
            $hasAnyContent = false;
            foreach ($row as $cell) {
                if (trim((string) $cell) !== '') {
                    $hasAnyContent = true;
                    break;
                }
            }
            if (! $hasAnyContent) {
                continue;
            }

            $rawType = strtolower(trim((string) ($row[$map['type']] ?? 'pg')));
            $type = $this->normalizeQuestionType($rawType);

            $options = [];
            foreach (['A', 'B', 'C', 'D', 'E'] as $letter) {
                $colKey = 'opt_'.$letter;
                if (isset($map[$colKey])) {
                    $val = trim((string) ($row[$map[$colKey]] ?? ''));
                    if ($val !== '') {
                        $options[] = ['key' => $letter, 'content' => $val];
                    }
                }
            }

            $answerKey = isset($map['key']) ? trim((string) ($row[$map['key']] ?? '')) : '';

            $results[] = [
                'source_context' => "Baris Excel {$lineNumber}",
                'question_type' => $type,
                'stem' => $stem,
                'options' => $options,
                'answer_key' => $answerKey !== '' ? $answerKey : null,
                'weight' => isset($map['weight']) && is_numeric($row[$map['weight']] ?? null)
                    ? (float) $row[$map['weight']]
                    : 1.0,
                'topic' => isset($map['topic']) ? trim((string) ($row[$map['topic']] ?? '')) : null,
                'difficulty' => isset($map['difficulty']) ? strtolower(trim((string) ($row[$map['difficulty']] ?? 'medium'))) : 'medium',
            ];
        }

        return $results;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function parseDocx(string $filePath): array
    {
        $phpWord = WordIOFactory::load($filePath, 'Word2007');
        $lines = [];

        foreach ($phpWord->getSections() as $section) {
            foreach ($section->getElements() as $element) {
                if ($element instanceof TextRun) {
                    $text = '';
                    foreach ($element->getElements() as $child) {
                        if ($child instanceof Text) {
                            $text .= $child->getText();
                        }
                    }
                    if (trim($text) !== '') {
                        $lines[] = trim($text);
                    }
                } elseif ($element instanceof Text) {
                    $text = trim($element->getText());
                    if ($text !== '') {
                        $lines[] = $text;
                    }
                } elseif ($element instanceof Table) {
                    foreach ($element->getRows() as $row) {
                        $cells = [];
                        foreach ($row->getCells() as $cell) {
                            $cellText = '';
                            foreach ($cell->getElements() as $ce) {
                                if ($ce instanceof Text) {
                                    $cellText .= ' '.$ce->getText();
                                } elseif ($ce instanceof TextRun) {
                                    foreach ($ce->getElements() as $sub) {
                                        if ($sub instanceof Text) {
                                            $cellText .= $sub->getText();
                                        }
                                    }
                                    $cellText .= ' ';
                                }
                            }
                            $cells[] = trim($cellText);
                        }
                        if (implode('', $cells) !== '') {
                            $lines[] = implode(' | ', $cells);
                        }
                    }
                }
            }
        }

        return $this->parseStructuredLines($lines);
    }

    /**
     * Parser baris teks Word bernomor konservatif.
     * Mengenali pola: "1. Pertanyaan...", "A. Opsi...", "Kunci: B", "Tipe: Esai"
     *
     * @param  list<string>  $lines
     * @return list<array<string, mixed>>
     */
    public function parseStructuredLines(array $lines): array
    {
        $questions = [];
        $current = null;
        $lineIdx = 0;

        foreach ($lines as $rawLine) {
            $lineIdx++;
            $line = trim($rawLine);
            if ($line === '') {
                continue;
            }

            if (preg_match('/^(\d+)[\.\)]\s+(.+)$/', $line, $m)) {
                if ($current !== null) {
                    $questions[] = $current;
                }
                $current = [
                    'source_context' => "Paragraf {$lineIdx} (No. {$m[1]})",
                    'question_type' => 'single_choice',
                    'stem' => trim($m[2]),
                    'options' => [],
                    'answer_key' => null,
                    'weight' => 1.0,
                    'topic' => null,
                    'difficulty' => 'medium',
                ];

                continue;
            }

            if ($current === null) {
                continue;
            }

            if (preg_match('/^([A-Ea-e])[\.\)]\s+(.+)$/', $line, $m)) {
                $current['options'][] = [
                    'key' => strtoupper($m[1]),
                    'content' => trim($m[2]),
                ];

                continue;
            }

            if (preg_match('/^(kunci|jawaban|ans)\s*[:=\-]\s*(.+)$/i', $line, $m)) {
                // Hanya mencatat kunci eksplisit dari dokumen; tidak pernah menebak!
                $current['answer_key'] = trim($m[2]);

                continue;
            }

            if (preg_match('/^(tipe|jenis)\s*[:=\-]\s*(.+)$/i', $line, $m)) {
                $current['question_type'] = $this->normalizeQuestionType($m[2]);

                continue;
            }

            if (preg_match('/^(bobot|skor)\s*[:=\-]\s*([0-9]+(?:\.[0-9]+)?)$/i', $line, $m)) {
                $current['weight'] = (float) $m[2];

                continue;
            }

            // Sambungan teks pertanyaan jika belum ada opsi
            if ($current['options'] === []) {
                $current['stem'] .= "\n".$line;
            }
        }

        if ($current !== null) {
            $questions[] = $current;
        }

        // Jika tidak ada opsi sama sekali dan tipe tidak ditentukan eksplisit, tandai perlu diperiksa (jangan asal tebak esai)
        return $questions;
    }

    /**
     * @param  array<string, mixed>  $row
     * @return array{status: string, warnings: list<string>}
     */
    private function evaluateRow(array $row): array
    {
        $warnings = [];
        $stem = trim((string) ($row['stem'] ?? ''));
        $type = (string) ($row['question_type'] ?? 'single_choice');
        /** @var list<array{key: string, content: string}> $options */
        $options = is_array($row['options'] ?? null) ? $row['options'] : [];
        $answerKey = trim((string) ($row['answer_key'] ?? ''));

        if ($stem === '') {
            return [
                'status' => 'failed',
                'warnings' => ['Teks pertanyaan kosong. Lengkapi isi soal sebelum menyimpan.'],
            ];
        }

        if ($type === 'single_choice') {
            if (count($options) < 2) {
                $warnings[] = 'Pilihan jawaban kurang dari 2. Lengkapi opsi A–D atau ubah tipe soal menjadi Esai/Isian Singkat.';
            }

            $keys = array_map(static fn (array $o): string => strtoupper(trim($o['key'])), $options);
            if (count($keys) !== count(array_unique($keys))) {
                $warnings[] = 'Terdapat huruf pilihan jawaban ganda. Periksa label opsi.';
            }

            if ($answerKey === '') {
                $warnings[] = 'Kunci jawaban belum terisi. Sistem tidak menebak kunci; pilih kunci yang benar secara manual.';
            } elseif (! in_array(strtoupper($answerKey), $keys, true)) {
                $warnings[] = "Kunci jawaban '{$answerKey}' tidak cocok dengan opsi yang tersedia.";
            }
        } elseif ($type === 'true_false') {
            if ($answerKey === '') {
                $warnings[] = 'Kunci Benar/Salah belum terisi.';
            } elseif (! in_array(strtoupper($answerKey), ['T', 'F', 'BENAR', 'SALAH', 'B', 'S'], true)) {
                $warnings[] = "Kunci Benar/Salah '{$answerKey}' tidak dikenali. Gunakan Benar (T) atau Salah (F).";
            }
        } elseif ($type === 'short_answer') {
            if ($answerKey === '') {
                $warnings[] = 'Jawaban benar untuk isian singkat belum diisi.';
            }
        }

        return [
            'status' => $warnings === [] ? 'valid' : 'needs_review',
            'warnings' => $warnings,
        ];
    }

    private function normalizeQuestionType(string $raw): string
    {
        $val = strtolower(trim($raw));
        if (str_contains($val, 'esai') || str_contains($val, 'essay') || str_contains($val, 'uraian')) {
            return 'essay';
        }
        if (str_contains($val, 'isian') || str_contains($val, 'short') || str_contains($val, 'singkat')) {
            return 'short_answer';
        }
        if (str_contains($val, 'benar') || str_contains($val, 'salah') || str_contains($val, 'true') || $val === 'bs') {
            return 'true_false';
        }

        return 'single_choice';
    }

    private function isValidOoxmlZip(string $filePath): bool
    {
        $handle = @fopen($filePath, 'rb');
        if (! $handle) {
            return false;
        }
        $bytes = fread($handle, 4);
        fclose($handle);

        // Signature ZIP standar PK\x03\x04
        return $bytes === "PK\x03\x04";
    }
}
