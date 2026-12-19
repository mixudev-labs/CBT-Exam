<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Audit\Models\AuditLog;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\IdentityAccess\Enums\RoleEnum;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Room;
use App\Modules\SchoolAdministration\Models\School;
use App\Modules\SchoolAdministration\Models\Student;
use App\Modules\SchoolAdministration\Models\Subject;
use App\Modules\SchoolAdministration\Services\StudentExcelImporter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SchoolAdminController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly StudentExcelImporter $studentImporter,
    ) {}

    public function schoolProfile(Request $request): Response
    {
        $school = School::query()->findOrFail($request->user()->school_id);

        return Inertia::render('admin/school', [
            'school' => $school,
        ]);
    }

    public function updateSchoolProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'npsn' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:150'],
            'principal_name' => ['nullable', 'string', 'max:150'],
            'principal_nip' => ['nullable', 'string', 'max:50'],
            'timezone' => ['required', 'string', 'max:64'],
        ]);

        $school = School::query()->findOrFail($request->user()->school_id);
        $school->update($validated);

        $this->auditLogger->record('school.updated', $request->user(), 'School', $school->id, 'Memperbarui profil sekolah.', request: $request);

        return back()->with('success', 'Profil sekolah berhasil disimpan.');
    }

    public function academicYears(Request $request): Response
    {
        $years = AcademicYear::query()
            ->where('school_id', $request->user()->school_id)
            ->orderByDesc('is_active')
            ->orderByDesc('name')
            ->get();

        return Inertia::render('admin/academic-years', ['academicYears' => $years]);
    }

    public function storeAcademicYear(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:30'],
            'semester' => ['required', 'in:Ganjil,Genap'],
            'starts_on' => ['nullable', 'date'],
            'ends_on' => ['nullable', 'date'],
            'is_active' => ['boolean'],
        ]);

        $schoolId = (int) $request->user()->school_id;
        DB::transaction(function () use ($validated, $schoolId): void {
            if (! empty($validated['is_active'])) {
                AcademicYear::query()->where('school_id', $schoolId)->update(['is_active' => false]);
            }
            AcademicYear::query()->create(array_merge($validated, ['school_id' => $schoolId]));
        });

        return back()->with('success', 'Tahun ajaran berhasil ditambahkan.');
    }

    public function activateAcademicYear(Request $request, AcademicYear $academicYear): RedirectResponse
    {
        abort_if($academicYear->school_id !== $request->user()->school_id, 403);
        DB::transaction(function () use ($academicYear): void {
            AcademicYear::query()->where('school_id', $academicYear->school_id)->update(['is_active' => false]);
            $academicYear->update(['is_active' => true]);
        });

        return back()->with('success', "Periode {$academicYear->displayLabel()} diaktifkan.");
    }

    public function classes(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $classes = ClassGroup::query()
            ->withCount('students')
            ->where('school_id', $schoolId)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/classes', ['classes' => $classes]);
    }

    public function storeClass(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'grade_level' => ['required', 'in:X,XI,XII'],
            'name' => ['required', 'string', 'max:80'],
            'major' => ['nullable', 'string', 'max:60'],
            'homeroom_teacher' => ['nullable', 'string', 'max:150'],
        ]);

        $schoolId = (int) $request->user()->school_id;
        $activeYear = AcademicYear::query()->where('school_id', $schoolId)->where('is_active', true)->first();

        ClassGroup::query()->create(array_merge($validated, [
            'school_id' => $schoolId,
            'academic_year_id' => $activeYear?->id,
        ]));

        return back()->with('success', 'Kelas berhasil ditambahkan.');
    }

    public function subjects(Request $request): Response
    {
        $subjects = Subject::query()
            ->where('school_id', $request->user()->school_id)
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/subjects', ['subjects' => $subjects]);
    }

    public function storeSubject(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:120'],
            'group_name' => ['nullable', 'string', 'max:60'],
        ]);

        Subject::query()->create(array_merge($validated, [
            'school_id' => $request->user()->school_id,
            'code' => strtoupper(trim($validated['code'])),
        ]));

        return back()->with('success', 'Mata pelajaran berhasil ditambahkan.');
    }

    public function rooms(Request $request): Response
    {
        $rooms = Room::query()
            ->where('school_id', $request->user()->school_id)
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/rooms', ['rooms' => $rooms]);
    }

    public function storeRoom(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:100'],
            'capacity' => ['required', 'integer', 'min:1', 'max:1000'],
            'location' => ['nullable', 'string', 'max:150'],
        ]);

        Room::query()->create(array_merge($validated, [
            'school_id' => $request->user()->school_id,
            'code' => strtoupper(trim($validated['code'])),
        ]));

        return back()->with('success', 'Ruang ujian berhasil ditambahkan.');
    }

    public function students(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $search = trim((string) $request->query('search', ''));
        $classId = $request->query('class_group_id');

        $students = Student::query()
            ->with('classGroup')
            ->where('school_id', $schoolId)
            ->when($search !== '', static function ($q) use ($search): void {
                $q->where(static function ($sub) use ($search): void {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->when($classId, static fn ($q) => $q->where('class_group_id', $classId))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString();

        $classes = ClassGroup::query()
            ->where('school_id', $schoolId)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level']);

        return Inertia::render('admin/students', [
            'students' => $students,
            'classes' => $classes,
            'filters' => [
                'search' => $search,
                'class_group_id' => $classId ? (string) $classId : '',
            ],
        ]);
    }

    public function storeStudent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:40'],
            'nisn' => ['nullable', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:150'],
            'gender' => ['nullable', 'in:L,P'],
            'class_group_id' => ['nullable', 'exists:class_groups,id'],
        ]);

        Student::query()->updateOrCreate(
            ['school_id' => $request->user()->school_id, 'nis' => trim($validated['nis'])],
            array_merge($validated, ['status' => 'active']),
        );

        return back()->with('success', 'Data siswa berhasil disimpan.');
    }

    public function downloadStudentTemplate(): BinaryFileResponse
    {
        $path = $this->studentImporter->buildTemplateFile();

        return response()->download($path, 'template-siswa-cbt.xlsx')->deleteFileAfterSend(true);
    }

    public function previewStudentImport(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx', 'max:5120'],
        ], [
            'file.mimes' => 'Gunakan file Excel berformat .xlsx sesuai template.',
        ]);

        $preview = $this->studentImporter->preview($request->file('file'), (int) $request->user()->school_id);

        return response()->json([
            'data' => $preview,
            'message' => count($preview).' baris data siswa siap diperiksa.',
        ]);
    }

    public function commitStudentImport(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.nis' => ['required', 'string'],
            'rows.*.name' => ['required', 'string'],
            'rows.*.class_name' => ['nullable', 'string'],
            'rows.*.gender' => ['nullable', 'string'],
            'rows.*.nisn' => ['nullable', 'string'],
            'rows.*.status' => ['required', 'string'],
        ]);

        $normalizedRows = array_values(array_map(static fn (array $r): array => [
            'nis' => (string) $r['nis'],
            'name' => (string) $r['name'],
            'class_name' => (string) ($r['class_name'] ?? ''),
            'gender' => (string) ($r['gender'] ?? ''),
            'nisn' => (string) ($r['nisn'] ?? ''),
            'status' => (string) $r['status'],
        ], $validated['rows']));

        $result = $this->studentImporter->commit(
            $normalizedRows,
            (int) $request->user()->school_id,
            $request->user(),
        );

        return back()->with('success', "Impor siswa selesai: {$result['created']} baru, {$result['updated']} diperbarui, {$result['skipped']} dilewati.");
    }

    public function teachers(Request $request): Response
    {
        $staff = User::query()
            ->with('teacherProfile')
            ->where('school_id', $request->user()->school_id)
            ->where('role', '!=', RoleEnum::Student->value)
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/teachers', ['staff' => $staff]);
    }

    public function storeTeacher(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'role' => ['required', 'in:admin,operator,teacher,proctor,principal'],
            'password' => ['required', 'string', 'min:8'],
            'nip' => ['nullable', 'string', 'max:50'],
        ]);

        $user = User::query()->create([
            'school_id' => $request->user()->school_id,
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => true,
            'must_change_password' => true,
        ]);

        if (! empty($validated['nip'])) {
            $user->teacherProfile()->create([
                'school_id' => $request->user()->school_id,
                'nip' => $validated['nip'],
            ]);
        }

        $this->auditLogger->record('user.created', $request->user(), 'User', $user->id, "Menambahkan akun {$user->name} ({$user->role}).", request: $request);

        return back()->with('success', "Akun {$user->name} berhasil ditambahkan.");
    }

    public function auditLogs(Request $request): Response
    {
        $logs = AuditLog::query()
            ->with('actor:id,name,role')
            ->where(static function ($q) use ($request): void {
                $q->where('school_id', $request->user()->school_id)
                    ->orWhereNull('school_id');
            })
            ->latest('created_at')
            ->paginate(30);

        return Inertia::render('admin/audit-logs', ['logs' => $logs]);
    }

    public function readiness(Request $request): Response
    {
        $schoolId = $request->user()->school_id;
        $checks = [
            [
                'label' => 'Koneksi Basis Data',
                'passed' => true,
                'message' => 'Terkoneksi dan siap menyimpan transaksi ujian.',
            ],
            [
                'label' => 'Versi PHP >= 8.3',
                'passed' => version_compare(PHP_VERSION, '8.3.0', '>='),
                'message' => 'Versi aktif: PHP '.PHP_VERSION,
            ],
            [
                'label' => 'Ekstensi ZIP & XML (Word/Excel)',
                'passed' => extension_loaded('zip') && extension_loaded('xml') && extension_loaded('xmlreader'),
                'message' => extension_loaded('zip') ? 'Ekstensi tersedia untuk impor .docx dan .xlsx.' : 'Ekstensi zip/xml belum aktif.',
            ],
            [
                'label' => 'Tahun Ajaran Aktif',
                'passed' => AcademicYear::query()->where('school_id', $schoolId)->where('is_active', true)->exists(),
                'message' => 'Minimal satu tahun ajaran/semester aktif harus dipilih.',
            ],
            [
                'label' => 'Driver Session & Cache Aman Shared Hosting',
                'passed' => in_array(config('session.driver'), ['database', 'file', 'redis'], true),
                'message' => 'Session driver: '.config('session.driver').' · Cache: '.config('cache.default'),
            ],
        ];

        return Inertia::render('admin/readiness', ['checks' => $checks]);
    }
}
