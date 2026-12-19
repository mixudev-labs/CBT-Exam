<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\QuestionBank\Models\QuestionBank;
use App\Modules\QuestionBank\Models\QuestionImportBatch;
use App\Modules\QuestionBank\Models\QuestionImportRow;
use App\Modules\QuestionBank\Services\QuestionImportService;
use App\Modules\QuestionBank\Services\QuestionTemplateGenerator;
use App\Modules\SchoolAdministration\Models\Subject;
use App\Shared\Http\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class QuestionImportController extends Controller
{
    public function __construct(
        private readonly QuestionImportService $importService,
        private readonly QuestionTemplateGenerator $templateGenerator,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $banksQuery = QuestionBank::query()->with('subject')->where('school_id', $user->school_id);
        if (! $user->isAdminOrOperator()) {
            $banksQuery->where('owner_id', $user->id);
        }

        $batchesQuery = QuestionImportBatch::query()
            ->with('questionBank.subject')
            ->where('school_id', $user->school_id)
            ->latest();

        if (! $user->isAdminOrOperator()) {
            $batchesQuery->where('uploaded_by', $user->id);
        }

        return Inertia::render('questions/import', [
            'banks' => $banksQuery->get(),
            'batches' => $batchesQuery->limit(20)->get(),
        ]);
    }

    public function upload(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'question_bank_id' => ['required', 'string'],
            'custom_bank_name' => ['nullable', 'required_if:question_bank_id,custom', 'string', 'max:150'],
            'file' => ['required', 'file', 'mimes:xlsx,docx', 'max:10240'],
        ], [
            'question_bank_id.required' => 'Pilih bank soal tujuan terlebih dahulu.',
            'custom_bank_name.required_if' => 'Masukkan nama bank soal baru.',
            'file.required' => 'Pilih file Word (.docx) atau Excel (.xlsx) yang akan diunggah.',
            'file.mimes' => 'Format file harus .docx atau .xlsx. Jika masih .doc lama, simpan ulang sebagai .docx.',
            'file.max' => 'Ukuran file maksimal 10 MB.',
        ]);

        $user = $request->user();
        if ($validated['question_bank_id'] === 'custom') {
            /** @var QuestionBank $bank */
            $bank = QuestionBank::query()->create([
                'school_id' => $user->school_id,
                'subject_id' => $this->defaultSubjectId($user->school_id),
                'owner_id' => $user->id,
                'name' => $validated['custom_bank_name'],
                'grade_level' => null,
                'description' => 'Bank soal dibuat otomatis dari impor dokumen.',
                'is_shared' => false,
            ]);
        } else {
            /** @var QuestionBank $bank */
            $bank = QuestionBank::query()->findOrFail((int) $validated['question_bank_id']);
            abort_if($bank->school_id !== $user->school_id, 403);
            abort_if(! $user->isAdminOrOperator() && $bank->owner_id !== $user->id, 403);
        }

        try {
            $batch = $this->importService->stageUpload($bank, $request->file('file'), $user);
        } catch (InvalidArgumentException $e) {
            return back()->with('error', $e->getMessage());
        }

        if ($batch->status === 'failed') {
            return back()->with('error', $batch->error_summary ?? 'Dokumen gagal dibaca.');
        }

        return redirect()->route('question-imports.preview', $batch->id)
            ->with('success', "Berhasil membaca {$batch->total_rows} item. Silakan periksa sebelum disimpan ke Bank Soal.");
    }

    private function defaultSubjectId(int $schoolId): int
    {
        $subjectId = Subject::query()
            ->where('school_id', $schoolId)
            ->where('is_active', true)
            ->orderBy('name')
            ->value('id');

        abort_if(! $subjectId, 422, 'Buat mata pelajaran terlebih dahulu sebelum membuat bank soal baru.');

        return (int) $subjectId;
    }

    public function preview(Request $request, QuestionImportBatch $batch): Response
    {
        $user = $request->user();
        abort_if($batch->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $batch->uploaded_by !== $user->id, 403);

        $batch->load(['questionBank.subject', 'rows']);

        return Inertia::render('questions/import-preview', [
            'batch' => $batch,
        ]);
    }

    public function apiUpdateRow(Request $request, QuestionImportBatch $batch, QuestionImportRow $row): JsonResponse
    {
        $user = $request->user();
        abort_if($batch->school_id !== $user->school_id || $row->batch_id !== $batch->id, 403);
        abort_if(! $user->isAdminOrOperator() && $batch->uploaded_by !== $user->id, 403);

        $validated = $request->validate([
            'question_type' => ['sometimes', 'in:single_choice,true_false,short_answer,essay'],
            'stem' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'options_json' => ['sometimes', 'nullable', 'array'],
            'answer_key' => ['sometimes', 'nullable', 'string', 'max:500'],
            'weight' => ['sometimes', 'numeric', 'min:0.5', 'max:100'],
            'is_selected' => ['sometimes', 'boolean'],
        ]);

        $updated = $this->importService->updateStagingRow($row, $validated);
        $batch->refresh();

        return ApiResponse::ok([
            'row' => $updated,
            'batch' => [
                'total_rows' => $batch->total_rows,
                'valid_rows' => $batch->valid_rows,
                'warning_rows' => $batch->warning_rows,
                'failed_rows' => $batch->failed_rows,
            ],
        ], 'Perubahan berhasil disimpan ke preview.');
    }

    public function commit(Request $request, QuestionImportBatch $batch): RedirectResponse
    {
        $user = $request->user();
        abort_if($batch->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $batch->uploaded_by !== $user->id, 403);

        $draftOnly = (bool) $request->boolean('draft_only');
        $count = $this->importService->commitBatch($batch, $user, $draftOnly);

        return redirect()->route('questions.index', ['bank_id' => $batch->question_bank_id])
            ->with('success', "{$count} soal berhasil disimpan ke Bank Soal.");
    }

    public function downloadTemplate(string $type): BinaryFileResponse
    {
        if ($type === 'docx') {
            $path = $this->templateGenerator->generateDocxTemplate();

            return response()->download($path, 'contoh-soal-cbt.docx')->deleteFileAfterSend(true);
        }

        $path = $this->templateGenerator->generateXlsxTemplate();

        return response()->download($path, 'template-soal-cbt.xlsx')->deleteFileAfterSend(true);
    }
}
