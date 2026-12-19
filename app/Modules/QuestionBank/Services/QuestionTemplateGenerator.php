<?php

declare(strict_types=1);

namespace App\Modules\QuestionBank\Services;

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpWord\IOFactory as WordIOFactory;
use PhpOffice\PhpWord\PhpWord;

class QuestionTemplateGenerator
{
    public function generateXlsxTemplate(): string
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Template Soal');
        $sheet->fromArray(
            [
                ['Tipe', 'Pertanyaan', 'Opsi A', 'Opsi B', 'Opsi C', 'Opsi D', 'Opsi E', 'Kunci', 'Bobot', 'Topik', 'Kesulitan'],
                ['pg', 'Ibu kota negara Indonesia adalah...', 'Bandung', 'Jakarta', 'Surabaya', 'Medan', 'Makassar', 'B', 1, 'Wawasan Nusantara', 'easy'],
                ['bs', 'Matahari terbit dari arah timur.', 'Benar', 'Salah', '', '', '', 'T', 1, 'Astronomi Dasar', 'easy'],
                ['isian', 'Hasil dari 12 × 8 adalah...', '', '', '', '', '', '96', 2, 'Aritmetika', 'easy'],
                ['esai', 'Jelaskan tiga manfaat utama energi terbarukan bagi lingkungan!', '', '', '', '', '', 'Rubrik: sebutkan 3 manfaat relevan + penjelasan singkat', 5, 'Energi', 'medium'],
            ],
            null,
            'A1',
        );

        $tmp = tempnam(sys_get_temp_dir(), 'cbt_tpl_soal_').'.xlsx';
        (new Xlsx($spreadsheet))->save($tmp);

        return $tmp;
    }

    public function generateDocxTemplate(): string
    {
        $word = new PhpWord;
        $section = $word->addSection();
        $section->addText('CONTOH FORMAT SOAL WORD (.docx) — CBT SEKOLAH', ['bold' => true, 'size' => 14]);
        $section->addText('Aturan singkat: beri nomor soal (1., 2., ...), pilihan A–E, dan baris "Kunci: ..." agar mudah diperiksa.');
        $section->addTextBreak(1);

        $section->addText('1. Besaran pokok dalam Sistem Internasional (SI) di bawah ini adalah...');
        $section->addText('A. Kecepatan');
        $section->addText('B. Percepatan');
        $section->addText('C. Panjang');
        $section->addText('D. Gaya');
        $section->addText('Kunci: C');
        $section->addTextBreak(1);

        $section->addText('2. Jelaskan perbedaan antara sel hewan dan sel tumbuhan!');
        $section->addText('Tipe: Esai');
        $section->addText('Bobot: 5');

        $tmp = tempnam(sys_get_temp_dir(), 'cbt_tpl_soal_').'.docx';
        WordIOFactory::createWriter($word, 'Word2007')->save($tmp);

        return $tmp;
    }
}
