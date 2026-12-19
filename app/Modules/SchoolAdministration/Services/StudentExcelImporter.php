<?php

declare(strict_types=1);

namespace App\Modules\SchoolAdministration\Services;

use App\Models\User;
use App\Modules\Audit\Services\AuditLogger;
use App\Modules\SchoolAdministration\Models\AcademicYear;
use App\Modules\SchoolAdministration\Models\ClassGroup;
use App\Modules\SchoolAdministration\Models\Student;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class StudentExcelImporter
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    /**
     * Membaca file Excel siswa untuk preview (tanpa langsung menyimpan).
     *
     * @return list<array{row_number: int, nis: string, name: string, class_name: string, gender: string, nisn: string, status: string, warning: string|null}>
     */
    public function preview(UploadedFile $file, int $schoolId): array
    {
        $realPath = $file->getRealPath();
        if (! $realPath) {
            throw new \InvalidArgumentException('File Excel tidak dapat dibaca.');
        }

        $spreadsheet = IOFactory::load($realPath);
        $rows = $spreadsheet->getActiveSheet()->toArray(null, true, true, true);
        if (count($rows) < 2) {
            return [];
        }

        array_shift($rows); // header
        $existingNis = Student::query()
            ->where('school_id', $schoolId)
            ->pluck('nis')
            ->flip()
            ->all();

        $seenInFile = [];
        $preview = [];
        $line = 1;

        foreach ($rows as $row) {
            $line++;
            $nis = trim((string) ($row['A'] ?? ''));
            $name = trim((string) ($row['B'] ?? ''));
            $className = trim((string) ($row['C'] ?? ''));
            $gender = strtoupper(trim((string) ($row['D'] ?? '')));
            $nisn = trim((string) ($row['E'] ?? ''));

            if ($nis === '' && $name === '' && $className === '') {
                continue;
            }

            $status = 'valid';
            $warning = null;

            if ($nis === '' || $name === '') {
                $status = 'invalid';
                $warning = 'NIS dan Nama siswa wajib diisi.';
            } elseif (isset($seenInFile[$nis])) {
                $status = 'duplicate';
                $warning = "NIS {$nis} ganda di dalam file Excel.";
            } elseif (isset($existingNis[$nis])) {
                $status = 'update';
                $warning = 'NIS sudah terdaftar — data siswa akan diperbarui.';
            } elseif ($gender !== '' && ! in_array($gender, ['L', 'P'], true)) {
                $status = 'invalid';
                $warning = 'Jenis kelamin harus diisi L atau P.';
            }

            if ($nis !== '') {
                $seenInFile[$nis] = true;
            }

            $preview[] = [
                'row_number' => $line,
                'nis' => $nis,
                'name' => $name,
                'class_name' => $className,
                'gender' => $gender,
                'nisn' => $nisn,
                'status' => $status,
                'warning' => $warning,
            ];
        }

        return $preview;
    }

    /**
     * @param  list<array{nis: string, name: string, class_name: string, gender: string, nisn: string, status: string}>  $rows
     * @return array{created: int, updated: int, skipped: int}
     */
    public function commit(array $rows, int $schoolId, User $actor): array
    {
        $created = 0;
        $updated = 0;
        $skipped = 0;

        $activeYear = AcademicYear::query()
            ->where('school_id', $schoolId)
            ->where('is_active', true)
            ->first();

        DB::transaction(function () use ($rows, $schoolId, $activeYear, &$created, &$updated, &$skipped): void {
            foreach ($rows as $row) {
                $nis = trim($row['nis']);
                $name = trim($row['name']);
                if ($nis === '' || $name === '' || $row['status'] === 'invalid' || $row['status'] === 'duplicate') {
                    $skipped++;

                    continue;
                }

                $classGroup = null;
                $className = trim($row['class_name']);
                if ($className !== '') {
                    $grade = 'X';
                    if (str_starts_with(strtoupper($className), 'XII')) {
                        $grade = 'XII';
                    } elseif (str_starts_with(strtoupper($className), 'XI')) {
                        $grade = 'XI';
                    }

                    $classGroup = ClassGroup::query()->firstOrCreate(
                        [
                            'school_id' => $schoolId,
                            'academic_year_id' => $activeYear?->id,
                            'name' => $className,
                        ],
                        [
                            'grade_level' => $grade,
                            'is_active' => true,
                        ],
                    );
                }

                $student = Student::query()
                    ->where('school_id', $schoolId)
                    ->where('nis', $nis)
                    ->first();

                if ($student) {
                    $student->update([
                        'name' => $name,
                        'class_group_id' => $classGroup !== null ? $classGroup->id : $student->class_group_id,
                        'gender' => in_array($row['gender'], ['L', 'P'], true) ? $row['gender'] : $student->gender,
                        'nisn' => $row['nisn'] !== '' ? $row['nisn'] : $student->nisn,
                        'status' => 'active',
                    ]);
                    $updated++;
                } else {
                    Student::query()->create([
                        'school_id' => $schoolId,
                        'class_group_id' => $classGroup?->id,
                        'nis' => $nis,
                        'name' => $name,
                        'gender' => in_array($row['gender'], ['L', 'P'], true) ? $row['gender'] : null,
                        'nisn' => $row['nisn'] !== '' ? $row['nisn'] : null,
                        'status' => 'active',
                    ]);
                    $created++;
                }
            }
        });

        $this->auditLogger->record(
            action: 'students.imported',
            actor: $actor,
            entityType: 'Student',
            description: "Impor data siswa selesai: {$created} baru, {$updated} diperbarui, {$skipped} dilewati.",
            metadata: ['created' => $created, 'updated' => $updated, 'skipped' => $skipped],
        );

        return ['created' => $created, 'updated' => $updated, 'skipped' => $skipped];
    }

    public function buildTemplateFile(): string
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Template Siswa');
        $sheet->fromArray(
            [
                ['NIS', 'Nama Lengkap', 'Kelas', 'Jenis Kelamin (L/P)', 'NISN'],
                ['2026001', 'Contoh Nama Siswa', 'X-A', 'L', '0081234567'],
                ['2026002', 'Contoh Siswi Dua', 'XI IPA 1', 'P', '0081234568'],
            ],
            null,
            'A1',
        );

        $tmp = tempnam(sys_get_temp_dir(), 'cbt_siswa_').'.xlsx';
        $writer = new Xlsx($spreadsheet);
        $writer->save($tmp);

        return $tmp;
    }
}
