import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    Award,
    Check,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    ExternalLink,
    FileText,
    GraduationCap,
    ImagePlus,
    LayoutDashboard,
    MessageSquare,
    Plus,
    Send,
    Sparkles,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import {
    ClassRankUpModal,
    type RankCode,
} from '@/Components/Traveler/ClassRankUpModal';
import type { TravelerReportItem } from '@/Components/Traveler/TravelerQuartersBook';
import { NdSelect } from '@/Components/ui/NdSelect';
import { MAIN_QUEST_SURVEY_DATASET } from '@/data/mainQuestSurvey';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { DivisionValue } from '@/types/auth';

export type NormalTravelerTabKey = 'overview' | 'tasks' | 'reports' | 'track';

export interface NormalTravelerProfile {
    name: string;
    email: string;
    division: DivisionValue;
    divisionLabelId: string;
    divisionLabelEn: string;
    divisionRpgTitle: string;
    guildName: string | null;
    guildCode: string | null;
    guildCity: string | null;
    periodName: string | null;
    periodDuration: string | null;
    periodStart: string | null;
    periodEnd: string | null;
}

export interface NormalTravelerClassLine {
    id: number;
    lineNumber: number;
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

export interface NormalProjectThemeSummary {
    id: number;
    title: string;
    category: string;
    difficulty: 'basic' | 'advance' | 'expert';
    weight: number;
    description: string | null;
}

export interface NormalQuestItem {
    id: number;
    code: string;
    frequency: 'daily' | 'weekly';
    division: string | null;
    title: string;
    category: string;
    description: string;
    xpReward: number;
    completed: boolean;
    completedAt: string | null;
    notes?: string | null;
    proofRef?: string | null;
    proofImageUrl?: string | null;
}

export interface NormalTravelerProgression {
    totalXp: number;
    level: number;
    levelCap?: number;
    capXp?: number;
    isAtLevelCap?: boolean;
    canRankUp?: boolean;
    nextRank?: 'B' | 'A' | 'S' | null;
    currentLevelXp: number;
    nextLevelXp: number;
    progressPercent: number;
    currentRank: 'C' | 'B' | 'A' | 'S';
    totalCompletedQuests: number;
    totalReports: number;
}

export interface NormalTravelerMentorFeedbackItem {
    id: number;
    trainerName: string;
    message: string;
    createdAt: string;
}

export interface NormalTravelerBossEvaluationItem {
    id: number;
    stage: 'basic' | 'advance' | 'expert';
    stageLabel: string;
    evaluatorName: string;
    scoreProject: number;
    scoreUiux: number;
    scorePresentation: number;
    totalScore: number;
    decision: 'class_upgrade' | 'regular_pass' | 'golden_ticket';
    decisionLabel: string;
    notes: string | null;
    evaluatedAt: string;
}

export interface NormalTravelerDashboardProps {
    profile: NormalTravelerProfile;
    classLine: NormalTravelerClassLine | null;
    projectThemes: NormalProjectThemeSummary[];
    mainQuestId?: number | null;
    mainQuestTitle?: string | null;
    reports: TravelerReportItem[];
    quests: NormalQuestItem[];
    progression: NormalTravelerProgression;
    mentorFeedbacks: NormalTravelerMentorFeedbackItem[];
    bossEvaluations: NormalTravelerBossEvaluationItem[];
    lang: LandingLang;
    initialTab?: NormalTravelerTabKey;
    onTabChange?: (tab: NormalTravelerTabKey) => void;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
}

const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_ID = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
const DAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function TravelerMiniCalendar({
    lang,
    reports,
}: {
    lang: LandingLang;
    reports: TravelerReportItem[];
}) {
    const isEn = lang === 'en';
    const today = useMemo(() => new Date(), []);
    const [viewDate, setViewDate] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1),
    );

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const markedDays = useMemo(() => {
        const set = new Set<number>();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
        reports.forEach((r) => {
            if (r.reportDate?.startsWith(prefix)) {
                const day = Number(r.reportDate.slice(8, 10));
                if (!Number.isNaN(day)) set.add(day);
            }
        });
        return set;
    }, [reports, year, month]);

    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const todayDay = today.getDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDow; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

    return (
        <section className="nd-card">
            <div className="nd-cal-head">
                <span className="nd-cal-month">
                    {(isEn ? MONTHS_EN : MONTHS_ID)[month]} {year}
                </span>
                <div className="nd-cal-nav">
                    <button
                        type="button"
                        aria-label={isEn ? 'Previous month' : 'Bulan sebelumnya'}
                        onClick={() => setViewDate(new Date(year, month - 1, 1))}
                    >
                        <ChevronLeft size={14} />
                    </button>
                    <button
                        type="button"
                        aria-label={isEn ? 'Next month' : 'Bulan berikutnya'}
                        onClick={() => setViewDate(new Date(year, month + 1, 1))}
                    >
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            <div className="nd-cal-grid">
                {(isEn ? DAYS_EN : DAYS_ID).map((dow) => (
                    <span key={dow} className="nd-cal-dow">
                        {dow}
                    </span>
                ))}
                {cells.map((day, idx) =>
                    day === null ? (
                        <span key={`empty-${idx}`} />
                    ) : (
                        <span
                            key={day}
                            className={`nd-cal-day ${
                                isCurrentMonth && day === todayDay ? 'nd-cal-day--today' : ''
                            } ${markedDays.has(day) ? 'nd-cal-day--marked' : ''}`}
                        >
                            {day}
                        </span>
                    ),
                )}
            </div>
        </section>
    );
}

