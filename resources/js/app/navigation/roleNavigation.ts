import type { ComponentType } from "react";
import {
    cilBook,
    cilCalendar,
    cilChartPie,
    cilCheckCircle,
    cilClipboard,
    cilCloudUpload,
    cilFolderOpen,
    cilGroup,
    cilInfo,
    cilHistory,
    cilHome,
    cilInstitution,
    cilLayers,
    cilList,
    cilNotes,
    cilPeople,
    cilSchool,
    cilSettings,
    cilShieldAlt,
    cilTask,
    cilUser,
} from "@coreui/icons";

export type UserRole =
    "admin" | "operator" | "teacher" | "proctor" | "principal" | "student";

export interface NavEntry {
    label: string;
    href?: string;
    icon?: string[];
    sectionTitle?: boolean;
    children?: NavEntry[];
}

export interface SharedAuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    role_label: string;
    nip?: string | null;
    nis?: string | null;
    class_group_name?: string | null;
}

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
    admin: "Administrator Sekolah",
    operator: "Operator Sekolah",
    teacher: "Guru",
    proctor: "Pengawas Ujian",
    principal: "Kepala Sekolah",
    student: "Siswa",
};

export function getNavigationForRole(role: UserRole): NavEntry[] {
    if (role === "admin" || role === "operator") {
        return [
            { label: "Beranda", href: "/dashboard", icon: cilHome },
            { label: "Data Sekolah", sectionTitle: true },
            {
                label: "Pengaturan Sekolah",
                href: "/admin/school",
                icon: cilInstitution,
            },
            {
                label: "Tahun Ajaran",
                href: "/admin/academic-years",
                icon: cilCalendar,
            },
            {
                label: "Kelas & Rombel",
                href: "/admin/classes",
                icon: cilLayers,
            },
            {
                label: "Mata Pelajaran",
                href: "/admin/subjects",
                icon: cilBook,
            },
            { label: "Ruang Ujian", href: "/admin/rooms", icon: cilSchool },
            { label: "Data Siswa", href: "/admin/students", icon: cilPeople },
            {
                label: "Guru & Staf",
                href: "/admin/teachers",
                icon: cilGroup,
            },
            { label: "Persiapan & Pelaksanaan", sectionTitle: true },
            { label: "Bank Soal", href: "/questions", icon: cilFolderOpen },
            {
                label: "Impor Soal",
                href: "/question-imports",
                icon: cilCloudUpload,
            },
            { label: "Ujian & Jadwal", href: "/exams", icon: cilNotes },
            { label: "Pengawasan", href: "/proctoring", icon: cilShieldAlt },
            { label: "Penilaian & Laporan", sectionTitle: true },
            {
                label: "Koreksi Jawaban",
                href: "/grading",
                icon: cilCheckCircle,
            },
            { label: "Nilai & Laporan", href: "/reports", icon: cilChartPie },
            ...(role === "admin"
                ? [
                      { label: "Sistem", sectionTitle: true },
                      {
                          label: "Riwayat Aktivitas",
                          href: "/admin/audit-logs",
                          icon: cilHistory,
                      },
                      {
                          label: "Kesiapan Sistem",
                          href: "/admin/readiness",
                          icon: cilSettings,
                      },
                  ]
                : []),
            { label: "Panduan", href: "/help", icon: cilInfo },
        ];
    }

    if (role === "teacher") {
        return [
            { label: "Beranda", href: "/dashboard", icon: cilHome },
            { label: "Persiapan Soal", sectionTitle: true },
            {
                label: "Bank Soal Saya",
                href: "/questions",
                icon: cilFolderOpen,
            },
            {
                label: "Impor Soal",
                href: "/question-imports",
                icon: cilCloudUpload,
            },
            { label: "Ujian & Nilai", sectionTitle: true },
            { label: "Ujian Saya", href: "/exams", icon: cilNotes },
            {
                label: "Koreksi Jawaban",
                href: "/grading",
                icon: cilCheckCircle,
            },
            {
                label: "Nilai & Laporan",
                href: "/reports",
                icon: cilChartPie,
            },
            { label: "Bantuan", href: "/help", icon: cilInfo },
        ];
    }

    if (role === "proctor") {
        return [
            { label: "Beranda Pengawas", href: "/dashboard", icon: cilHome },
            { label: "Pengawasan", sectionTitle: true },
            {
                label: "Sesi yang Ditugaskan",
                href: "/proctoring",
                icon: cilShieldAlt,
            },
            {
                label: "Catatan Kejadian",
                href: "/proctoring/incidents",
                icon: cilClipboard,
            },
            { label: "Bantuan", href: "/help", icon: cilInfo },
        ];
    }

    if (role === "principal") {
        return [
            { label: "Beranda Pimpinan", href: "/dashboard", icon: cilHome },
            { label: "Laporan", sectionTitle: true },
            {
                label: "Rekap Nilai & Laporan",
                href: "/reports",
                icon: cilChartPie,
            },
            { label: "Jadwal Ujian", href: "/exams", icon: cilList },
            { label: "Panduan", href: "/help", icon: cilInfo },
        ];
    }

    return [
        { label: "Ujian Saya", href: "/student", icon: cilTask },
        { label: "Profil", href: "/student", icon: cilUser },
    ];
}

export type IconComponent = ComponentType<{ className?: string }>;
