import React, { useEffect, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Compass,
    Feather,
    ImagePlus,
    ScrollText,
    Shield,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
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
    imageUrl?: string | null;
    status: 'submitted' | 'reviewed';
}

type BookSectionId = 'main-quest' | 'reports' | 'profile';

export interface TravelerQuartersBookProps {
    profile: QuartersProfile;
    classLine: QuartersClassLine | null;
    projectThemes: QuartersProjectTheme[];
    mainQuestId: number | null;
    mainQuestTitle?: string | null;
    reports: TravelerReportItem[];
    completedQuestsCount: number;
    totalQuestsCount: number;
    earnedQuestXp: number;
    mode: UiMode;
    lang: LandingLang;
}

const REPORTS_PER_PAGE = 3;

export function TravelerQuartersBook({
    profile,
    classLine,
    projectThemes,
    mainQuestId,
    mainQuestTitle = null,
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
    const [reportPage, setReportPage] = useState(0);
    const [deletingReportId, setDeletingReportId] = useState<number | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);
    const [selectedReport, setSelectedReport] = useState<TravelerReportItem | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const reportForm = useForm<{
        report_date: string;
        type: 'daily' | 'weekly' | 'milestone';
        title: string;
        content: string;
        image: File | null;
    }>({
        report_date: new Date().toISOString().slice(0, 10),
        type: 'daily',
        title: '',
        content: '',
        image: null,
    });

    useEffect(() => {
        return () => {
            if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        };
    }, [imagePreviewUrl]);

    const activeMainQuest = projectThemes.find((t) => t.id === mainQuestId) ?? null;

    const totalReportPages = Math.max(1, Math.ceil(reports.length / REPORTS_PER_PAGE));
    const safeReportPage = Math.min(reportPage, totalReportPages - 1);
    const visibleReports = reports.slice(
        safeReportPage * REPORTS_PER_PAGE,
        safeReportPage * REPORTS_PER_PAGE + REPORTS_PER_PAGE,
    );

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        reportForm.setData('image', file);
        setImagePreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const clearSelectedImage = () => {
        if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
        setImagePreviewUrl(null);
        reportForm.setData('image', null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmitReport = (event: React.FormEvent) => {
        event.preventDefault();
        reportForm.post('/traveler/reports', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reportForm.reset('title', 'content', 'image');
                clearSelectedImage();
                setReportPage(0);
            },
        });
    };

    const handleDeleteReport = (reportId: number) => {
        if (deletingReportId !== null) return;
        setDeletingReportId(reportId);
        router.delete(`/traveler/reports/${reportId}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (selectedReport?.id === reportId) {
                    setSelectedReport(null);
                }
            },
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
                            {mainQuestTitle || activeMainQuest.title}
                        </h3>

                        {mainQuestTitle && (
                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#6E4A2E]">
                                {isEn ? 'Theme' : 'Tema'}: {activeMainQuest.title}
                            </p>
                        )}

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
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                    {isRpg ? 'Panduan & Progres Misi' : 'Tahapan Pengerjaan Proyek'}
                </p>
                <h3 className="mt-1 font-cinzel text-base font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {isEn ? 'Mission Milestones' : 'Alur Penyelesaian'}
                </h3>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                <ol className="space-y-2.5 text-[12px] text-[#2B170D]">
                    <li className="flex items-start gap-2">
                        <span className="font-cinzel text-[10px] font-bold text-[#7A351E] mt-0.5">
                            I.
                        </span>
                        <span>
                            {isEn
                                ? 'Break down your assigned Main Quest into weekly milestones with your Trainer & Quest Master.'
                                : 'Pecah Main Quest menjadi target mingguan bersama Trainer & Quest Master.'}
                        </span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="font-cinzel text-[10px] font-bold text-[#7A351E] mt-0.5">
                            II.
                        </span>
                        <span>
                            {isEn
                                ? 'Complete Daily & Weekly Quests on the Wall Quest Board to earn XP.'
                                : 'Kerjakan Quest Harian & Mingguan di Papan Quest untuk mengumpulkan XP.'}
                        </span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="font-cinzel text-[10px] font-bold text-[#7A351E] mt-0.5">
                            III.
                        </span>
                        <span>
                            {isEn
                                ? 'Record daily & weekly progress logs inside the Journal & Reports bookmark.'
                                : 'Catat progres harian & mingguanmu pada tab Jurnal & Laporan di buku ini.'}
                        </span>
                    </li>
                </ol>
            </div>

            <div className="mt-4 pt-3 border-t border-[#6E4A2E]/35 flex items-center justify-between gap-2">
                <div>
                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                        {isEn ? 'Total Progress' : 'Ringkasan Progres'}
                    </p>
                    <p className="mt-0.5 font-cinzel text-xs font-bold text-[#1E0F08]">
                        {completedQuestsCount}/{totalQuestsCount}{' '}
                        {isEn ? 'Quests' : 'Quest'} · +{earnedQuestXp} XP
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setSection('reports')}
                    className="tavern-frame-btn !min-h-[30px] !px-3 !text-[9.5px]"
                >
                    <Sparkles className="h-3 w-3" />
                    <span>{isEn ? 'Write Report' : 'Tulis Laporan'}</span>
                </button>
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
                            rows={3}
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

                    {/* Optional Proof Image Upload */}
                    <div className="space-y-1.5">
                        <input
                            ref={fileInputRef}
                            id="report-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="sr-only"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                                htmlFor="report-image"
                                className="inline-flex items-center gap-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#7A3415] hover:text-[#3A1207] cursor-pointer transition-colors"
                            >
                                <ImagePlus className="h-3.5 w-3.5" />
                                <span>
                                    {imagePreviewUrl
                                        ? isEn
                                            ? 'Change Proof Image'
                                            : 'Ganti Gambar Bukti'
                                        : isEn
                                          ? 'Attach Proof Image (Optional)'
                                          : 'Lampirkan Gambar Bukti (Opsional)'}
                                </span>
                            </label>
                            {imagePreviewUrl && (
                                <button
                                    type="button"
                                    onClick={clearSelectedImage}
                                    className="inline-flex items-center gap-1 font-cinzel text-[9px] font-bold uppercase tracking-[0.1em] text-[#9E1B1B] hover:underline cursor-pointer"
                                >
                                    <X className="h-3 w-3" />
                                    <span>{isEn ? 'Remove' : 'Hapus'}</span>
                                </button>
                            )}
                        </div>

                        {imagePreviewUrl && (
                            <div className="flex items-center gap-2.5 pt-0.5">
                                <img
                                    src={imagePreviewUrl}
                                    alt="Preview"
                                    className="h-12 w-16 rounded-[3px] border border-[#6E4A2E]/60 object-cover"
                                />
                                <span className="text-[11px] text-[#5C3A24] truncate max-w-[180px]">
                                    {reportForm.data.image?.name}
                                </span>
                            </div>
                        )}
                        {reportForm.errors.image && (
                            <p className="text-[11px] font-semibold text-[#9E1B1B]">
                                {reportForm.errors.image}
                            </p>
                        )}
                    </div>

                    <div className="pt-0.5 flex justify-end">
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
                <div className="flex items-baseline justify-between gap-2 pr-3">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                        {isEn ? 'Recorded Journal History' : 'Riwayat Laporan Tercatat'}
                    </p>
                    <span className="font-cinzel text-[9.5px] font-semibold text-[#5C3A24] shrink-0">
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
                                <button
                                    type="button"
                                    onClick={() => setSelectedReport(report)}
                                    className="mt-0.5 block w-full text-left group cursor-pointer"
                                >
                                    <h3 className="font-cinzel text-[12.5px] font-bold text-[#1E0F08] leading-snug group-hover:text-[#7A351E] transition-colors">
                                        {report.title}
                                    </h3>
                                    <p className="mt-1 text-[11.5px] leading-relaxed text-[#3F2414] line-clamp-2">
                                        {report.content}
                                    </p>
                                </button>
                                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedReport(report)}
                                        className="font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] text-[#7A351E] hover:underline cursor-pointer"
                                    >
                                        {isEn ? 'Read Detail' : 'Baca Detail'}
                                    </button>
                                    {report.imageUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setLightboxImageUrl(report.imageUrl ?? null)}
                                            className="inline-flex items-center gap-2 group cursor-pointer text-left"
                                        >
                                            <img
                                                src={report.imageUrl}
                                                alt={report.title}
                                                className="h-9 w-14 rounded-[3px] border border-[#6E4A2E]/65 object-cover transition-transform group-hover:scale-105"
                                            />
                                            <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.1em] text-[#7A3415] group-hover:underline">
                                                {isEn ? 'View Proof' : 'Lihat Bukti'}
                                            </span>
                                        </button>
                                    )}
                                </div>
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
    const activeReport =
        isReports && selectedReport
            ? (reports.find((r) => r.id === selectedReport.id) ?? null)
            : null;
    const activeReportIndex = activeReport
        ? reports.findIndex((r) => r.id === activeReport.id)
        : -1;

    const reportDetailLeftPage = activeReport ? (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <button
                        type="button"
                        onClick={() => setSelectedReport(null)}
                        className="inline-flex items-center gap-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A351E] hover:text-[#1E0F08] transition-colors cursor-pointer"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{isEn ? 'Back to Journal' : 'Kembali ke Jurnal'}</span>
                    </button>
                    <button
                        type="button"
                        disabled={deletingReportId === activeReport.id}
                        onClick={() => handleDeleteReport(activeReport.id)}
                        aria-label={isEn ? 'Delete report' : 'Hapus laporan'}
                        className="text-[#7A351E]/75 hover:text-[#9E1B1B] transition-colors cursor-pointer disabled:opacity-40"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>

                <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                    {reportTypeLabel(activeReport.type)} · {activeReport.reportDateLabel}
                </p>
                <h2 className="mt-1 font-cinzel text-base xl:text-lg font-bold uppercase tracking-[0.04em] text-[#1E0F08] leading-snug">
                    {activeReport.title}
                </h2>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/45 via-[#6E4A2E]/20 to-transparent" />

                <div>
                    <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-2">
                        {isEn ? 'Attached Proof' : 'Lampiran Bukti'}
                    </p>
                    {activeReport.imageUrl ? (
                        <button
                            type="button"
                            onClick={() => setLightboxImageUrl(activeReport.imageUrl ?? null)}
                            className="group block w-full text-left cursor-pointer"
                        >
                            <img
                                src={activeReport.imageUrl}
                                alt={activeReport.title}
                                className="max-h-44 w-full rounded-[3px] border border-[#6E4A2E]/70 object-cover transition-transform group-hover:scale-[1.01]"
                            />
                            <span className="mt-1.5 inline-block font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] text-[#7A3415] group-hover:underline">
                                {isEn ? 'Click image to enlarge' : 'Klik gambar untuk perbesar'}
                            </span>
                        </button>
                    ) : (
                        <p className="text-[11.5px] italic text-[#5C3A24]">
                            {isEn
                                ? 'No proof image attached to this entry.'
                                : 'Tidak ada lampiran gambar pada catatan ini.'}
                        </p>
                    )}
                </div>
            </div>

            <div className="pt-3 border-t border-[#6E4A2E]/35 flex items-center justify-between text-[10.5px] text-[#5C3A24]">
                <span className="font-cinzel font-bold uppercase tracking-[0.12em] text-[#7A351E]">
                    {isEn
                        ? `Entry #${activeReportIndex + 1} of ${reports.length}`
                        : `Catatan #${activeReportIndex + 1} dari ${reports.length}`}
                </span>
                <span className="font-cinzel text-[9.5px] uppercase tracking-[0.12em]">
                    {activeReport.status}
                </span>
            </div>
        </div>
    ) : null;

    const reportDetailRightPage = activeReport ? (
        <div className="flex h-full flex-col py-1 min-h-0">
            <div className="flex items-baseline justify-between gap-2 pr-3 shrink-0">
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                    {isEn ? 'Full Progress Entry' : 'Isi Lengkap Laporan'}
                </p>
                <span className="font-cinzel text-[9.5px] font-semibold text-[#5C3A24] shrink-0">
                    {activeReportIndex + 1} / {reports.length}
                </span>
            </div>

            <div className="my-2.5 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent shrink-0" />

            <div className="flex-1 min-h-0 overflow-y-auto pr-2">
                <div className="text-[12.5px] leading-[1.7] text-[#2B170D] whitespace-pre-line">
                    {activeReport.content}
                </div>
            </div>
        </div>
    ) : null;

    const leftPage = isThemes
        ? mainQuestLeftPage
        : isReports
          ? (reportDetailLeftPage ?? reportsLeftPage)
          : profileLeftPage;
    const rightPage = isThemes
        ? mainQuestRightPage
        : isReports
          ? (reportDetailRightPage ?? reportsRightPage)
          : profileRightPage;

    const canPrev = activeReport ? true : section !== 'main-quest';
    const canNext = activeReport
        ? activeReportIndex < reports.length - 1
        : section !== 'profile';

    const onPrevPage = () => {
        if (activeReport) {
            if (activeReportIndex > 0) {
                setSelectedReport(reports[activeReportIndex - 1]);
            } else {
                setSelectedReport(null);
            }
            return;
        }
        if (section === 'profile') {
            setSection('reports');
            setReportPage(totalReportPages - 1);
        } else if (section === 'reports') {
            if (safeReportPage > 0) {
                setReportPage((p) => Math.max(0, p - 1));
            } else {
                setSection('main-quest');
            }
        }
    };

    const onNextPage = () => {
        if (activeReport) {
            if (activeReportIndex < reports.length - 1) {
                setSelectedReport(reports[activeReportIndex + 1]);
            }
            return;
        }
        if (section === 'main-quest') {
            setSection('reports');
            setReportPage(0);
        } else if (section === 'reports') {
            if (safeReportPage < totalReportPages - 1) {
                setReportPage((p) => Math.min(totalReportPages - 1, p + 1));
            } else {
                setSection('profile');
            }
        }
    };

    const pageLabel = isThemes
        ? isEn
            ? 'Assigned Main Quest'
            : 'Main Quest Terpilih'
        : isReports
          ? activeReport
              ? `${isEn ? 'Report Detail' : 'Detail Laporan'} · ${activeReportIndex + 1} / ${reports.length}`
              : `${isEn ? 'Journal Entries' : 'Halaman Jurnal'} · ${safeReportPage + 1} / ${totalReportPages}`
          : isEn
            ? 'Traveler Charter'
            : 'Piagam Pengelana';

    return (
        <>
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
                onSelectBookmark={(id) => {
                    setSelectedReport(null);
                    setSection(id as BookSectionId);
                }}
                spreadKey={`${section}-${
                    isReports
                        ? activeReport
                            ? `detail-${activeReport.id}`
                            : safeReportPage
                        : 0
                }`}
            />

            {lightboxImageUrl && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={isEn ? 'Report Proof Image' : 'Gambar Bukti Laporan'}
                    onClick={() => setLightboxImageUrl(null)}
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-[#090402]/88 backdrop-blur-xs p-4 cursor-pointer"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-3xl max-h-[85vh] cursor-default"
                    >
                        <button
                            type="button"
                            onClick={() => setLightboxImageUrl(null)}
                            aria-label={isEn ? 'Close preview' : 'Tutup preview'}
                            className="tavern-frame-icon absolute -top-4 -right-4 z-10"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <img
                            src={lightboxImageUrl}
                            alt=""
                            className="max-h-[82vh] w-auto rounded-[4px] border-2 border-[#C89448]/80 shadow-2xl object-contain"
                        />
                    </div>
                </div>
            )}
        </>
    );
}
