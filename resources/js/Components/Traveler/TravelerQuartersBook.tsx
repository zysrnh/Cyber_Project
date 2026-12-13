import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { BookOpen, Check, Compass, Feather, ScrollText, Shield, Trash2 } from 'lucide-react';
import {
    FantasyGrimoireBook,
    GrimoireBookmarkTab,
} from '@/Components/Admin/FantasyGrimoireBook';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { UiMode } from '@/types/auth';

export interface QuartersProfile {
    name: string;
    email: string;
    divisionLabelId: string;
    divisionLabelEn: string;
    divisionRpgTitle: string;
    guildName: string | null;
    periodName: string | null;
    periodStart: string | null;
    periodEnd: string | null;
}

export interface QuartersClassLine {
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

export interface QuartersProjectTheme {
    id: number;
    title: string;
    category: string;
    difficulty: 'basic' | 'advance' | 'expert';
    weight: number;
    description: string | null;
}

export interface TravelerReportItem {
    id: number;
    reportDate: string;
    reportDateLabel: string;
    type: 'daily' | 'weekly' | 'milestone';
    title: string;
    content: string;
    status: 'submitted' | 'reviewed';
}

type BookSectionId = 'main-quest' | 'reports' | 'profile';

export interface TravelerQuartersBookProps {
    profile: QuartersProfile;
    classLine: QuartersClassLine | null;
    projectThemes: QuartersProjectTheme[];
    mainQuestId: number | null;
    reports: TravelerReportItem[];
    completedQuestsCount: number;
    totalQuestsCount: number;
    earnedQuestXp: number;
    mode: UiMode;
    lang: LandingLang;
}

const THEMES_PER_PAGE = 3;
const REPORTS_PER_PAGE = 3;

export function TravelerQuartersBook({
    profile,
    classLine,
    projectThemes,
    mainQuestId,
    reports,
    completedQuestsCount,
    totalQuestsCount,
    earnedQuestXp,
    mode,
    lang,
}: TravelerQuartersBookProps) {
    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';

    const [section, setSection] = useState<BookSectionId>('main-quest');
    const [themePage, setThemePage] = useState(0);
    const [reportPage, setReportPage] = useState(0);
    const [selectingThemeId, setSelectingThemeId] = useState<number | null>(null);
    const [deletingReportId, setDeletingReportId] = useState<number | null>(null);

    const reportForm = useForm({
        report_date: new Date().toISOString().slice(0, 10),
        type: 'daily' as 'daily' | 'weekly' | 'milestone',
        title: '',
        content: '',
    });

    const activeMainQuest = projectThemes.find((t) => t.id === mainQuestId) ?? null;

    const totalThemePages = Math.max(1, Math.ceil(projectThemes.length / THEMES_PER_PAGE));
    const safeThemePage = Math.min(themePage, totalThemePages - 1);
    const visibleThemes = projectThemes.slice(
        safeThemePage * THEMES_PER_PAGE,
        safeThemePage * THEMES_PER_PAGE + THEMES_PER_PAGE,
    );

    const totalReportPages = Math.max(1, Math.ceil(reports.length / REPORTS_PER_PAGE));
    const safeReportPage = Math.min(reportPage, totalReportPages - 1);
    const visibleReports = reports.slice(
        safeReportPage * REPORTS_PER_PAGE,
        safeReportPage * REPORTS_PER_PAGE + REPORTS_PER_PAGE,
    );

    const handleSelectMainQuest = (themeId: number) => {
        if (selectingThemeId !== null || themeId === mainQuestId) return;
        setSelectingThemeId(themeId);
        router.post(
            '/traveler/main-quest',
            { project_theme_id: themeId },
            {
                preserveScroll: true,
                onFinish: () => setSelectingThemeId(null),
            },
        );
    };

    const handleSubmitReport = (event: React.FormEvent) => {
        event.preventDefault();
        reportForm.post('/traveler/reports', {
            preserveScroll: true,
            onSuccess: () => {
                reportForm.reset('title', 'content');
                setReportPage(0);
            },
        });
    };

    const handleDeleteReport = (reportId: number) => {
        if (deletingReportId !== null) return;
        setDeletingReportId(reportId);
        router.delete(`/traveler/reports/${reportId}`, {
            preserveScroll: true,
            onFinish: () => setDeletingReportId(null),
        });
    };

    const bookmarks: GrimoireBookmarkTab[] = [
        {
            id: 'main-quest',
            label: isEn
                ? isRpg
                    ? 'Main Quest'
                    : 'Main Project'
                : isRpg
                  ? 'Main Quest'
                  : 'Proyek Utama',
            shortLabel: 'Quest',
            icon: <ScrollText className="h-3.5 w-3.5" />,
        },
        {
            id: 'reports',
            label: isEn
                ? isRpg
                    ? 'Journal & Reports'
                    : 'Progress Reports'
                : isRpg
                  ? 'Jurnal & Laporan'
                  : 'Laporan PKL',
            shortLabel: isEn ? 'Logs' : 'Jurnal',
            icon: <Feather className="h-3.5 w-3.5" />,
        },
        {
            id: 'profile',
            label: isEn
                ? isRpg
                    ? 'Traveler Identity'
                    : 'Profile & PKL'
                : isRpg
                  ? 'Identitas & Guild'
                  : 'Profil & PKL',
            shortLabel: 'Profil',
            icon: <BookOpen className="h-3.5 w-3.5" />,
        },
    ];

    const reportTypeLabel = (type: TravelerReportItem['type']) => {
        if (type === 'weekly') return isEn ? 'Weekly' : 'Mingguan';
        if (type === 'milestone') return 'Milestone';
        return isEn ? 'Daily' : 'Harian';
    };

    const divisionTitle = isEn ? profile.divisionLabelEn : profile.divisionLabelId;

    const inkInputClass =
        'w-full bg-transparent border-b border-[#6E4A2E]/65 px-1 py-1.5 font-sans text-[13px] font-medium text-[#1E0F08] placeholder:text-[#6E4A2E]/65 focus:outline-none focus:border-[#7A2A14]';

    // ==================== SECTION 1: MAIN QUEST ====================
    const mainQuestLeftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {isRpg ? 'Kitab Petualang · Misi Utama' : 'Pemilihan Proyek Utama PKL'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08] leading-snug">
                    {isEn ? 'Active Main Quest' : 'Main Quest Aktif'}
                </h2>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {isEn
                        ? 'Select one primary project theme to seal as your main PKL mission.'
                        : 'Pilih satu tema proyek utama untuk disegel sebagai misi besar selama masa PKL.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                {activeMainQuest ? (
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A2A14]">
                                {activeMainQuest.difficulty} · +{activeMainQuest.weight} XP
                            </span>
                            <span className="font-cinzel text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#5C3A24]">
                                {activeMainQuest.category}
                            </span>
                        </div>

                        <h3 className="font-cinzel text-base font-bold text-[#1C0D06] leading-snug">
                            {activeMainQuest.title}
                        </h3>

                        {activeMainQuest.description && (
                            <p className="text-[12.5px] leading-relaxed text-[#3B2112]">
                                {activeMainQuest.description}
                            </p>
                        )}

                        <div className="pt-2 border-t border-[#6E4A2E]/30 flex items-center justify-between text-[11px] text-[#5C3A24]">
                            <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A2A14]">
                                ◆ {isEn ? 'Sealed as Main Quest' : 'Tersegel Sebagai Main Quest'}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="py-4 border-y border-dashed border-[#6E4A2E]/45 text-center space-y-1.5">
                        <p className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                            {isEn ? 'No Main Quest Selected Yet' : 'Belum Memilih Main Quest'}
                        </p>
                        <p className="text-xs italic text-[#5C3A24]">
                            {isEn
                                ? 'Pick one of the project themes on the right page to begin.'
                                : 'Pilih salah satu tema proyek di halaman kanan untuk mulai.'}
                        </p>
                    </div>
                )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#6E4A2E]/35 grid grid-cols-2 gap-3 text-xs">
                <div>
                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                        {isEn ? 'Class Track' : 'Jalur Class'}
                    </p>
                    <p className="mt-0.5 font-cinzel text-sm font-bold text-[#1E0F08]">
                        {classLine?.rankCName ?? '-'}
                    </p>
                </div>
                <div>
                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                        {isEn ? 'Reports Logged' : 'Total Laporan'}
                    </p>
                    <p className="mt-0.5 font-cinzel text-sm font-bold text-[#1E0F08]">
                        {reports.length} {isEn ? 'Entries' : 'Catatan'}
                    </p>
                </div>
            </div>
        </div>
    );

    const mainQuestRightPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <div className="flex items-baseline justify-between gap-2">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                        {isEn ? 'Project Theme Catalog' : 'Katalog Tema Main Quest'}
                    </p>
                    <span className="font-cinzel text-[9.5px] font-semibold text-[#5C3A24]">
                        {projectThemes.length} {isEn ? 'Themes' : 'Tema'}
                    </span>
                </div>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                <div className="space-y-3">
                    {visibleThemes.map((theme) => {
                        const isPicked = theme.id === mainQuestId;
                        const isBusy = selectingThemeId === theme.id;

                        return (
                            <div
                                key={theme.id}
                                className={`pb-3 border-b border-[#6E4A2E]/30 last:border-b-0 ${
                                    isPicked ? 'bg-[#7A351E]/[0.06] -mx-2 px-2 py-2 rounded-[3px]' : ''
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] text-[#7A3415]">
                                        {theme.difficulty} · +{theme.weight} XP
                                    </span>
                                    <span className="font-cinzel text-[9px] font-semibold uppercase tracking-[0.08em] text-[#5C3A24]">
                                        {theme.category}
                                    </span>
                                </div>

                                <h3 className="mt-1 font-cinzel text-[13px] font-bold text-[#1E0F08] leading-snug">
                                    {theme.title}
                                </h3>

                                {theme.description && (
                                    <p className="mt-1 text-[11.5px] leading-snug text-[#462916] line-clamp-2">
                                        {theme.description}
                                    </p>
                                )}

                                <div className="mt-2 flex items-center justify-end">
                                    {isPicked ? (
                                        <span className="inline-flex items-center gap-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A2A14]">
                                            <Check className="h-3 w-3" />
                                            <span>{isEn ? 'Active Main Quest' : 'Main Quest Aktif'}</span>
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleSelectMainQuest(theme.id)}
                                            className="tavern-frame-btn !min-h-[28px] !px-3 !text-[9.5px]"
                                        >
                                            {isBusy
                                                ? '...'
                                                : isEn
                                                  ? 'Select Main Quest'
                                                  : 'Pilih Main Quest'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    // ==================== SECTION 2: LAPORAN / JURNAL ====================
    const reportsLeftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {isRpg ? 'Tulis Catatan Jurnal' : 'Form Laporan Progres'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {isEn ? 'New Progress Report' : 'Buat Laporan Baru'}
                </h2>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/30 to-transparent" />

                <form onSubmit={handleSubmitReport} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label
                                htmlFor="report-date"
                                className="block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]"
                            >
                                {isEn ? 'Date' : 'Tanggal'}
                            </label>
                            <input
                                id="report-date"
                                type="date"
                                required
                                value={reportForm.data.report_date}
                                onChange={(e) => reportForm.setData('report_date', e.target.value)}
                                className={inkInputClass}
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="report-type"
                                className="block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]"
                            >
                                {isEn ? 'Type' : 'Jenis'}
                            </label>
                            <select
                                id="report-type"
                                value={reportForm.data.type}
                                onChange={(e) =>
                                    reportForm.setData(
                                        'type',
                                        e.target.value as 'daily' | 'weekly' | 'milestone',
                                    )
                                }
                                className={inkInputClass}
                            >
                                <option value="daily">{isEn ? 'Daily' : 'Harian'}</option>
                                <option value="weekly">{isEn ? 'Weekly' : 'Mingguan'}</option>
                                <option value="milestone">Milestone</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="report-title"
                            className="block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]"
                        >
                            {isEn ? 'Report Title' : 'Judul Laporan'}
                        </label>
                        <input
                            id="report-title"
                            type="text"
                            required
                            maxLength={160}
                            placeholder={
                                isEn
                                    ? 'e.g. Finished login module & API integration'
                                    : 'mis. Menyelesaikan modul login & integrasi API'
                            }
                            value={reportForm.data.title}
                            onChange={(e) => reportForm.setData('title', e.target.value)}
                            className={inkInputClass}
                        />
                        {reportForm.errors.title && (
                            <p className="mt-0.5 text-[11px] font-semibold text-[#9E1B1B]">
                                {reportForm.errors.title}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="report-content"
                            className="block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]"
                        >
                            {isEn ? 'Progress Details & Notes' : 'Detail Progres & Kendala'}
                        </label>
                        <textarea
                            id="report-content"
                            required
                            rows={4}
                            maxLength={2000}
                            placeholder={
                                isEn
                                    ? 'Write what you accomplished, blockers, and next steps...'
                                    : 'Tulis hasil kerja hari ini, kendala yang dihadapi, dan rencana lanjut...'
                            }
                            value={reportForm.data.content}
                            onChange={(e) => reportForm.setData('content', e.target.value)}
                            className={`${inkInputClass} resize-none leading-relaxed`}
                        />
                        {reportForm.errors.content && (
                            <p className="mt-0.5 text-[11px] font-semibold text-[#9E1B1B]">
                                {reportForm.errors.content}
                            </p>
                        )}
                    </div>

                    <div className="pt-1 flex justify-end">
                        <button
                            type="submit"
                            disabled={reportForm.processing}
                            className="tavern-frame-btn !min-h-[34px] !px-4 !text-[10px]"
                        >
                            <Feather className="h-3.5 w-3.5" />
                            <span>
                                {reportForm.processing
                                    ? isEn
                                        ? 'Saving...'
                                        : 'Menyimpan...'
                                    : isEn
                                      ? 'Record Report'
                                      : 'Simpan Laporan'}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    const reportsRightPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <div className="flex items-baseline justify-between gap-2">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                        {isEn ? 'Recorded Journal History' : 'Riwayat Laporan Tercatat'}
                    </p>
                    <span className="font-cinzel text-[9.5px] font-semibold text-[#5C3A24]">
                        {reports.length} {isEn ? 'Total' : 'Laporan'}
                    </span>
                </div>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                {visibleReports.length === 0 ? (
                    <div className="py-10 text-center space-y-1.5">
                        <p className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                            {isEn ? 'Journal Pages Are Blank' : 'Belum Ada Laporan'}
                        </p>
                        <p className="text-xs italic text-[#5C3A24]">
                            {isEn
                                ? 'Write your first daily or weekly progress entry on the left page.'
                                : 'Tulis laporan progres harian atau mingguan pertamamu di halaman kiri.'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {visibleReports.map((report) => (
                            <article
                                key={report.id}
                                className="pb-2.5 border-b border-[#6E4A2E]/30 last:border-b-0"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] text-[#7A3415]">
                                        {reportTypeLabel(report.type)} · {report.reportDateLabel}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={deletingReportId === report.id}
                                        onClick={() => handleDeleteReport(report.id)}
                                        aria-label={isEn ? 'Delete report' : 'Hapus laporan'}
                                        className="text-[#7A351E]/70 hover:text-[#9E1B1B] transition-colors cursor-pointer disabled:opacity-40"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                <h3 className="mt-0.5 font-cinzel text-[12.5px] font-bold text-[#1E0F08] leading-snug">
                                    {report.title}
                                </h3>
                                <p className="mt-1 text-[11.5px] leading-relaxed text-[#3F2414] line-clamp-3">
                                    {report.content}
                                </p>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    // ==================== SECTION 3: PROFIL & GUILD ====================
    const profileLeftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {isRpg ? 'Piagam Identitas Pengelana' : 'Profil & Penempatan PKL'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {profile.name}
                </h2>
                <p className="text-xs italic text-[#5C3A24]">{profile.email}</p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                <div className="space-y-3.5 text-xs">
                    <div>
                        <div className="flex items-center gap-1.5 text-[#7A3415]">
                            <Compass className="h-3.5 w-3.5" />
                            <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em]">
                                {isEn ? 'Active Division' : 'Divisi Aktif'}
                            </span>
                        </div>
                        <p className="mt-0.5 font-cinzel text-sm font-bold text-[#1E0F08]">
                            {divisionTitle}
                        </p>
                        <p className="italic text-[#5C3A24]">{profile.divisionRpgTitle}</p>
                    </div>

                    <div>
                        <div className="flex items-center gap-1.5 text-[#7A3415]">
                            <Shield className="h-3.5 w-3.5" />
                            <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em]">
                                {isRpg ? 'Asal Guild & Periode' : 'Sekolah & Gelombang'}
                            </span>
                        </div>
                        <p className="mt-0.5 font-cinzel text-sm font-bold text-[#1E0F08]">
                            {profile.guildName ?? (isEn ? 'Not assigned' : 'Belum terhubung')}
                        </p>
                        <p className="italic text-[#5C3A24]">
                            {profile.periodName
                                ? `${profile.periodName} (${profile.periodStart ?? '-'} s/d ${profile.periodEnd ?? '-'})`
                                : isEn
                                  ? 'No active period'
                                  : 'Periode belum ditautkan'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="pt-3 border-t border-[#6E4A2E]/35 grid grid-cols-2 gap-3">
                <div>
                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                        {isEn ? 'Quests Done' : 'Quest Tuntas'}
                    </p>
                    <p className="mt-0.5 font-cinzel text-lg font-bold text-[#1E0F08]">
                        {completedQuestsCount}/{totalQuestsCount}
                    </p>
                </div>
                <div>
                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                        {isEn ? 'XP Earned' : 'Perolehan XP'}
                    </p>
                    <p className="mt-0.5 font-cinzel text-lg font-bold text-[#7A2A14]">
                        +{earnedQuestXp} XP
                    </p>
                </div>
            </div>
        </div>
    );

    const profileRightPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                    {isRpg ? 'Segel Class Pengelana' : 'Spesialisasi Keahlian'}
                </p>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                {classLine && (
                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <img
                                src={`/landing/cards/character-${classLine.slug}.webp`}
                                alt={classLine.rankCName}
                                draggable={false}
                                className="h-24 w-20 object-contain object-bottom mix-blend-multiply shrink-0"
                            />
                            <div className="min-w-0">
                                <p className="font-cinzel text-base font-bold uppercase text-[#1E0F08]">
                                    {classLine.rankCName}
                                </p>
                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#7A3415]">
                                    Rank C · {classLine.domainFocus}
                                </p>
                                <p className="mt-1 text-[11.5px] leading-snug text-[#3F2414]">
                                    {isRpg ? classLine.descriptionRpg : classLine.descriptionNormal}
                                </p>
                            </div>
                        </div>

                        <div className="pt-2.5 border-t border-[#6E4A2E]/30">
                            <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                {isEn ? 'Evolution Path' : 'Jalur Evolusi'}
                            </p>
                            <p className="mt-1 font-cinzel text-xs font-bold text-[#241108]">
                                {classLine.rankCName} → {classLine.rankBName} →{' '}
                                {classLine.rankAName} → {classLine.rankSName}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const isThemes = section === 'main-quest';
    const isReports = section === 'reports';

    const leftPage = isThemes
        ? mainQuestLeftPage
        : isReports
          ? reportsLeftPage
          : profileLeftPage;
    const rightPage = isThemes
        ? mainQuestRightPage
        : isReports
          ? reportsRightPage
          : profileRightPage;

    const canPrev = isThemes ? safeThemePage > 0 : isReports ? safeReportPage > 0 : false;
    const canNext = isThemes
        ? safeThemePage < totalThemePages - 1
        : isReports
          ? safeReportPage < totalReportPages - 1
          : false;

    const onPrevPage = isThemes
        ? () => setThemePage((p) => Math.max(0, p - 1))
        : isReports
          ? () => setReportPage((p) => Math.max(0, p - 1))
          : undefined;

    const onNextPage = isThemes
        ? () => setThemePage((p) => Math.min(totalThemePages - 1, p + 1))
        : isReports
          ? () => setReportPage((p) => Math.min(totalReportPages - 1, p + 1))
          : undefined;

    const pageLabel = isThemes
        ? `${isEn ? 'Main Quest Catalog' : 'Katalog Main Quest'} · ${safeThemePage + 1} / ${totalThemePages}`
        : isReports
          ? `${isEn ? 'Journal Entries' : 'Halaman Jurnal'} · ${safeReportPage + 1} / ${totalReportPages}`
          : isEn
            ? 'Traveler Charter'
            : 'Piagam Pengelana';

    return (
        <FantasyGrimoireBook
            leftPage={leftPage}
            rightPage={rightPage}
            pageLabel={pageLabel}
            canPrev={canPrev}
            canNext={canNext}
            onPrevPage={onPrevPage}
            onNextPage={onNextPage}
            bookmarks={bookmarks}
            activeBookmarkId={section}
            onSelectBookmark={(id) => setSection(id as BookSectionId)}
            spreadKey={`${section}-${isThemes ? safeThemePage : isReports ? safeReportPage : 0}`}
        />
    );
}
