<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\QuestionBank\Models\Question;
use App\Modules\QuestionBank\Models\QuestionBank;
use App\Modules\QuestionBank\Models\QuestionOption;
use App\Modules\SchoolAdministration\Models\Subject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuestionBankController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $banksQuery = QuestionBank::query()
            ->with(['subject', 'owner:id,name'])
            ->withCount('questions')
            ->where('school_id', $user->school_id);

        if (! $user->isAdminOrOperator()) {
            $banksQuery->where(static function ($q) use ($user): void {
                $q->where('owner_id', $user->id)->orWhere('is_shared', true);
            });
        }

        $banks = $banksQuery->latest()->get();
        $selectedBankUuid = (string) $request->query('bank_id', '');
        $selectedBank = $selectedBankUuid !== ''
            ? $banks->firstWhere('uuid', $selectedBankUuid)
            : $banks->first();
        $selectedBankId = $selectedBank?->id;
        $search = trim((string) $request->query('search', ''));
        $typeFilter = trim((string) $request->query('type', ''));

        $questions = [];
        if ($selectedBankId) {
            $bank = $banks->firstWhere('id', $selectedBankId);
            if ($bank) {
                $questions = Question::query()
                    ->with('options')
                    ->where('question_bank_id', $bank->id)
                    ->when($search !== '', static fn ($q) => $q->where('stem', 'like', "%{$search}%"))
                    ->when($typeFilter !== '', static fn ($q) => $q->where('question_type', $typeFilter))
                    ->latest()
                    ->paginate(20)
                    ->withQueryString();
            }
        }

        $subjects = Subject::query()
            ->where('school_id', $user->school_id)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('questions/index', [
            'banks' => $banks,
            'selectedBankId' => $selectedBankId,
            'questions' => $questions,
            'subjects' => $subjects,
            'filters' => [
                'search' => $search,
                'type' => $typeFilter,
            ],
        ]);
    }

    public function storeBank(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'subject_id' => ['required', 'exists:subjects,id'],
            'name' => ['required', 'string', 'max:150'],
            'grade_level' => ['nullable', 'in:X,XI,XII'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_shared' => ['boolean'],
        ]);

        $bank = QuestionBank::query()->create(array_merge($validated, [
            'school_id' => $request->user()->school_id,
            'owner_id' => $request->user()->id,
        ]));

        return redirect()->route('questions.index', ['bank_id' => $bank->uuid])
            ->with('success', "Bank soal \"{$bank->name}\" berhasil dibuat.");
    }

    public function storeQuestion(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'question_bank_id' => ['required', 'exists:question_banks,id'],
            'question_type' => ['required', 'in:single_choice,true_false,short_answer,essay'],
            'stem' => ['required', 'string', 'max:5000'],
            'topic' => ['nullable', 'string', 'max:120'],
            'difficulty' => ['required', 'in:easy,medium,hard'],
            'default_weight' => ['required', 'numeric', 'min:0.5', 'max:100'],
            'expected_answer_text' => ['nullable', 'string', 'max:2000'],
            'explanation' => ['nullable', 'string', 'max:2000'],
            'options' => ['nullable', 'array'],
            'options.*.key' => ['required_with:options', 'string', 'max:5'],
            'options.*.content' => ['required_with:options', 'string', 'max:2000'],
            'correct_option_key' => ['nullable', 'string', 'max:5'],
            'media' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'media_alt' => ['nullable', 'string', 'max:255'],
        ], [
            'stem.required' => 'Teks pertanyaan wajib diisi.',
        ]);

        /** @var QuestionBank $bank */
        $bank = QuestionBank::query()->findOrFail((int) $validated['question_bank_id']);
        $user = $request->user();
        abort_if($bank->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $bank->owner_id !== $user->id, 403);

        $status = 'active';
        if (in_array($validated['question_type'], ['single_choice', 'true_false'], true) && empty($validated['correct_option_key'])) {
            $status = 'draft';
        }
        if ($validated['question_type'] === 'short_answer' && trim((string) ($validated['expected_answer_text'] ?? '')) === '') {
            $status = 'draft';
        }

        $mediaPath = null;
        if ($request->hasFile('media')) {
            $file = $request->file('media');
            $ext = strtolower($file->getClientOriginalExtension());
            $mediaPath = $file->storeAs('private/question-media', Str::uuid()->toString().'.'.$ext, 'local');
        }

        $question = DB::transaction(function () use ($validated, $bank, $user, $status, $mediaPath): Question {
            $question = Question::query()->create([
                'question_bank_id' => $bank->id,
                'created_by' => $user->id,
                'question_type' => $validated['question_type'],
                'stem' => $validated['stem'],
                'media_path' => $mediaPath,
                'media_alt' => $validated['media_alt'] ?? null,
                'topic' => $validated['topic'] ?? null,
                'difficulty' => $validated['difficulty'],
                'default_weight' => (float) $validated['default_weight'],
                'expected_answer_text' => $validated['expected_answer_text'] ?? null,
                'explanation' => $validated['explanation'] ?? null,
                'status' => $status,
                'version' => 1,
            ]);

            if ($validated['question_type'] === 'true_false') {
                $correct = strtoupper((string) ($validated['correct_option_key'] ?? ''));
                QuestionOption::query()->create(['question_id' => $question->id, 'option_key' => 'T', 'content' => 'Benar', 'is_correct' => $correct === 'T', 'sort_order' => 1]);
                QuestionOption::query()->create(['question_id' => $question->id, 'option_key' => 'F', 'content' => 'Salah', 'is_correct' => $correct === 'F', 'sort_order' => 2]);
            } elseif ($validated['question_type'] === 'single_choice' && ! empty($validated['options'])) {
                $correct = strtoupper((string) ($validated['correct_option_key'] ?? ''));
                foreach ($validated['options'] as $idx => $opt) {
                    $key = strtoupper(trim($opt['key']));
                    QuestionOption::query()->create([
                        'question_id' => $question->id,
                        'option_key' => $key,
                        'content' => trim($opt['content']),
                        'is_correct' => $correct !== '' && $key === $correct,
                        'sort_order' => $idx + 1,
                    ]);
                }
            }

            return $question;
        });

        $this->auditLogger->record('question.created', $user, 'Question', $question->id, "Menambahkan soal baru ({$question->question_type}).", request: $request);

        return back()->with(
            'success',
            $status === 'draft'
                ? 'Soal disimpan sebagai draft karena kunci jawaban belum dipilih.'
                : 'Soal berhasil disimpan ke Bank Soal.',
        );
    }

    public function updateQuestion(Request $request, Question $question): RedirectResponse
    {
        $user = $request->user();
        $bank = $question->questionBank;
        abort_if($bank->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $bank->owner_id !== $user->id, 403);

        $validated = $request->validate([
            'stem' => ['required', 'string', 'max:5000'],
            'topic' => ['nullable', 'string', 'max:120'],
            'difficulty' => ['required', 'in:easy,medium,hard'],
            'default_weight' => ['required', 'numeric', 'min:0.5', 'max:100'],
            'expected_answer_text' => ['nullable', 'string', 'max:2000'],
            'correct_option_key' => ['nullable', 'string', 'max:5'],
            'options' => ['nullable', 'array'],
            'options.*.key' => ['required_with:options', 'string', 'max:5'],
            'options.*.content' => ['required_with:options', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($question, $validated): void {
            $question->update([
                'stem' => $validated['stem'],
                'topic' => $validated['topic'] ?? null,
                'difficulty' => $validated['difficulty'],
                'default_weight' => (float) $validated['default_weight'],
                'expected_answer_text' => $validated['expected_answer_text'] ?? null,
                'version' => $question->version + 1,
            ]);

            if ($question->question_type === 'single_choice' && array_key_exists('options', $validated)) {
                $question->options()->delete();
                $correctKey = strtoupper((string) ($validated['correct_option_key'] ?? ''));
                foreach ($validated['options'] as $index => $option) {
                    $key = strtoupper(trim($option['key']));
                    $question->options()->create([
                        'option_key' => $key,
                        'content' => trim($option['content']),
                        'is_correct' => $key === $correctKey,
                        'sort_order' => $index + 1,
                    ]);
                }
            }
        });

        $this->auditLogger->record('question.updated', $user, 'Question', $question->id, 'Memperbarui soal.', request: $request);

        return back()->with('success', 'Soal berhasil diperbarui.');
    }

    public function deleteQuestion(Request $request, Question $question): RedirectResponse
    {
        $user = $request->user();
        $bank = $question->questionBank;
        abort_if($bank->school_id !== $user->school_id, 403);
        abort_if(! $user->isAdminOrOperator() && $bank->owner_id !== $user->id, 403);

        $question->update(['status' => 'archived']);
        $this->auditLogger->record('question.archived', $user, 'Question', $question->id, 'Mengarsipkan soal.', request: $request);

        return back()->with('success', 'Soal dipindahkan ke arsip.');
    }

    public function serveMedia(string $encodedPath): StreamedResponse
    {
        $decoded = base64_decode($encodedPath, true);
        if (! $decoded || ! str_starts_with($decoded, 'private/question-media/') || str_contains($decoded, '..')) {
            abort(404);
        }

        if (! Storage::disk('local')->exists($decoded)) {
            abort(404);
        }

        return Storage::disk('local')->response($decoded, null, [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }
}