export function NormalTravelerDashboard({
    profile,
    classLine,
    projectThemes,
    mainQuestId = null,
    mainQuestTitle = null,
    reports,
    quests,
    progression,
    mentorFeedbacks,
    bossEvaluations,
    lang,
    initialTab = 'overview',
    onTabChange,
    onChangeLang,
    onToggleMode,
}: NormalTravelerDashboardProps) {
    const isEn = lang === 'en';
    const [activeTab, setActiveTab] = useState<NormalTravelerTabKey>(initialTab);

    useEffect(() => {
        onTabChange?.(activeTab);
    }, [activeTab, onTabChange]);
    const [trackSubTab, setTrackSubTab] = useState<'overview' | 'lineage' | 'account'>('overview');
    const [accountMessage, setAccountMessage] = useState<string | null>(null);
    const [rankingUp, setRankingUp] = useState(false);
    const [rankUpModal, setRankUpModal] = useState<{
        open: boolean;
        previousRank: RankCode;
        newRank: RankCode;
    }>({
        open: false,
        previousRank: 'C',
        newRank: 'B',
    });

    const getRankClassName = (rank: RankCode): string => {
        if (!classLine) return `Rank ${rank}`;
        if (rank === 'S') return classLine.rankSName;
        if (rank === 'A') return classLine.rankAName;
        if (rank === 'B') return classLine.rankBName;
        return classLine.rankCName;
    };

    const handleTriggerRankUp = () => {
        if (rankingUp || !progression.canRankUp) return;
        setRankingUp(true);
        router.post(
            '/traveler/rank-up',
            {},
            {
                preserveScroll: true,
                onFinish: () => setRankingUp(false),
            },
        );
    };

    useEffect(() => {
        if (typeof window === 'undefined' || !classLine) return;
        const order: RankCode[] = ['C', 'B', 'A', 'S'];
        const storageKey = `ct-seen-rank-${profile.email}`;
        const saved = window.localStorage.getItem(storageKey) as RankCode | null;
        const current = progression.currentRank;

        if (saved && order.includes(saved)) {
            if (order.indexOf(current) > order.indexOf(saved)) {
                setRankUpModal({
                    open: true,
                    previousRank: saved,
                    newRank: current,
                });
            }
        }
        window.localStorage.setItem(storageKey, current);
    }, [classLine, profile.email, progression.currentRank]);
    const [searchQuery, setSearchQuery] = useState('');

    const nameForm = useForm({
        name: profile.name,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        nameForm.setData('name', profile.name);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile.name]);

    // Quest / Tasks state
    const [questFrequency, setQuestFrequency] = useState<'daily' | 'weekly'>('daily');
    const [activeQuest, setActiveQuest] = useState<NormalQuestItem | null>(null);
    const [togglingQuestId, setTogglingQuestId] = useState<number | null>(null);
    const [questProofPreviewUrl, setQuestProofPreviewUrl] = useState<string | null>(null);
    const questFileInputRef = useRef<HTMLInputElement | null>(null);

    const questForm = useForm<{
        report_title: string;
        notes: string;
        proof_ref: string;
        proof_image: File | null;
    }>({
        report_title: '',
        notes: '',
        proof_ref: '',
        proof_image: null,
    });

    // Survey state
    const [surveyStep, setSurveyStep] = useState(0);
    const surveyForm = useForm({
        focus: 'company_profile',
        audience: 'public_clients',
        featureStyle: 'showcase_gallery',
        skillGoal: 'ui_clarity',
        workPace: 'creative_exploration',
        projectName: '',
    });

    // Reports state
    const [deletingReportId, setDeletingReportId] = useState<number | null>(null);
    const [reportImagePreviewUrl, setReportImagePreviewUrl] = useState<string | null>(null);
    const [selectedReport, setSelectedReport] = useState<TravelerReportItem | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
    const reportFileInputRef = useRef<HTMLInputElement | null>(null);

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
            if (questProofPreviewUrl) URL.revokeObjectURL(questProofPreviewUrl);
            if (reportImagePreviewUrl) URL.revokeObjectURL(reportImagePreviewUrl);
        };
    }, [questProofPreviewUrl, reportImagePreviewUrl]);

    const divisionTitle = isEn ? profile.divisionLabelEn : profile.divisionLabelId;
    const activeMainQuest = useMemo(
        () => projectThemes.find((t) => t.id === mainQuestId) ?? null,
        [projectThemes, mainQuestId],
    );

    const dailyQuests = useMemo(
        () => quests.filter((q) => q.frequency === 'daily'),
        [quests],
    );
    const weeklyQuests = useMemo(
        () => quests.filter((q) => q.frequency === 'weekly'),
        [quests],
    );
    const visibleQuests = useMemo(() => {
        const base = questFrequency === 'daily' ? dailyQuests : weeklyQuests;
        const q = searchQuery.trim().toLowerCase();
        if (!q) return base;
        return base.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q),
        );
    }, [questFrequency, dailyQuests, weeklyQuests, searchQuery]);

    const filteredReports = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return reports;
        return reports.filter(
            (r) =>
                r.title.toLowerCase().includes(q) ||
                r.content.toLowerCase().includes(q),
        );
    }, [reports, searchQuery]);

    const completedQuestsCount = quests.filter((q) => q.completed).length;

    const navItems: NormalDashboardNavItem<NormalTravelerTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'tasks',
                label: isEn ? 'Tasks & Practice' : 'Tugas & Latihan',
                icon: ClipboardCheck,
                badge: `${completedQuestsCount}/${quests.length}`,
            },
            {
                key: 'reports',
                label: isEn ? 'Progress Reports' : 'Laporan Progres',
                icon: FileText,
                badge: reports.length,
            },
            {
                key: 'track',
                label: isEn ? 'Track & Profile' : 'Jalur & Profil',
                icon: GraduationCap,
            },
        ],
        [isEn, completedQuestsCount, quests.length, reports.length],
    );

    const openQuestModal = (quest: NormalQuestItem) => {
        questForm.setData({
            report_title: quest.title,
            notes: quest.notes ?? '',
            proof_ref: quest.proofRef ?? '',
            proof_image: null,
        });
        questForm.clearErrors();
        if (questProofPreviewUrl) {
            URL.revokeObjectURL(questProofPreviewUrl);
            setQuestProofPreviewUrl(null);
        }
        if (questFileInputRef.current) questFileInputRef.current.value = '';
        setActiveQuest(quest);
    };

    const closeQuestModal = () => {
        if (questProofPreviewUrl) {
            URL.revokeObjectURL(questProofPreviewUrl);
            setQuestProofPreviewUrl(null);
        }
        setActiveQuest(null);
    };

    const handleSubmitQuestProof = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeQuest || questForm.processing) return;
        questForm.post(`/traveler/quests/${activeQuest.id}/toggle`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => closeQuestModal(),
        });
    };

    const handleQuickToggleQuest = (questId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        if (togglingQuestId !== null) return;
        setTogglingQuestId(questId);
        router.post(
            `/traveler/quests/${questId}/toggle`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingQuestId(null),
            },
        );
    };

    const handleSubmitSurvey = (e: React.FormEvent) => {
        e.preventDefault();
        if (surveyForm.data.projectName.trim().length < 3) return;
        surveyForm.post('/traveler/main-quest-survey', {
            preserveScroll: true,
        });
    };

    const handleReportImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (reportImagePreviewUrl) URL.revokeObjectURL(reportImagePreviewUrl);
        reportForm.setData('image', file);
        setReportImagePreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const clearReportImage = () => {
        if (reportImagePreviewUrl) URL.revokeObjectURL(reportImagePreviewUrl);
        setReportImagePreviewUrl(null);
        reportForm.setData('image', null);
        if (reportFileInputRef.current) reportFileInputRef.current.value = '';
    };

    const handleSubmitReport = (e: React.FormEvent) => {
        e.preventDefault();
        reportForm.post('/traveler/reports', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reportForm.reset('title', 'content', 'image');
                clearReportImage();
            },
        });
    };

    const handleDeleteReport = (reportId: number) => {
        if (deletingReportId !== null) return;
        setDeletingReportId(reportId);
        router.delete(`/traveler/reports/${reportId}`, {
            preserveScroll: true,
            onSuccess: () => {
                if (selectedReport?.id === reportId) setSelectedReport(null);
            },
            onFinish: () => setDeletingReportId(null),
        });
    };

    const activeNavTitle =
        navItems.find((item) => item.key === activeTab)?.label ??
        (isEn ? 'Overview' : 'Ringkasan');

    // Donut geometry for progression
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (progression.progressPercent / 100) * donutCirc;

    // Right rail on Overview
    const overviewRightRail = (
        <>
            <TravelerMiniCalendar lang={lang} reports={reports} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">
                            {isEn ? 'Mentor Feedback' : 'Ulasan Mentor'}
                        </h3>
                        <p className="nd-card-sub">
                            {isEn ? 'Latest guidance notes' : 'Catatan bimbingan terbaru'}
                        </p>
                    </div>
                    <span className="nd-badge nd-badge--accent">{mentorFeedbacks.length}</span>
                </div>

                {mentorFeedbacks.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn
                            ? 'No mentor feedback yet.'
                            : 'Belum ada ulasan dari mentor.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {mentorFeedbacks.slice(0, 4).map((fb) => (
                            <div key={fb.id} className="nd-rail-item cursor-default">
                                <span className="nd-rail-icon">
                                    <MessageSquare size={16} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{fb.trainerName}</p>
                                    <p className="nd-rail-meta">{fb.message}</p>
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );

    const currentSurveyQ = MAIN_QUEST_SURVEY_DATASET[surveyStep];
    const isLastSurveyStep = surveyStep === MAIN_QUEST_SURVEY_DATASET.length - 1;

    const modalsNode = (
        <>
            {/* ==================== QUEST PROOF MODAL ==================== */}
            {activeQuest && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#050C1F]/60 backdrop-blur-[2px] p-4"
                    onClick={closeQuestModal}
                >
                    <div
                        className="nd-card w-full max-w-lg space-y-4 max-h-[88dvh] overflow-y-auto shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                    {activeQuest.category} · +{activeQuest.xpReward} XP
                                </span>
                                <h3 className="nd-card-title mt-0.5">{activeQuest.title}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={closeQuestModal}
                                aria-label="Close"
                                className="nd-icon-btn"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                            {activeQuest.description}
                        </p>

                        <form onSubmit={handleSubmitQuestProof} className="space-y-3">
                            <div>
                                <label htmlFor="nq-title" className="nd-label">
                                    {isEn ? 'Proof Title' : 'Judul Bukti'}
                                </label>
                                <input
                                    id="nq-title"
                                    required
                                    value={questForm.data.report_title}
                                    onChange={(e) =>
                                        questForm.setData('report_title', e.target.value)
                                    }
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="nq-notes" className="nd-label">
                                    {isEn ? 'Notes' : 'Catatan Pengerjaan'}
                                </label>
                                <textarea
                                    id="nq-notes"
                                    rows={3}
                                    value={questForm.data.notes}
                                    onChange={(e) => questForm.setData('notes', e.target.value)}
                                    placeholder={
                                        isEn
                                            ? 'Summary of what you completed...'
                                            : 'Ringkasan hasil pengerjaan...'
                                    }
                                    className="nd-input py-2 h-auto resize-y"
                                />
                            </div>
                            <div>
                                <label htmlFor="nq-ref" className="nd-label">
                                    {isEn ? 'Reference Link (Optional)' : 'Tautan Bukti (Opsional)'}
                                </label>
                                <input
                                    id="nq-ref"
                                    value={questForm.data.proof_ref}
                                    onChange={(e) =>
                                        questForm.setData('proof_ref', e.target.value)
                                    }
                                    placeholder="https://github.com/..."
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label className="nd-label">
                                    {isEn ? 'Proof Screenshot (Optional)' : 'Screenshot Bukti (Opsional)'}
                                </label>
                                <input
                                    ref={questFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] ?? null;
                                        if (questProofPreviewUrl) {
                                            URL.revokeObjectURL(questProofPreviewUrl);
                                        }
                                        questForm.setData('proof_image', file);
                                        setQuestProofPreviewUrl(
                                            file ? URL.createObjectURL(file) : null,
                                        );
                                    }}
                                    className="hidden"
                                />
                                {questProofPreviewUrl || activeQuest.proofImageUrl ? (
                                    <img
                                        src={questProofPreviewUrl ?? activeQuest.proofImageUrl ?? ''}
                                        alt="Proof"
                                        className="w-full max-h-40 object-cover rounded-xl border border-[var(--nd-border)] mb-2"
                                    />
                                ) : null}
                                <button
                                    type="button"
                                    onClick={() => questFileInputRef.current?.click()}
                                    className="nd-btn-ghost w-full justify-center h-9"
                                >
                                    <Upload size={14} />
                                    {isEn ? 'Choose image' : 'Unggah gambar'}
                                </button>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={closeQuestModal}
                                    className="nd-btn-ghost h-10 px-4"
                                >
                                    {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={questForm.processing}
                                    className="nd-btn-primary"
                                >
                                    <CheckCircle2 size={15} />
                                    {questForm.processing
                                        ? isEn
                                            ? 'Submitting...'
                                            : 'Mengirim...'
                                        : activeQuest.completed
                                          ? isEn
                                              ? 'Update Proof'
                                              : 'Perbarui Bukti'
                                          : isEn
                                            ? `Complete (+${activeQuest.xpReward} XP)`
                                            : `Selesaikan (+${activeQuest.xpReward} XP)`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ==================== REPORT DETAIL MODAL ==================== */}
            {selectedReport && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#050C1F]/60 backdrop-blur-[2px] p-4"
                    onClick={() => setSelectedReport(null)}
                >
                    <div
                        className="nd-card w-full max-w-lg space-y-4 max-h-[88dvh] overflow-y-auto shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                    {selectedReport.type} · {selectedReport.reportDateLabel}
                                </span>
                                <h3 className="nd-card-title mt-0.5">{selectedReport.title}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedReport(null)}
                                aria-label="Close"
                                className="nd-icon-btn"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        <p className="text-sm text-[var(--nd-muted)] whitespace-pre-line leading-relaxed">
                            {selectedReport.content}
                        </p>

                        {selectedReport.imageUrl && (
                            <button
                                type="button"
                                onClick={() => setLightboxUrl(selectedReport.imageUrl ?? null)}
                                className="block w-full rounded-xl overflow-hidden border border-[var(--nd-border)] cursor-zoom-in"
                            >
                                <img
                                    src={selectedReport.imageUrl}
                                    alt={selectedReport.title}
                                    className="w-full max-h-64 object-cover"
                                />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* ==================== LIGHTBOX ==================== */}
            {lightboxUrl && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-[#050C1F]/85 backdrop-blur-[3px] p-4"
                    onClick={() => setLightboxUrl(null)}
                >
                    <img
                        src={lightboxUrl}
                        alt="Attachment"
                        className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain"
                    />
                    <a
                        href={lightboxUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="fixed top-4 right-4 nd-btn-ghost"
                    >
                        <ExternalLink size={14} />
                        {isEn ? 'Open original' : 'Buka asli'}
                    </a>
                </div>
            )}
        </>
    );

    return (
        <NormalDashboardShell
            roleLabel={`${isEn ? 'Intern' : 'Siswa PKL'} · ${divisionTitle}`}
            userName={profile.name}
            pageTitle={activeNavTitle}
            navItems={navItems}
            activeKey={activeTab}
            onSelectKey={setActiveTab}
            lang={lang}
            onChangeLang={onChangeLang}
            onToggleMode={onToggleMode}
            onLogout={() => router.post('/logout')}
            searchValue={
                activeTab === 'tasks' || activeTab === 'reports' ? searchQuery : undefined
            }
            onSearchChange={
                activeTab === 'tasks' || activeTab === 'reports'
                    ? setSearchQuery
                    : undefined
            }
            searchPlaceholder={
                activeTab === 'tasks'
                    ? isEn
                        ? 'Search tasks...'
                        : 'Cari tugas...'
                    : isEn
                      ? 'Search reports...'
                      : 'Cari laporan...'
            }
            rightRail={activeTab === 'overview' ? overviewRightRail : undefined}
            modals={modalsNode}
        >
            {/* ==================== TAB: OVERVIEW ==================== */}
            {activeTab === 'overview' && (
                <>
                    <section className="nd-hero-banner">
                        <div className="nd-hero-banner-content">
                            <span className="nd-hero-kicker">
                                {divisionTitle} · {profile.guildName ?? 'CyberLabs'}
                            </span>
                            <h2>
                                {isEn
                                    ? `Keep going, ${profile.name.split(' ')[0]}!`
                                    : `Semangat PKL, ${profile.name.split(' ')[0]}!`}
                            </h2>
                            <p>
                                {mainQuestTitle || activeMainQuest
                                    ? isEn
                                        ? `Active Project: ${mainQuestTitle ?? activeMainQuest?.title}. Log your daily progress and complete tasks consistently.`
                                        : `Proyek Aktif: ${mainQuestTitle ?? activeMainQuest?.title}. Catat progres harian dan selesaikan latihan secara konsisten.`
                                    : isEn
                                      ? 'Complete the 6-step topic questionnaire below to unlock your personalized internship project.'
                                      : 'Isi kuesioner 6 langkah di bawah untuk menentukan topik proyek utama PKL-mu.'}
                            </p>
                            <div className="nd-hero-actions">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('reports')}
                                    className="nd-hero-btn"
                                >
                                    <Plus size={15} />
                                    {isEn ? 'Write Report' : 'Tulis Laporan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('tasks')}
                                    className="nd-hero-btn nd-hero-btn--ghost"
                                >
                                    <ClipboardCheck size={15} />
                                    {isEn ? 'Open Tasks' : 'Buka Tugas'}
                                </button>
                            </div>
                        </div>

                        <svg
                            className="nd-hero-art"
                            viewBox="0 0 140 140"
                            fill="none"
                            aria-hidden="true"
                        >
                            <g className="nd-hero-orbit">
                                <circle
                                    cx="70"
                                    cy="70"
                                    r="56"
                                    stroke="#D0E3FF"
                                    strokeOpacity="0.24"
                                    strokeDasharray="4 6"
                                />
                                <ellipse
                                    cx="70"
                                    cy="70"
                                    rx="60"
                                    ry="24"
                                    transform="rotate(-24 70 70)"
                                    stroke="#7096D1"
                                    strokeOpacity="0.55"
                                    strokeWidth="1.2"
                                />
                                <circle cx="116" cy="46" r="3.5" fill="#7096D1" />
                                <circle cx="24" cy="92" r="2.5" fill="#D0E3FF" />
                            </g>
                            <path
                                className="nd-hero-star"
                                d="M70 40 L76 64 L100 70 L76 76 L70 100 L64 76 L40 70 L64 64 Z"
                                fill="#F9FCFF"
                            />
                        </svg>
                    </section>

                    {/* 4 KPI Cards */}
                    <div className="nd-kpi-grid">
                        {[
                            {
                                label: isEn ? 'Competency Level' : 'Level Progres',
                                value: `Lv.${progression.level}`,
                                hint: `${progression.totalXp} XP · Rank ${progression.currentRank}`,
                            },
                            {
                                label: isEn ? 'Tasks Done' : 'Tugas Selesai',
                                value: `${completedQuestsCount}/${quests.length}`,
                                hint: isEn ? 'Daily & weekly practice' : 'Latihan harian & mingguan',
                            },
                            {
                                label: isEn ? 'Progress Reports' : 'Laporan Progres',
                                value: reports.length,
                                hint: isEn ? 'Submitted logs' : 'Catatan tersimpan',
                            },
                            {
                                label: isEn ? 'Mentor Notes' : 'Ulasan Mentor',
                                value: mentorFeedbacks.length,
                                hint:
                                    bossEvaluations.length > 0
                                        ? `${bossEvaluations.length} ${isEn ? 'evaluations' : 'evaluasi'}`
                                        : isEn
                                          ? 'Guidance messages'
                                          : 'Masukan pembimbing',
                            },
                        ].map((kpi) => (
                            <div key={kpi.label} className="nd-kpi-card">
                                <span className="nd-kpi-label">{kpi.label}</span>
                                <span className="nd-kpi-value">{kpi.value}</span>
                                <span className="nd-kpi-hint">{kpi.hint}</span>
                            </div>
                        ))}
                    </div>

                    {/* Main Project / Topic Survey + Level Progress Ring */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <section className="lg:col-span-7 nd-card space-y-4">
                            {mainQuestId && (mainQuestTitle || activeMainQuest) ? (
                                <>
                                    <div className="nd-card-head">
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                {isEn ? 'Active Internship Project' : 'Proyek Utama PKL'}
                                            </span>
                                            <h3 className="nd-card-title mt-1">
                                                {mainQuestTitle ?? activeMainQuest?.title}
                                            </h3>
                                        </div>
                                        {activeMainQuest && (
                                            <span className="nd-badge nd-badge--accent uppercase">
                                                {activeMainQuest.difficulty}
                                            </span>
                                        )}
                                    </div>
                                    {activeMainQuest && (
                                        <>
                                            <p className="text-xs font-semibold text-[var(--nd-subtle)]">
                                                {activeMainQuest.category} · {isEn ? 'Weight' : 'Bobot'}{' '}
                                                {activeMainQuest.weight}
                                            </p>
                                            {activeMainQuest.description && (
                                                <p className="text-sm text-[var(--nd-muted)] leading-relaxed">
                                                    {activeMainQuest.description}
                                                </p>
                                            )}
                                        </>
                                    )}
                                    <div className="pt-2 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('reports')}
                                            className="nd-btn-primary"
                                        >
                                            <FileText size={14} />
                                            {isEn ? 'Log Project Progress' : 'Catat Progres Proyek'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('track')}
                                            className="nd-btn-ghost h-10 px-4"
                                        >
                                            {isEn ? 'View Competency Track' : 'Lihat Jalur Kompetensi'}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="nd-card-head">
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                {isEn ? 'Project Topic Survey' : 'Kuesioner Topik Proyek'} ·{' '}
                                                {surveyStep + 1}/{MAIN_QUEST_SURVEY_DATASET.length}
                                            </span>
                                            <h3 className="nd-card-title mt-1">
                                                {isEn
                                                    ? currentSurveyQ.questionEn
                                                    : currentSurveyQ.questionId}
                                            </h3>
                                        </div>
                                        <Sparkles size={18} className="text-[var(--nd-accent)] shrink-0" />
                                    </div>

                                    <form onSubmit={handleSubmitSurvey} className="space-y-3">
                                        {currentSurveyQ.type === 'choice' && currentSurveyQ.options ? (
                                            <div className="grid grid-cols-1 gap-2">
                                                {currentSurveyQ.options.map((opt) => {
                                                    const field = currentSurveyQ.id as
                                                        | 'focus'
                                                        | 'audience'
                                                        | 'featureStyle'
                                                        | 'skillGoal'
                                                        | 'workPace';
                                                    const selected = surveyForm.data[field] === opt.value;
                                                    return (
                                                        <button
                                                            key={opt.value}
                                                            type="button"
                                                            onClick={() =>
                                                                surveyForm.setData(field, opt.value)
                                                            }
                                                            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                                                                selected
                                                                    ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)]'
                                                                    : 'border-[var(--nd-border)] bg-[var(--nd-soft)] hover:border-[var(--nd-border-strong)]'
                                                            }`}
                                                        >
                                                            <p className="text-xs font-bold text-[var(--nd-ink)]">
                                                                {isEn ? opt.labelEn : opt.labelId}
                                                            </p>
                                                            {(opt.hintId || opt.hintEn) && (
                                                                <p className="text-[11px] text-[var(--nd-muted)] mt-0.5">
                                                                    {isEn ? opt.hintEn : opt.hintId}
                                                                </p>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div>
                                                <label htmlFor="nd-survey-name" className="nd-label">
                                                    {isEn ? 'Project Title' : 'Nama Proyek'}
                                                </label>
                                                <input
                                                    id="nd-survey-name"
                                                    required
                                                    minLength={3}
                                                    value={surveyForm.data.projectName}
                                                    onChange={(e) =>
                                                        surveyForm.setData('projectName', e.target.value)
                                                    }
                                                    placeholder={
                                                        isEn
                                                            ? currentSurveyQ.placeholderEn
                                                            : currentSurveyQ.placeholderId
                                                    }
                                                    className="nd-input"
                                                />
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between pt-2">
                                            <button
                                                type="button"
                                                disabled={surveyStep === 0}
                                                onClick={() => setSurveyStep((s) => Math.max(0, s - 1))}
                                                className="nd-btn-ghost disabled:opacity-40"
                                            >
                                                <ChevronLeft size={14} />
                                                {isEn ? 'Back' : 'Sebelumnya'}
                                            </button>

                                            {isLastSurveyStep ? (
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        surveyForm.processing ||
                                                        surveyForm.data.projectName.trim().length < 3
                                                    }
                                                    className="nd-btn-primary"
                                                >
                                                    {surveyForm.processing
                                                        ? isEn
                                                            ? 'Assigning...'
                                                            : 'Memproses...'
                                                        : isEn
                                                          ? 'Generate Project'
                                                          : 'Tentukan Proyek'}
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSurveyStep((s) =>
                                                            Math.min(
                                                                MAIN_QUEST_SURVEY_DATASET.length - 1,
                                                                s + 1,
                                                            ),
                                                        )
                                                    }
                                                    className="nd-btn-primary"
                                                >
                                                    {isEn ? 'Next' : 'Lanjut'}
                                                    <ChevronRight size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                </>
                            )}
                        </section>

                        <section className="lg:col-span-5 nd-card flex flex-col justify-between">
                            <div className="nd-card-head">
                                <div>
                                    <h3 className="nd-card-title">
                                        {isEn ? 'Level Progress' : 'Progres Level'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? `Current Stage: Rank ${progression.currentRank}`
                                            : `Tahap Saat Ini: Tingkat ${progression.currentRank}`}
                                    </p>
                                </div>
                                <span className="nd-badge nd-badge--active">
                                    Rank {progression.currentRank}
                                </span>
                            </div>

                            <div className="flex flex-col items-center justify-center py-2">
                                <div className="relative h-32 w-32 grid place-items-center">
                                    <svg
                                        className="h-32 w-32 -rotate-90"
                                        viewBox="0 0 112 112"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            cx="56"
                                            cy="56"
                                            r={donutRadius}
                                            fill="none"
                                            stroke="var(--nd-sky)"
                                            strokeWidth="10"
                                        />
                                        <circle
                                            cx="56"
                                            cy="56"
                                            r={donutRadius}
                                            fill="none"
                                            stroke="var(--nd-accent)"
                                            strokeWidth="10"
                                            strokeLinecap="round"
                                            strokeDasharray={donutCirc}
                                            strokeDashoffset={donutOffset}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-extrabold tracking-tight text-[var(--nd-ink)]">
                                            {progression.progressPercent}%
                                        </span>
                                        <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                            Lv.{progression.level}
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-3 text-center text-xs text-[var(--nd-muted)]">
                                    {progression.isAtLevelCap
                                        ? isEn
                                            ? `Level Cap Reached (Lv.${progression.level} MAX)`
                                            : `XP Penuh · Batas Lv.${progression.level} Tercapai`
                                        : `${progression.currentLevelXp} / ${progression.nextLevelXp} XP ${isEn ? 'to next level' : 'menuju level berikutnya'}`}
                                </p>
                                {progression.canRankUp && progression.nextRank && (
                                    <button
                                        type="button"
                                        disabled={rankingUp}
                                        onClick={handleTriggerRankUp}
                                        className="mt-3 w-full rounded-lg bg-[var(--nd-accent)] px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                    >
                                        {rankingUp
                                            ? '...'
                                            : isEn
                                              ? `Promote to Rank ${progression.nextRank} (${getRankClassName(progression.nextRank)})`
                                              : `Naik Class ke Rank ${progression.nextRank} (${getRankClassName(progression.nextRank)})`}
                                    </button>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Evaluations if any, else Recent Reports */}
                    <section className="nd-card">
                        <div className="nd-card-head">
                            <div>
                                <h3 className="nd-card-title">
                                    {bossEvaluations.length > 0
                                        ? isEn
                                            ? 'Final Evaluations'
                                            : 'Hasil Evaluasi Penilai'
                                        : isEn
                                          ? 'Recent Progress Reports'
                                          : 'Laporan Progres Terbaru'}
                                </h3>
                                <p className="nd-card-sub">
                                    {bossEvaluations.length > 0
                                        ? isEn
                                            ? 'Assessment scores from lead evaluators.'
                                            : 'Nilai proyek, UI/UX, dan presentasi dari penilai.'
                                        : isEn
                                          ? 'Your latest internship logs.'
                                          : 'Catatan aktivitas PKL terakhir kamu.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab('reports')}
                                className="nd-btn-ghost"
                            >
                                {isEn ? 'View all' : 'Lihat semua'}
                            </button>
                        </div>

                        {bossEvaluations.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {bossEvaluations.map((ev) => (
                                    <div key={ev.id} className="nd-subbox space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-[var(--nd-ink)]">
                                                {ev.stageLabel} · {ev.evaluatorName}
                                            </span>
                                            <span className="nd-badge nd-badge--active">
                                                {ev.decisionLabel}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--nd-muted)]">
                                            {isEn ? 'Project' : 'Proyek'}: {ev.scoreProject} · UI/UX:{' '}
                                            {ev.scoreUiux} · {isEn ? 'Presentation' : 'Presentasi'}:{' '}
                                            {ev.scorePresentation} ·{' '}
                                            <strong className="text-[var(--nd-ink)]">
                                                Total {ev.totalScore}
                                            </strong>
                                        </p>
                                        {ev.notes && (
                                            <p className="text-xs text-[var(--nd-subtle)]">{ev.notes}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="nd-table-wrap">
                                <table className="nd-table">
                                    <thead>
                                        <tr>
                                            <th>{isEn ? 'Title' : 'Judul'}</th>
                                            <th>{isEn ? 'Type' : 'Jenis'}</th>
                                            <th>Status</th>
                                            <th className="text-right">
                                                {isEn ? 'Date' : 'Tanggal'}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reports.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="py-8 text-center text-xs text-[var(--nd-muted)]"
                                                >
                                                    {isEn
                                                        ? 'No reports submitted yet.'
                                                        : 'Belum ada laporan yang dikirim.'}
                                                </td>
                                            </tr>
                                        ) : (
                                            reports.slice(0, 5).map((r) => (
                                                <tr key={r.id}>
                                                    <td className="font-semibold text-[var(--nd-ink)]">
                                                        {r.title}
                                                    </td>
                                                    <td className="text-xs text-[var(--nd-muted)] capitalize">
                                                        {r.type}
                                                    </td>
                                                    <td>
                                                        <span
                                                            className={`nd-badge ${
                                                                r.status === 'reviewed'
                                                                    ? 'nd-badge--active'
                                                                    : 'nd-badge--accent'
                                                            }`}
                                                        >
                                                            {r.status === 'reviewed'
                                                                ? isEn
                                                                    ? 'Reviewed'
                                                                    : 'Diulas'
                                                                : isEn
                                                                  ? 'Submitted'
                                                                  : 'Terkirim'}
                                                        </span>
                                                    </td>
                                                    <td className="text-right text-xs text-[var(--nd-subtle)] whitespace-nowrap">
                                                        {r.reportDateLabel}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}

            {/* ==================== TAB: TASKS & PRACTICE ==================== */}
            {activeTab === 'tasks' && (
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="nd-segmented">
                            <button
                                type="button"
                                data-active={questFrequency === 'daily' ? 'true' : 'false'}
                                onClick={() => setQuestFrequency('daily')}
                            >
                                {isEn ? 'Daily Tasks' : 'Tugas Harian'} ({dailyQuests.length})
                            </button>
                            <button
                                type="button"
                                data-active={questFrequency === 'weekly' ? 'true' : 'false'}
                                onClick={() => setQuestFrequency('weekly')}
                            >
                                {isEn ? 'Weekly Targets' : 'Target Mingguan'} ({weeklyQuests.length})
                            </button>
                        </div>

                        <span className="nd-badge nd-badge--accent">
                            {visibleQuests.filter((q) => q.completed).length}/{visibleQuests.length}{' '}
                            {isEn ? 'Completed' : 'Selesai'}
                        </span>
                    </div>

                    {visibleQuests.length === 0 ? (
                        <div className="nd-card py-12 text-center text-xs text-[var(--nd-muted)]">
                            {isEn ? 'No tasks in this category.' : 'Belum ada tugas di kategori ini.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {visibleQuests.map((quest) => (
                                <article
                                    key={quest.id}
                                    onClick={() => openQuestModal(quest)}
                                    className="nd-card cursor-pointer transition-transform hover:-translate-y-0.5 space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                {quest.category} · +{quest.xpReward} XP
                                            </span>
                                            <h3 className="text-[15px] font-extrabold text-[var(--nd-ink)] mt-0.5">
                                                {quest.title}
                                            </h3>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={togglingQuestId === quest.id}
                                            onClick={(e) => handleQuickToggleQuest(quest.id, e)}
                                            aria-label={
                                                quest.completed
                                                    ? isEn
                                                        ? 'Mark incomplete'
                                                        : 'Tandai belum selesai'
                                                    : isEn
                                                      ? 'Mark complete'
                                                      : 'Tandai selesai'
                                            }
                                            className={`nd-icon-btn shrink-0 ${
                                                quest.completed ? 'nd-icon-btn--active' : ''
                                            }`}
                                        >
                                            <Check size={15} />
                                        </button>
                                    </div>

                                    <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                                        {quest.description}
                                    </p>

                                    <div className="flex items-center justify-between pt-1 text-[11px] text-[var(--nd-subtle)]">
                                        <span
                                            className={`nd-badge ${
                                                quest.completed
                                                    ? 'nd-badge--active'
                                                    : 'nd-badge--muted'
                                            }`}
                                        >
                                            {quest.completed
                                                ? isEn
                                                    ? 'Completed'
                                                    : 'Selesai'
                                                : isEn
                                                  ? 'Pending'
                                                  : 'Belum selesai'}
                                        </span>
                                        <span className="font-semibold text-[var(--nd-accent)]">
                                            {isEn ? 'Submit proof →' : 'Kirim bukti →'}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ==================== TAB: PROGRESS REPORTS ==================== */}
            {activeTab === 'reports' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <section className="lg:col-span-5 nd-card space-y-4">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <Send size={16} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Submit Report' : 'Kirim Laporan Progres'}
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Daily log, weekly summary, or milestone'
                                        : 'Catatan harian, mingguan, atau milestone'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmitReport} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="nt-rep-date" className="nd-label">
                                        {isEn ? 'Date' : 'Tanggal'}
                                    </label>
                                    <input
                                        id="nt-rep-date"
                                        type="date"
                                        required
                                        value={reportForm.data.report_date}
                                        onChange={(e) =>
                                            reportForm.setData('report_date', e.target.value)
                                        }
                                        className="nd-input"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="nt-rep-type" className="nd-label">
                                        {isEn ? 'Type' : 'Jenis'}
                                    </label>
                                    <NdSelect
                                        id="nt-rep-type"
                                        value={reportForm.data.type}
                                        onChange={(val) =>
                                            reportForm.setData(
                                                'type',
                                                val as 'daily' | 'weekly' | 'milestone',
                                            )
                                        }
                                        options={[
                                            { value: 'daily', label: isEn ? 'Daily' : 'Harian' },
                                            { value: 'weekly', label: isEn ? 'Weekly' : 'Mingguan' },
                                            { value: 'milestone', label: 'Milestone' },
                                        ]}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="nt-rep-title" className="nd-label">
                                    {isEn ? 'Report Title' : 'Judul Laporan'}
                                </label>
                                <input
                                    id="nt-rep-title"
                                    required
                                    value={reportForm.data.title}
                                    onChange={(e) => reportForm.setData('title', e.target.value)}
                                    placeholder={
                                        isEn
                                            ? 'e.g. Built login form validation'
                                            : 'Misal: Menyelesaikan validasi form login'
                                    }
                                    className="nd-input"
                                />
                            </div>

                            <div>
                                <label htmlFor="nt-rep-content" className="nd-label">
                                    {isEn ? 'Progress Details' : 'Detail Progres'}
                                </label>
                                <textarea
                                    id="nt-rep-content"
                                    required
                                    rows={5}
                                    value={reportForm.data.content}
                                    onChange={(e) => reportForm.setData('content', e.target.value)}
                                    placeholder={
                                        isEn
                                            ? 'Describe what you worked on, blockers, and next steps...'
                                            : 'Tuliskan apa yang dikerjakan, kendala, dan rencana selanjutnya...'
                                    }
                                    className="nd-input py-2.5 h-auto resize-y"
                                />
                            </div>

                            <div>
                                <label className="nd-label">
                                    {isEn ? 'Screenshot (Optional)' : 'Lampiran Gambar (Opsional)'}
                                </label>
                                <input
                                    ref={reportFileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleReportImageChange}
                                    className="hidden"
                                />
                                {reportImagePreviewUrl ? (
                                    <div className="relative rounded-xl overflow-hidden border border-[var(--nd-border)]">
                                        <img
                                            src={reportImagePreviewUrl}
                                            alt="Preview"
                                            className="w-full max-h-40 object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={clearReportImage}
                                            aria-label="Remove image"
                                            className="absolute top-2 right-2 nd-icon-btn"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => reportFileInputRef.current?.click()}
                                        className="nd-btn-ghost w-full justify-center h-10"
                                    >
                                        <ImagePlus size={15} />
                                        {isEn ? 'Attach screenshot' : 'Pilih gambar'}
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={reportForm.processing}
                                className="nd-btn-primary w-full"
                            >
                                {reportForm.processing
                                    ? isEn
                                        ? 'Submitting...'
                                        : 'Mengirim...'
                                    : isEn
                                      ? 'Submit Report'
                                      : 'Kirim Laporan'}
                            </button>
                        </form>
                    </section>

                    <section className="lg:col-span-7 nd-card space-y-4">
                        <div className="nd-card-head">
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Report History' : 'Riwayat Laporan'} ({filteredReports.length})
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Click any report to read full notes.'
                                        : 'Klik laporan untuk membaca detail lengkap.'}
                                </p>
                            </div>
                        </div>

                        {filteredReports.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[var(--nd-muted)]">
                                {isEn ? 'No reports found.' : 'Belum ada laporan progres.'}
                            </p>
                        ) : (
                            <ul className="divide-y divide-[var(--nd-border)]">
                                {filteredReports.map((rep) => (
                                    <li
                                        key={rep.id}
                                        className="py-3.5 flex items-start justify-between gap-3"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setSelectedReport(rep)}
                                            className="text-left min-w-0 flex-1 cursor-pointer group"
                                        >
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold text-sm text-[var(--nd-ink)] group-hover:text-[var(--nd-accent)] transition-colors">
                                                    {rep.title}
                                                </span>
                                                <span
                                                    className={`nd-badge ${
                                                        rep.status === 'reviewed'
                                                            ? 'nd-badge--active'
                                                            : 'nd-badge--accent'
                                                    }`}
                                                >
                                                    {rep.status === 'reviewed'
                                                        ? isEn
                                                            ? 'Reviewed'
                                                            : 'Diulas'
                                                        : isEn
                                                          ? 'Submitted'
                                                          : 'Terkirim'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--nd-muted)] mt-1 line-clamp-2">
                                                {rep.content}
                                            </p>
                                            <p className="text-[11px] text-[var(--nd-subtle)] mt-1 capitalize">
                                                {rep.type} · {rep.reportDateLabel}
                                            </p>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={deletingReportId === rep.id}
                                            onClick={() => handleDeleteReport(rep.id)}
                                            title={isEn ? 'Delete report' : 'Hapus laporan'}
                                            className="nd-icon-btn nd-icon-btn--danger shrink-0"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            )}

            {/* ==================== TAB: TRACK & PROFILE ==================== */}
            {activeTab === 'track' && (
                (() => {
                    const activeRankTitle =
                        progression.currentRank === 'S'
                            ? classLine?.rankSName
                            : progression.currentRank === 'A'
                              ? classLine?.rankAName
                              : progression.currentRank === 'B'
                                ? classLine?.rankBName
                                : classLine?.rankCName;
                    const xpPct = Math.max(0, Math.min(100, progression.progressPercent));
                    const milestones = [
                        {
                            step: '01',
                            title: isEn ? 'Main Project Calibration' : 'Kalibrasi Proyek Utama',
                            hint:
                                mainQuestId !== null
                                    ? isEn
                                        ? 'Theme selected'
                                        : 'Tema dipilih'
                                    : isEn
                                      ? 'Finish initial survey'
                                      : 'Selesaikan survey awal',
                            done: mainQuestId !== null,
                        },
                        {
                            step: '02',
                            title: isEn ? 'First Progress Log' : 'Jurnal Awal',
                            hint:
                                progression.totalReports >= 1
                                    ? isEn
                                        ? `${progression.totalReports} reports`
                                        : `${progression.totalReports} laporan`
                                    : isEn
                                      ? 'Log first report'
                                      : 'Catat laporan pertama',
                            done: progression.totalReports >= 1,
                        },
                        {
                            step: '03',
                            title: isEn ? 'Task Consistency' : 'Konsistensi Tugas',
                            hint: isEn ? '3+ tasks or reports' : 'Min. 3 tugas / laporan',
                            done:
                                progression.totalCompletedQuests >= 3 ||
                                progression.totalReports >= 3,
                        },
                        {
                            step: '04',
                            title: isEn ? 'Final Evaluation' : 'Evaluasi Akhir',
                            hint: isEn ? 'Lv. 3 & 5+ reports' : 'Lv. 3 & 5+ laporan',
                            done:
                                progression.level >= 3 &&
                                progression.totalReports >= 5,
                        },
                    ];
                    const subTabs: Array<{
                        key: 'overview' | 'lineage' | 'account';
                        label: string;
                    }> = [
                        { key: 'overview', label: isEn ? 'Profile & XP' : 'Profil & XP' },
                        { key: 'lineage', label: isEn ? 'Track & Milestones' : 'Jalur & Milestone' },
                        { key: 'account', label: isEn ? 'Account' : 'Akun' },
                    ];

                    return (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Left Column: Character / Student Card matching RPG layout */}
                            <aside className="lg:col-span-4 nd-card flex flex-col items-center text-center space-y-3">
                                <div className="aspect-[3/4] w-full max-w-[230px] overflow-hidden rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)]">
                                    <img
                                        src={`/landing/cards/full/${classLine?.slug ?? 'unknown'}.webp`}
                                        alt={activeRankTitle ?? profile.name}
                                        className="h-full w-full object-cover"
                                        draggable={false}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                                        {divisionTitle}
                                    </p>
                                    <h2 className="text-lg font-extrabold tracking-tight text-[var(--nd-ink)]">
                                        {activeRankTitle ?? '—'}
                                    </h2>
                                    <p className="text-xs font-medium text-[var(--nd-muted)]">
                                        {profile.name}
                                    </p>
                                    <div className="pt-1">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nd-border)] bg-[var(--nd-sky)] px-3 py-1 text-[11px] font-bold text-[var(--nd-accent)]">
                                            <Award size={12} />
                                            <span>
                                                Lv. {progression.level} · Rank {progression.currentRank}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            </aside>

                            {/* Right Column: Tabbed Profile Hub mirroring RPG scroll */}
                            <section className="lg:col-span-8 nd-card space-y-5">
                                <div className="flex flex-wrap gap-2 border-b border-[var(--nd-border)] pb-3">
                                    {subTabs.map((t) => {
                                        const active = trackSubTab === t.key;
                                        return (
                                            <button
                                                key={t.key}
                                                type="button"
                                                onClick={() => {
                                                    setTrackSubTab(t.key);
                                                    setAccountMessage(null);
                                                }}
                                                className={`scroll-subtab-btn rounded-lg border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                                                    active
                                                        ? 'border-[var(--nd-accent)] bg-[var(--nd-accent)] text-white'
                                                        : 'border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-ink)] hover:bg-[var(--nd-sky)]'
                                                }`}
                                            >
                                                {t.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {trackSubTab === 'overview' && (
                                    <div key="nd-track-overview" className="scene-card-enter space-y-5">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                                                {isEn ? 'Student Profile' : 'Identitas Siswa'}
                                            </p>
                                            <h3 className="mt-0.5 text-xl font-extrabold text-[var(--nd-ink)] break-words">
                                                {profile.name}
                                            </h3>
                                            <p className="text-xs text-[var(--nd-muted)] break-all">
                                                {profile.email}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {[
                                                {
                                                    label: isEn ? 'School' : 'Sekolah',
                                                    value: profile.guildName
                                                        ? `${profile.guildName}${profile.guildCity ? ` (${profile.guildCity})` : ''}`
                                                        : isEn
                                                          ? 'Unassigned'
                                                          : 'Belum ditentukan',
                                                },
                                                {
                                                    label: isEn ? 'Period' : 'Periode PKL',
                                                    value:
                                                        profile.periodName ??
                                                        (isEn ? 'Unassigned' : 'Belum ditentukan'),
                                                },
                                                {
                                                    label: isEn ? 'Division' : 'Divisi',
                                                    value: divisionTitle,
                                                },
                                                {
                                                    label: isEn ? 'Active Track' : 'Class Aktif',
                                                    value: `${activeRankTitle ?? '—'} · Rank ${progression.currentRank}`,
                                                },
                                            ].map((row) => (
                                                <div
                                                    key={row.label}
                                                    className="min-w-0 scroll-card-lift rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3.5 py-2.5"
                                                >
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-muted)]">
                                                        {row.label}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-bold text-[var(--nd-ink)] break-words">
                                                        {row.value}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] p-4 space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-[var(--nd-ink)]">
                                                    Lv. {progression.level}
                                                    {progression.levelCap ? `/${progression.levelCap}` : ''} · {xpPct}%
                                                    {progression.isAtLevelCap ? ' MAX' : ''}
                                                </span>
                                                <span className="text-xs font-bold text-[var(--nd-muted)]">
                                                    {progression.currentLevelXp} / {progression.nextLevelXp} XP
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full border border-[var(--nd-border)] bg-[var(--nd-card)]">
                                                <div
                                                    key={`nd-xp-${trackSubTab}-${xpPct}`}
                                                    className="xp-bar-fill h-full bg-[var(--nd-accent)]"
                                                    style={{ width: `${xpPct}%` }}
                                                />
                                            </div>
                                            {progression.canRankUp && progression.nextRank && (
                                                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--nd-accent)]/40 bg-[var(--nd-sky)] px-3.5 py-2.5">
                                                    <span className="text-xs font-semibold text-[var(--nd-ink)]">
                                                        {isEn
                                                            ? `EXP Full! Promote to ${getRankClassName(progression.nextRank)} to unlock higher levels.`
                                                            : `EXP Penuh! Naik ke ${getRankClassName(progression.nextRank)} untuk lanjut ke Lv. ${progression.level + 1}.`}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        disabled={rankingUp}
                                                        onClick={handleTriggerRankUp}
                                                        className="rounded-lg bg-[var(--nd-accent)] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                                    >
                                                        {rankingUp
                                                            ? '...'
                                                            : isEn
                                                              ? `Promote → Rank ${progression.nextRank}`
                                                              : `Naik Class → Rank ${progression.nextRank}`}
                                                    </button>
                                                </div>
                                            )}
                                            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                                                <div>
                                                    <p className="text-base font-extrabold text-[var(--nd-ink)]">
                                                        {progression.totalXp}
                                                    </p>
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--nd-muted)]">
                                                        Total XP
                                                    </p>
                                                </div>
                                                <div className="border-x border-[var(--nd-border)]">
                                                    <p className="text-base font-extrabold text-[var(--nd-ink)]">
                                                        {progression.totalCompletedQuests}
                                                    </p>
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--nd-muted)]">
                                                        {isEn ? 'Tasks' : 'Tugas'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-base font-extrabold text-[var(--nd-ink)]">
                                                        {progression.totalReports}
                                                    </p>
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--nd-muted)]">
                                                        {isEn ? 'Reports' : 'Laporan'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {trackSubTab === 'lineage' && (
                                    <div key="nd-track-lineage" className="scene-card-enter space-y-5">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                                                    {isEn ? 'Competency Track' : 'Jalur Kompetensi'}
                                                </p>
                                                <h3 className="mt-0.5 text-xl font-extrabold text-[var(--nd-ink)]">
                                                    {classLine ? `${classLine.rankCName} Lineage` : '—'}
                                                </h3>
                                            </div>
                                            {classLine && progression.canRankUp && progression.nextRank && (
                                                <button
                                                    type="button"
                                                    disabled={rankingUp}
                                                    onClick={handleTriggerRankUp}
                                                    className="shrink-0 rounded-lg bg-[var(--nd-accent)] px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                                >
                                                    {rankingUp
                                                        ? '...'
                                                        : isEn
                                                          ? `Promote → Rank ${progression.nextRank}`
                                                          : `Naik Class → Rank ${progression.nextRank}`}
                                                </button>
                                            )}
                                        </div>
                                        {classLine && (
                                            <p className="-mt-3 text-xs text-[var(--nd-muted)] leading-relaxed">
                                                {classLine.descriptionNormal}
                                            </p>
                                        )}

                                        {classLine && (
                                            <div className="grid grid-cols-2 gap-3">
                                                {(
                                                    [
                                                        { rank: 'C', name: classLine.rankCName },
                                                        { rank: 'B', name: classLine.rankBName },
                                                        { rank: 'A', name: classLine.rankAName },
                                                        { rank: 'S', name: classLine.rankSName },
                                                    ] as const
                                                ).map((tier) => {
                                                    const active = progression.currentRank === tier.rank;
                                                    return (
                                                        <div
                                                            key={tier.rank}
                                                            className={`min-w-0 scroll-card-lift rounded-xl border p-3 text-center ${
                                                                active
                                                                    ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)]'
                                                                    : 'border-[var(--nd-border)] bg-[var(--nd-soft)]'
                                                            }`}
                                                        >
                                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                                Rank {tier.rank}
                                                            </span>
                                                            <p className="mt-1 break-words text-sm font-extrabold text-[var(--nd-ink)]">
                                                                {tier.name}
                                                            </p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="space-y-2.5">
                                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                                                {isEn ? 'Progress Milestones' : 'Milestone Progres'}
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {milestones.map((m) => (
                                                    <div
                                                        key={m.step}
                                                        className={`scroll-card-lift flex items-start gap-2.5 rounded-xl border p-3 ${
                                                            m.done
                                                                ? 'border-emerald-500/40 bg-emerald-500/10'
                                                                : 'border-[var(--nd-border)] bg-[var(--nd-soft)]'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                                                                m.done
                                                                    ? 'bg-emerald-600 text-white'
                                                                    : 'border border-[var(--nd-border)] text-[var(--nd-muted)]'
                                                            }`}
                                                        >
                                                            {m.done ? <Check size={12} /> : m.step}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-bold text-[var(--nd-ink)]">
                                                                {m.title}
                                                            </p>
                                                            <p className="text-[11px] text-[var(--nd-muted)]">
                                                                {m.hint}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {trackSubTab === 'account' && (
                                    <div key="nd-track-account" className="scene-card-enter space-y-5">
                                        {accountMessage && (
                                            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                                {accountMessage}
                                            </div>
                                        )}

                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                setAccountMessage(null);
                                                nameForm.patch('/profile/name', {
                                                    preserveScroll: true,
                                                    onSuccess: () => {
                                                        setAccountMessage(
                                                            isEn
                                                                ? 'Name updated successfully.'
                                                                : 'Nama berhasil diperbarui.',
                                                        );
                                                    },
                                                });
                                            }}
                                            className="space-y-3 border-b border-[var(--nd-border)] pb-5"
                                        >
                                            <div>
                                                <h3 className="text-sm font-extrabold text-[var(--nd-ink)]">
                                                    {isEn ? 'Change Display Name' : 'Ganti Nama / Username'}
                                                </h3>
                                                <p className="text-xs text-[var(--nd-muted)]">
                                                    {isEn ? 'Displayed on your dashboard and reports.' : 'Ditampilkan di dashboard dan laporan PKL.'}
                                                </p>
                                            </div>
                                            <input
                                                type="text"
                                                value={nameForm.data.name}
                                                onChange={(e) => nameForm.setData('name', e.target.value)}
                                                placeholder={isEn ? 'Full name' : 'Nama lengkap'}
                                                className="w-full rounded-lg border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-2 text-xs text-[var(--nd-ink)] focus:border-[var(--nd-accent)] focus:outline-none"
                                            />
                                            {nameForm.errors.name && (
                                                <p className="text-[11px] font-medium text-rose-500">
                                                    {nameForm.errors.name}
                                                </p>
                                            )}
                                            <button
                                                type="submit"
                                                disabled={nameForm.processing}
                                                className="rounded-lg bg-[var(--nd-accent)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                            >
                                                {nameForm.processing
                                                    ? isEn
                                                        ? 'Saving...'
                                                        : 'Menyimpan...'
                                                    : isEn
                                                      ? 'Save Name'
                                                      : 'Simpan Nama'}
                                            </button>
                                        </form>

                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                setAccountMessage(null);
                                                passwordForm.put('/profile/password', {
                                                    preserveScroll: true,
                                                    onSuccess: () => {
                                                        passwordForm.reset();
                                                        setAccountMessage(
                                                            isEn
                                                                ? 'Password updated successfully.'
                                                                : 'Kata sandi berhasil diperbarui.',
                                                        );
                                                    },
                                                });
                                            }}
                                            className="space-y-3"
                                        >
                                            <div>
                                                <h3 className="text-sm font-extrabold text-[var(--nd-ink)]">
                                                    {isEn ? 'Change Password' : 'Ganti Password'}
                                                </h3>
                                                <p className="text-xs text-[var(--nd-muted)]">
                                                    {isEn ? 'Minimum 6 characters.' : 'Minimal 6 karakter.'}
                                                </p>
                                            </div>
                                            <input
                                                type="password"
                                                value={passwordForm.data.current_password}
                                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                                placeholder={isEn ? 'Current password' : 'Password lama'}
                                                className="w-full rounded-lg border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-2 text-xs text-[var(--nd-ink)] focus:border-[var(--nd-accent)] focus:outline-none"
                                            />
                                            {passwordForm.errors.current_password && (
                                                <p className="text-[11px] font-medium text-rose-500">
                                                    {passwordForm.errors.current_password}
                                                </p>
                                            )}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <input
                                                    type="password"
                                                    value={passwordForm.data.password}
                                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                                    placeholder={isEn ? 'New password (min 6)' : 'Password baru (min 6)'}
                                                    className="w-full rounded-lg border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-2 text-xs text-[var(--nd-ink)] focus:border-[var(--nd-accent)] focus:outline-none"
                                                />
                                                <input
                                                    type="password"
                                                    value={passwordForm.data.password_confirmation}
                                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                                    placeholder={isEn ? 'Confirm new password' : 'Ulangi password baru'}
                                                    className="w-full rounded-lg border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-2 text-xs text-[var(--nd-ink)] focus:border-[var(--nd-accent)] focus:outline-none"
                                                />
                                            </div>
                                        {passwordForm.errors.password && (
                                            <p className="text-[11px] font-medium text-rose-500">
                                                {passwordForm.errors.password}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={passwordForm.processing}
                                            className="rounded-lg bg-[var(--nd-accent)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
                                        >
                                            {passwordForm.processing
                                                ? isEn
                                                    ? 'Updating...'
                                                    : 'Memperbarui...'
                                                : isEn
                                                  ? 'Update Password'
                                                  : 'Ganti Password'}
                                        </button>
                                    </form>
                                </div>
                            )}
                            </section>
                        </div>
                    );
                })()
            )}
            {classLine && (
                <ClassRankUpModal
                    open={rankUpModal.open}
                    mode="normal"
                    lang={lang}
                    previousRank={rankUpModal.previousRank}
                    newRank={rankUpModal.newRank}
                    previousClassName={getRankClassName(rankUpModal.previousRank)}
                    newClassName={getRankClassName(rankUpModal.newRank)}
                    classSlug={classLine.slug}
                    domainFocus={classLine.domainFocus}
                    studentName={profile.name}
                    onClose={() => setRankUpModal((prev) => ({ ...prev, open: false }))}
                    onStartNextSurvey={() => setActiveTab('overview')}
                />
            )}
        </NormalDashboardShell>
    );
}
