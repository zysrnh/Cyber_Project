import type React from 'react';
import { useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Copy,
    KeyRound,
    LayoutDashboard,
    Plus,
    Power,
    Search,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import type { AccountRowItem } from '@/Components/Admin/AccountScrollPanel';
import { NdSelect } from '@/Components/ui/NdSelect';
import type {
    ProjectThemeItem,
    RpgClassLineItem,
} from '@/Components/Admin/GrimoireDatasetBook';
import type { InviteTokenItem } from '@/Components/Admin/GrimoireInviteTokenBook';
import type {
    DurationType,
    GuildItem,
    PklPeriodItem,
} from '@/Components/Admin/GuildScrollPanel';
import type { AdminTabKey } from '@/Layouts/DashboardLayout';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import type { RecentUserItem, RoleBreakdownItem } from '@/Pages/Admin/Dashboard';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { SharedPageProps, UserRoleValue } from '@/types/auth';

export interface NormalAdminDashboardProps {
    activeTab: AdminTabKey;
    onSelectTab: (tab: AdminTabKey) => void;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    stats: {
        totalUsers: number;
        activeUsers: number;
        inactiveUsers: number;
        managersCount: number;
        travelersCount: number;
    };
    roleBreakdown: RoleBreakdownItem[];
    recentUsers: RecentUserItem[];
    classLines: RpgClassLineItem[];
    projectThemes: ProjectThemeItem[];
    inviteTokens: InviteTokenItem[];
    guilds: GuildItem[];
    pklPeriods: PklPeriodItem[];
    accounts: AccountRowItem[];
}

const ROLE_OPTIONS: Array<{ value: UserRoleValue; labelId: string; labelEn: string }> = [
    { value: 'super_admin', labelId: 'Super Admin', labelEn: 'Super Admin' },
    { value: 'guild_leader', labelId: 'Pembina Sekolah', labelEn: 'School Advisor' },
    { value: 'quest_master', labelId: 'Pembina Cyberlabs', labelEn: 'Cyberlabs Lead' },
    { value: 'trainer', labelId: 'Mentor', labelEn: 'Mentor' },
    { value: 'main_boss', labelId: 'Penilai Utama', labelEn: 'Lead Evaluator' },
    { value: 'traveler', labelId: 'Siswa PKL', labelEn: 'Intern Student' },
];

const TARGET_ROLE_OPTIONS: Array<{ value: UserRoleValue; labelId: string; labelEn: string }> = [
    { value: 'traveler', labelId: 'Siswa PKL', labelEn: 'Intern Student' },
    { value: 'guild_leader', labelId: 'Pembina Sekolah', labelEn: 'School Advisor' },
    { value: 'quest_master', labelId: 'Pembina Cyberlabs', labelEn: 'Cyberlabs Lead' },
    { value: 'trainer', labelId: 'Mentor Teknis', labelEn: 'Technical Mentor' },
    { value: 'main_boss', labelId: 'Penilai Utama', labelEn: 'Lead Evaluator' },
];

const DURATION_LABELS_ID: Record<DurationType, string> = {
    '1_month': '1 Bulan',
    '3_months': '3 Bulan',
    '6_months': '6 Bulan',
    custom: 'Custom',
};

const DURATION_LABELS_EN: Record<DurationType, string> = {
    '1_month': '1 Month',
    '3_months': '3 Months',
    '6_months': '6 Months',
    custom: 'Custom',
};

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

function addMonthsIso(startIso: string, months: number): string {
    if (!startIso) return '';
    const d = new Date(`${startIso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
}

function MiniCalendarCard({
    lang,
    periods,
}: {
    lang: LandingLang;
    periods: PklPeriodItem[];
}) {
    const isEn = lang === 'en';
    const today = useMemo(() => new Date(), []);
    const [viewDate, setViewDate] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1),
    );

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const markedDays = useMemo(() => {
        const set = new Set<number>();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
        periods.forEach((p) => {
            if (p.startDate?.startsWith(prefix)) {
                const day = Number(p.startDate.slice(8, 10));
                if (!Number.isNaN(day)) set.add(day);
            }
            if (p.endDate?.startsWith(prefix)) {
                const day = Number(p.endDate.slice(8, 10));
                if (!Number.isNaN(day)) set.add(day);
            }
        });
        return set;
    }, [periods, year, month]);

    const isCurrentMonth =
        today.getFullYear() === year && today.getMonth() === month;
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

export function NormalAdminDashboard({
    activeTab,
    onSelectTab,
    lang,
    onChangeLang,
    onToggleMode,
    stats,
    roleBreakdown,
    recentUsers,
    classLines,
    projectThemes,
    inviteTokens,
    guilds,
    pklPeriods,
    accounts,
}: NormalAdminDashboardProps) {
    const authUser = usePage<SharedPageProps>().props.auth.user;
    const isEn = lang === 'en';
    const durationLabels = isEn ? DURATION_LABELS_EN : DURATION_LABELS_ID;

    // Guild & Period state
    const [guildName, setGuildName] = useState('');
    const [guildCode, setGuildCode] = useState('');
    const [guildCity, setGuildCity] = useState('');
    const [submittingGuild, setSubmittingGuild] = useState(false);

    const [periodGuildId, setPeriodGuildId] = useState<string>(() =>
        guilds[0] ? String(guilds[0].id) : '',
    );
    const [periodName, setPeriodName] = useState('');
    const [durationType, setDurationType] = useState<DurationType>('3_months');
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [endDate, setEndDate] = useState(() =>
        addMonthsIso(new Date().toISOString().slice(0, 10), 3),
    );
    const [submittingPeriod, setSubmittingPeriod] = useState(false);

    // Accounts state
    const [accName, setAccName] = useState('');
    const [accEmail, setAccEmail] = useState('');
    const [accPassword, setAccPassword] = useState('');
    const [accRole, setAccRole] = useState<UserRoleValue>('trainer');
    const [submittingAcc, setSubmittingAcc] = useState(false);
    const [roleFilter, setRoleFilter] = useState<'all' | UserRoleValue>('all');
    const [accQuery, setAccQuery] = useState('');

    // Tokens state
    const [tokLabel, setTokLabel] = useState('');
    const [tokRole, setTokRole] = useState<UserRoleValue>('traveler');
    const [tokGuildId, setTokGuildId] = useState<string>('');
    const [tokPeriodId, setTokPeriodId] = useState<string>('');
    const [tokMaxUses, setTokMaxUses] = useState('30');
    const [tokExpiresAt, setTokExpiresAt] = useState('');
    const [submittingTok, setSubmittingTok] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    // Dataset state
    const [datasetTab, setDatasetTab] = useState<'themes' | 'classes'>('themes');
    const [datasetQuery, setDatasetQuery] = useState('');
    const [themeDifficulty, setThemeDifficulty] = useState<'all' | 'basic' | 'advance' | 'expert'>('all');
    const [themeCategory, setThemeCategory] = useState<string>('all');
    const [datasetPage, setDatasetPage] = useState(1);
    const THEMES_PER_PAGE = 12;

    const themeCategories = useMemo(
        () => Array.from(new Set(projectThemes.map((t) => t.category))).sort(),
        [projectThemes],
    );

    const difficultyCounts = useMemo(
        () => ({
            all: projectThemes.length,
            basic: projectThemes.filter((t) => t.difficulty === 'basic').length,
            advance: projectThemes.filter((t) => t.difficulty === 'advance').length,
            expert: projectThemes.filter((t) => t.difficulty === 'expert').length,
        }),
        [projectThemes],
    );

    const filteredThemes = useMemo(() => {
        const q = datasetQuery.trim().toLowerCase();
        return projectThemes.filter((theme) => {
            if (themeDifficulty !== 'all' && theme.difficulty !== themeDifficulty) return false;
            if (themeCategory !== 'all' && theme.category !== themeCategory) return false;
            if (!q) return true;
            return (
                theme.title.toLowerCase().includes(q) ||
                theme.category.toLowerCase().includes(q) ||
                theme.description.toLowerCase().includes(q)
            );
        });
    }, [projectThemes, datasetQuery, themeDifficulty, themeCategory]);

    const totalThemePages = Math.max(1, Math.ceil(filteredThemes.length / THEMES_PER_PAGE));
    const safeThemePage = Math.min(datasetPage, totalThemePages);
    const pagedThemes = useMemo(() => {
        const start = (safeThemePage - 1) * THEMES_PER_PAGE;
        return filteredThemes.slice(start, start + THEMES_PER_PAGE);
    }, [filteredThemes, safeThemePage]);

    const filteredClassLines = useMemo(() => {
        const q = datasetQuery.trim().toLowerCase();
        if (!q) return classLines;
        return classLines.filter(
            (cls) =>
                cls.rankCName.toLowerCase().includes(q) ||
                cls.rankBName.toLowerCase().includes(q) ||
                cls.rankAName.toLowerCase().includes(q) ||
                cls.domainFocus.toLowerCase().includes(q) ||
                cls.descriptionNormal.toLowerCase().includes(q),
        );
    }, [classLines, datasetQuery]);

    const hasDatasetFilters =
        datasetQuery.trim() !== '' ||
        (datasetTab === 'themes' && (themeDifficulty !== 'all' || themeCategory !== 'all'));

    const resetDatasetFilters = () => {
        setDatasetQuery('');
        setThemeDifficulty('all');
        setThemeCategory('all');
        setDatasetPage(1);
    };

    const navItems: NormalDashboardNavItem<AdminTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'guilds',
                label: isEn ? 'Schools & Periods' : 'Sekolah & Periode',
                icon: Building2,
                badge: guilds.length,
            },
            {
                key: 'accounts',
                label: isEn ? 'Accounts' : 'Manajemen Akun',
                icon: Users,
                badge: accounts.length,
            },
            {
                key: 'tokens',
                label: isEn ? 'Invite Tokens' : 'Token Undangan',
                icon: KeyRound,
                badge: inviteTokens.length,
            },
            {
                key: 'dataset',
                label: isEn ? 'Dataset & Tracks' : 'Dataset & Jalur',
                icon: BookOpen,
            },
        ],
        [isEn, guilds.length, accounts.length, inviteTokens.length],
    );

    const filteredAccounts = useMemo(() => {
        const q = accQuery.trim().toLowerCase();
        return accounts.filter((acc) => {
            if (roleFilter !== 'all' && acc.role !== roleFilter) return false;
            if (!q) return true;
            return (
                acc.name.toLowerCase().includes(q) ||
                acc.email.toLowerCase().includes(q) ||
                acc.normalLabel.toLowerCase().includes(q)
            );
        });
    }, [accounts, roleFilter, accQuery]);

    const filteredRecentUsers = useMemo(() => {
        const q = accQuery.trim().toLowerCase();
        if (!q) return recentUsers;
        return recentUsers.filter(
            (u) =>
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.normalLabel.toLowerCase().includes(q),
        );
    }, [recentUsers, accQuery]);

    const matchingPeriods = tokGuildId
        ? pklPeriods.filter((p) => String(p.guildId) === tokGuildId)
        : pklPeriods;

    const activePeriods = useMemo(
        () => pklPeriods.filter((p) => p.isActive).slice(0, 4),
        [pklPeriods],
    );

    const activeRatio =
        stats.totalUsers > 0
            ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
            : 0;
    const maxRoleCount = Math.max(1, ...roleBreakdown.map((r) => r.count));

    const handleDurationChange = (next: DurationType) => {
        setDurationType(next);
        if (next === '1_month') setEndDate(addMonthsIso(startDate, 1));
        else if (next === '3_months') setEndDate(addMonthsIso(startDate, 3));
        else if (next === '6_months') setEndDate(addMonthsIso(startDate, 6));
    };

    const handleStartDateChange = (nextStart: string) => {
        setStartDate(nextStart);
        if (durationType === '1_month') setEndDate(addMonthsIso(nextStart, 1));
        else if (durationType === '3_months') setEndDate(addMonthsIso(nextStart, 3));
        else if (durationType === '6_months') setEndDate(addMonthsIso(nextStart, 6));
    };

    const submitGuild = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingGuild(true);
        router.post(
            '/admin/guilds',
            { name: guildName, code: guildCode, city: guildCity },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setGuildName('');
                    setGuildCode('');
                    setGuildCity('');
                },
                onFinish: () => setSubmittingGuild(false),
            },
        );
    };

    const submitPeriod = (e: React.FormEvent) => {
        e.preventDefault();
        const gid = periodGuildId || (guilds[0] ? String(guilds[0].id) : '');
        if (!gid) return;
        setSubmittingPeriod(true);
        router.post(
            '/admin/periods',
            {
                guild_id: Number(gid),
                name: periodName,
                duration_type: durationType,
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setPeriodName(''),
                onFinish: () => setSubmittingPeriod(false),
            },
        );
    };

    const submitAccount = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingAcc(true);
        router.post(
            '/admin/accounts',
            { name: accName, email: accEmail, password: accPassword, role: accRole },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setAccName('');
                    setAccEmail('');
                    setAccPassword('');
                },
                onFinish: () => setSubmittingAcc(false),
            },
        );
    };

    const submitToken = (e: React.FormEvent) => {
        e.preventDefault();
        if (!tokLabel.trim()) return;
        setSubmittingTok(true);
        router.post(
            '/admin/tokens',
            {
                label: tokLabel.trim(),
                target_role: tokRole,
                guild_id: tokGuildId ? Number(tokGuildId) : null,
                pkl_period_id: tokPeriodId ? Number(tokPeriodId) : null,
                max_uses: Number(tokMaxUses) || 30,
                expires_at: tokExpiresAt || null,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setTokLabel('');
                    setTokGuildId('');
                    setTokPeriodId('');
                    setTokMaxUses('30');
                    setTokExpiresAt('');
                },
                onFinish: () => setSubmittingTok(false),
            },
        );
    };

    const handleCopy = (token: InviteTokenItem) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(token.code).catch(() => undefined);
        }
        setCopiedId(token.id);
        window.setTimeout(() => {
            setCopiedId((prev) => (prev === token.id ? null : prev));
        }, 1600);
    };

    const activeNavTitle =
        navItems.find((item) => item.key === activeTab)?.label ??
        (isEn ? 'Overview' : 'Ringkasan');

    // Right rail only on Overview tab (mirrors reference calendar + schedule panel)
    const overviewRightRail = (
        <>
            <MiniCalendarCard lang={lang} periods={pklPeriods} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">
                            {isEn ? 'Active Periods' : 'Periode PKL Aktif'}
                        </h3>
                        <p className="nd-card-sub">
                            {isEn ? 'Ongoing school cohorts' : 'Gelombang sekolah berjalan'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => onSelectTab('guilds')}
                        className="nd-btn-ghost"
                    >
                        {isEn ? 'View all' : 'Semua'}
                    </button>
                </div>

                {activePeriods.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn ? 'No active PKL periods yet.' : 'Belum ada periode PKL aktif.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {activePeriods.map((period) => (
                            <button
                                key={period.id}
                                type="button"
                                onClick={() => onSelectTab('guilds')}
                                className="nd-rail-item"
                            >
                                <span className="nd-rail-icon">
                                    <CalendarDays size={17} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{period.name}</p>
                                    <p className="nd-rail-meta">
                                        {period.guildName} · {period.startDate}
                                    </p>
                                </span>
                                <ChevronRight
                                    size={15}
                                    className="text-[var(--nd-subtle)] shrink-0"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </>
    );

    // Donut geometry for Active Users ratio
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (activeRatio / 100) * donutCirc;

    return (
        <NormalDashboardShell
            roleLabel="Super Admin"
            userName={authUser?.name ?? 'Super Admin'}
            pageTitle={activeNavTitle}
            navItems={navItems}
            activeKey={activeTab}
            onSelectKey={onSelectTab}
            lang={lang}
            onChangeLang={onChangeLang}
            onToggleMode={onToggleMode}
            onLogout={() => router.post('/logout')}
            searchValue={activeTab === 'overview' || activeTab === 'accounts' ? accQuery : undefined}
            onSearchChange={
                activeTab === 'overview' || activeTab === 'accounts'
                    ? setAccQuery
                    : undefined
            }
            searchPlaceholder={
                isEn ? 'Search users by name or email...' : 'Cari pengguna berdasarkan nama atau email...'
            }
            rightRail={activeTab === 'overview' ? overviewRightRail : undefined}
        >
            {/* ==================== TAB: OVERVIEW ==================== */}
            {activeTab === 'overview' && (
                <>
                    {/* Hero Welcome Banner */}
                    <section className="nd-hero-banner">
                        <div className="nd-hero-banner-content">
                            <span className="nd-hero-kicker">
                                {isEn ? 'CYBERLABS INTERNSHIP CONTROL' : 'KENDALI PROGRAM PKL CYBERLABS'}
                            </span>
                            <h2>
                                {isEn
                                    ? `Welcome back, ${authUser?.name?.split(' ')[0] ?? 'Admin'}!`
                                    : `Selamat datang, ${authUser?.name?.split(' ')[0] ?? 'Admin'}!`}
                            </h2>
                            <p>
                                {isEn
                                    ? `Monitoring ${stats.totalUsers} registered accounts across ${guilds.length} partner schools and ${inviteTokens.length} invite tokens.`
                                    : `Memantau ${stats.totalUsers} akun terdaftar di ${guilds.length} sekolah mitra dan ${inviteTokens.length} token undangan aktif.`}
                            </p>
                            <div className="nd-hero-actions">
                                <button
                                    type="button"
                                    onClick={() => onSelectTab('tokens')}
                                    className="nd-hero-btn"
                                >
                                    <Plus size={15} />
                                    {isEn ? 'Generate Token' : 'Buat Token'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onSelectTab('accounts')}
                                    className="nd-hero-btn nd-hero-btn--ghost"
                                >
                                    <Users size={15} />
                                    {isEn ? 'Manage Accounts' : 'Kelola Akun'}
                                </button>
                            </div>
                        </div>

                        {/* Subtle CyberLabs Orbit + 4-Point Star Motif */}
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
                                <ellipse
                                    cx="70"
                                    cy="70"
                                    rx="60"
                                    ry="24"
                                    transform="rotate(34 70 70)"
                                    stroke="#D0E3FF"
                                    strokeOpacity="0.32"
                                    strokeWidth="1"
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
                                label: isEn ? 'Total Users' : 'Total Pengguna',
                                value: stats.totalUsers,
                                hint: isEn
                                    ? `${stats.activeUsers} active · ${stats.inactiveUsers} inactive`
                                    : `${stats.activeUsers} aktif · ${stats.inactiveUsers} nonaktif`,
                            },
                            {
                                label: isEn ? 'Active Accounts' : 'Pengguna Aktif',
                                value: stats.activeUsers,
                                hint: isEn ? 'Can sign in now' : 'Dapat masuk ke sistem',
                            },
                            {
                                label: isEn ? 'Advisors & Mentors' : 'Pembina & Mentor',
                                value: stats.managersCount,
                                hint: isEn
                                    ? 'Schools · Mentors · Evaluators'
                                    : 'Sekolah · Mentor · Penilai',
                            },
                            {
                                label: isEn ? 'Intern Students' : 'Siswa PKL',
                                value: stats.travelersCount,
                                hint:
                                    stats.inactiveUsers > 0
                                        ? isEn
                                            ? `${stats.inactiveUsers} inactive`
                                            : `${stats.inactiveUsers} nonaktif`
                                        : isEn
                                          ? 'All active'
                                          : 'Semua aktif',
                            },
                        ].map((kpi) => (
                            <div key={kpi.label} className="nd-kpi-card">
                                <span className="nd-kpi-label">{kpi.label}</span>
                                <span className="nd-kpi-value">{kpi.value}</span>
                                <span className="nd-kpi-hint">{kpi.hint}</span>
                            </div>
                        ))}
                    </div>

                    {/* Analytics Row: Role Distribution + Active Account Progress Ring */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <section className="lg:col-span-7 nd-card">
                            <div className="nd-card-head">
                                <div>
                                    <h3 className="nd-card-title">
                                        {isEn ? 'Role Distribution' : 'Distribusi Peran'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? 'Registered accounts grouped by system role.'
                                            : 'Jumlah akun terdaftar berdasarkan peran aktif.'}
                                    </p>
                                </div>
                                <span className="nd-badge nd-badge--accent">
                                    {roleBreakdown.length} {isEn ? 'Roles' : 'Peran'}
                                </span>
                            </div>

                            <div className="space-y-3.5">
                                {roleBreakdown.map((item) => {
                                    const widthPct = Math.max(
                                        6,
                                        Math.round((item.count / maxRoleCount) * 100),
                                    );
                                    return (
                                        <div key={item.role} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-[var(--nd-ink)]">
                                                    {item.normalLabel}
                                                </span>
                                                <span className="font-bold text-[var(--nd-muted)]">
                                                    {item.count}
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full rounded-full bg-[var(--nd-sky)] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[var(--nd-accent)] transition-all duration-300"
                                                    style={{ width: `${widthPct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="lg:col-span-5 nd-card flex flex-col justify-between">
                            <div className="nd-card-head">
                                <div>
                                    <h3 className="nd-card-title">
                                        {isEn ? 'Account Health' : 'Rasio Akun Aktif'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn ? 'Active vs inactive users' : 'Aktif dibanding nonaktif'}
                                    </p>
                                </div>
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
                                            {activeRatio}%
                                        </span>
                                        <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                            {isEn ? 'Active' : 'Aktif'}
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-3 text-center text-xs text-[var(--nd-muted)] max-w-[24ch]">
                                    {isEn
                                        ? `${stats.activeUsers} of ${stats.totalUsers} accounts currently have active portal access.`
                                        : `${stats.activeUsers} dari ${stats.totalUsers} akun saat ini memiliki akses portal aktif.`}
                                </p>
                            </div>
                        </section>
                    </div>

                    {/* Recent Users Table */}
                    <section className="nd-card">
                        <div className="nd-card-head">
                            <div>
                                <h3 className="nd-card-title">
                                    {isEn ? 'Recent Users' : 'Pengguna Terbaru'}
                                </h3>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Latest accounts registered to the system.'
                                        : 'Akun terakhir yang terdaftar ke sistem.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => onSelectTab('accounts')}
                                className="nd-btn-ghost"
                            >
                                {isEn ? 'View all' : 'Lihat semua'}
                            </button>
                        </div>

                        <div className="nd-table-wrap">
                            <table className="nd-table">
                                <thead>
                                    <tr>
                                        <th>{isEn ? 'User' : 'Pengguna'}</th>
                                        <th>{isEn ? 'Role' : 'Peran'}</th>
                                        <th>Status</th>
                                        <th className="text-right">
                                            {isEn ? 'Registered' : 'Tanggal'}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRecentUsers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="py-8 text-center text-xs text-[var(--nd-muted)]"
                                            >
                                                {isEn
                                                    ? 'No matching users found.'
                                                    : 'Belum ada pengguna yang cocok.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecentUsers.map((user) => (
                                            <tr key={user.id}>
                                                <td>
                                                    <p className="font-semibold text-[var(--nd-ink)]">
                                                        {user.name}
                                                    </p>
                                                    <p className="text-xs text-[var(--nd-muted)]">
                                                        {user.email}
                                                    </p>
                                                </td>
                                                <td className="text-xs font-medium text-[var(--nd-muted)] whitespace-nowrap">
                                                    {user.normalLabel}
                                                </td>
                                                <td className="whitespace-nowrap">
                                                    <span
                                                        className={`nd-badge ${
                                                            user.isActive
                                                                ? 'nd-badge--active'
                                                                : 'nd-badge--muted'
                                                        }`}
                                                    >
                                                        {user.isActive
                                                            ? isEn
                                                                ? 'Active'
                                                                : 'Aktif'
                                                            : isEn
                                                              ? 'Inactive'
                                                              : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                <td className="text-right text-xs text-[var(--nd-subtle)] whitespace-nowrap">
                                                    {user.createdAt}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}

            {/* ==================== TAB: GUILDS & PERIODS ==================== */}
            {activeTab === 'guilds' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                    {/* Schools / Guilds */}
                    <section className="nd-card space-y-5">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <Building2 size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Partner Schools' : 'Daftar Sekolah'}
                                </h2>
                                <p className="nd-card-sub">
                                    {guilds.length} {isEn ? 'registered schools' : 'sekolah terdaftar'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitGuild} className="nd-subbox space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="n-guild-name" className="nd-label">
                                        {isEn ? 'School Name' : 'Nama Sekolah'}
                                    </label>
                                    <input
                                        id="n-guild-name"
                                        required
                                        value={guildName}
                                        onChange={(e) => setGuildName(e.target.value)}
                                        placeholder="SMK Negeri 1 Bandung"
                                        className="nd-input"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-guild-code" className="nd-label">
                                        {isEn ? 'School Code' : 'Kode Sekolah'}
                                    </label>
                                    <input
                                        id="n-guild-code"
                                        required
                                        value={guildCode}
                                        onChange={(e) => setGuildCode(e.target.value.toUpperCase())}
                                        placeholder="SMKN1-BDG"
                                        className="nd-input uppercase"
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="n-guild-city" className="nd-label">
                                    {isEn ? 'City' : 'Kota'}
                                </label>
                                <input
                                    id="n-guild-city"
                                    required
                                    value={guildCity}
                                    onChange={(e) => setGuildCity(e.target.value)}
                                    placeholder="Bandung"
                                    className="nd-input"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submittingGuild}
                                className="nd-btn-primary"
                            >
                                {submittingGuild
                                    ? isEn
                                        ? 'Saving...'
                                        : 'Menyimpan...'
                                    : isEn
                                      ? 'Add School'
                                      : 'Tambah Sekolah'}
                            </button>
                        </form>

                        <ul className="divide-y divide-[var(--nd-border)]">
                            {guilds.length === 0 ? (
                                <li className="py-6 text-center text-xs text-[var(--nd-muted)]">
                                    {isEn ? 'No schools registered yet.' : 'Belum ada sekolah terdaftar.'}
                                </li>
                            ) : (
                                guilds.map((guild) => (
                                    <li
                                        key={guild.id}
                                        className="py-3.5 flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-[var(--nd-ink)] truncate">
                                                {guild.name}
                                            </p>
                                            <p className="text-xs text-[var(--nd-muted)]">
                                                {guild.code} · {guild.city} · {guild.periodsCount}{' '}
                                                {isEn ? 'periods' : 'periode'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/guilds/${guild.id}/toggle`,
                                                        {},
                                                        { preserveScroll: true, preserveState: true },
                                                    )
                                                }
                                                title={
                                                    guild.isActive
                                                        ? isEn
                                                            ? 'Deactivate'
                                                            : 'Nonaktifkan'
                                                        : isEn
                                                          ? 'Activate'
                                                          : 'Aktifkan'
                                                }
                                                className={`nd-icon-btn ${
                                                    guild.isActive ? 'nd-icon-btn--active' : ''
                                                }`}
                                            >
                                                <Power size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (
                                                        !window.confirm(
                                                            isEn
                                                                ? `Delete school ${guild.name}?`
                                                                : `Hapus sekolah ${guild.name}?`,
                                                        )
                                                    )
                                                        return;
                                                    router.delete(`/admin/guilds/${guild.id}`, {
                                                        preserveScroll: true,
                                                        preserveState: true,
                                                    });
                                                }}
                                                title={isEn ? 'Delete' : 'Hapus'}
                                                className="nd-icon-btn nd-icon-btn--danger"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </section>

                    {/* PKL Periods */}
                    <section className="nd-card space-y-5">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <CalendarDays size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Internship Periods' : 'Periode PKL'}
                                </h2>
                                <p className="nd-card-sub">
                                    {pklPeriods.length} {isEn ? 'scheduled periods' : 'periode terjadwal'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitPeriod} className="nd-subbox space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="n-period-guild" className="nd-label">
                                        {isEn ? 'School' : 'Sekolah'}
                                    </label>
                                    <NdSelect
                                        id="n-period-guild"
                                        value={periodGuildId}
                                        onChange={setPeriodGuildId}
                                        options={guilds.map((g) => ({
                                            value: String(g.id),
                                            label: g.name,
                                        }))}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-period-dur" className="nd-label">
                                        {isEn ? 'Duration' : 'Durasi'}
                                    </label>
                                    <NdSelect
                                        id="n-period-dur"
                                        value={durationType}
                                        onChange={(val) =>
                                            handleDurationChange(val as DurationType)
                                        }
                                        options={Object.entries(durationLabels).map(([k, v]) => ({
                                            value: k,
                                            label: v,
                                        }))}
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="n-period-name" className="nd-label">
                                    {isEn ? 'Period Name' : 'Nama Periode'}
                                </label>
                                <input
                                    id="n-period-name"
                                    required
                                    value={periodName}
                                    onChange={(e) => setPeriodName(e.target.value)}
                                    placeholder={isEn ? 'Batch 1 - 2026' : 'Gelombang 1 - 2026'}
                                    className="nd-input"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="n-period-start" className="nd-label">
                                        {isEn ? 'Start' : 'Mulai'}
                                    </label>
                                    <input
                                        id="n-period-start"
                                        type="date"
                                        required
                                        value={startDate}
                                        onChange={(e) => handleStartDateChange(e.target.value)}
                                        className="nd-input"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-period-end" className="nd-label">
                                        {isEn ? 'End' : 'Selesai'}
                                    </label>
                                    <input
                                        id="n-period-end"
                                        type="date"
                                        required
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="nd-input"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={submittingPeriod || guilds.length === 0}
                                className="nd-btn-primary"
                            >
                                {submittingPeriod
                                    ? isEn
                                        ? 'Saving...'
                                        : 'Menyimpan...'
                                    : isEn
                                      ? 'Add Period'
                                      : 'Tambah Periode'}
                            </button>
                        </form>

                        <ul className="divide-y divide-[var(--nd-border)]">
                            {pklPeriods.length === 0 ? (
                                <li className="py-6 text-center text-xs text-[var(--nd-muted)]">
                                    {isEn ? 'No periods created yet.' : 'Belum ada periode PKL.'}
                                </li>
                            ) : (
                                pklPeriods.map((period) => (
                                    <li
                                        key={period.id}
                                        className="py-3.5 flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-[var(--nd-ink)] truncate">
                                                {period.name}
                                            </p>
                                            <p className="text-xs text-[var(--nd-muted)]">
                                                {period.guildName} · {durationLabels[period.durationType]}{' '}
                                                · {period.startDate} – {period.endDate}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/periods/${period.id}/toggle`,
                                                        {},
                                                        { preserveScroll: true, preserveState: true },
                                                    )
                                                }
                                                title={
                                                    period.isActive
                                                        ? isEn
                                                            ? 'Deactivate'
                                                            : 'Nonaktifkan'
                                                        : isEn
                                                          ? 'Activate'
                                                          : 'Aktifkan'
                                                }
                                                className={`nd-icon-btn ${
                                                    period.isActive ? 'nd-icon-btn--active' : ''
                                                }`}
                                            >
                                                <Power size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (
                                                        !window.confirm(
                                                            isEn
                                                                ? `Delete period ${period.name}?`
                                                                : `Hapus periode ${period.name}?`,
                                                        )
                                                    )
                                                        return;
                                                    router.delete(`/admin/periods/${period.id}`, {
                                                        preserveScroll: true,
                                                        preserveState: true,
                                                    });
                                                }}
                                                title={isEn ? 'Delete' : 'Hapus'}
                                                className="nd-icon-btn nd-icon-btn--danger"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </section>
                </div>
            )}

            {/* ==================== TAB: ACCOUNTS ==================== */}
            {activeTab === 'accounts' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <section className="lg:col-span-4 nd-card space-y-4">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <UserPlus size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Create Account' : 'Buat Akun'}
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn ? 'Add a new portal user' : 'Tambah pengguna portal baru'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitAccount} className="space-y-3">
                            <div>
                                <label htmlFor="n-acc-name" className="nd-label">
                                    {isEn ? 'Full Name' : 'Nama Lengkap'}
                                </label>
                                <input
                                    id="n-acc-name"
                                    required
                                    value={accName}
                                    onChange={(e) => setAccName(e.target.value)}
                                    placeholder={isEn ? 'User full name' : 'Nama pengguna'}
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="n-acc-email" className="nd-label">
                                    Email
                                </label>
                                <input
                                    id="n-acc-email"
                                    type="email"
                                    required
                                    value={accEmail}
                                    onChange={(e) => setAccEmail(e.target.value)}
                                    placeholder="nama@cyberlabs.test"
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="n-acc-pass" className="nd-label">
                                    {isEn ? 'Password' : 'Kata Sandi'}
                                </label>
                                <input
                                    id="n-acc-pass"
                                    type="password"
                                    required
                                    value={accPassword}
                                    onChange={(e) => setAccPassword(e.target.value)}
                                    placeholder={isEn ? 'Minimum 8 characters' : 'Minimal 8 karakter'}
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="n-acc-role" className="nd-label">
                                    {isEn ? 'Role' : 'Peran'}
                                </label>
                                <NdSelect
                                    id="n-acc-role"
                                    value={accRole}
                                    onChange={(val) => setAccRole(val as UserRoleValue)}
                                    options={ROLE_OPTIONS.map((opt) => ({
                                        value: opt.value,
                                        label: isEn ? opt.labelEn : opt.labelId,
                                    }))}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submittingAcc}
                                className="nd-btn-primary w-full"
                            >
                                {submittingAcc
                                    ? isEn
                                        ? 'Saving...'
                                        : 'Menyimpan...'
                                    : isEn
                                      ? 'Save Account'
                                      : 'Simpan Akun'}
                            </button>
                        </form>
                    </section>

                    <section className="lg:col-span-8 nd-card space-y-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <Search
                                    size={15}
                                    className="text-[var(--nd-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                />
                                <input
                                    type="text"
                                    value={accQuery}
                                    onChange={(e) => setAccQuery(e.target.value)}
                                    placeholder={
                                        isEn ? 'Filter by name or email...' : 'Cari nama atau email...'
                                    }
                                    className="nd-input pl-10"
                                />
                            </div>
                            <NdSelect
                                value={roleFilter}
                                onChange={(val) =>
                                    setRoleFilter(val as 'all' | UserRoleValue)
                                }
                                options={[
                                    { value: 'all', label: isEn ? 'All Roles' : 'Semua Peran' },
                                    ...ROLE_OPTIONS.map((opt) => ({
                                        value: opt.value,
                                        label: isEn ? opt.labelEn : opt.labelId,
                                    })),
                                ]}
                                className="sm:w-52"
                                ariaLabel={isEn ? 'Filter by role' : 'Filter peran'}
                            />
                        </div>

                        <div className="nd-table-wrap">
                            <table className="nd-table">
                                <thead>
                                    <tr>
                                        <th>{isEn ? 'User' : 'Pengguna'}</th>
                                        <th>{isEn ? 'Role' : 'Peran'}</th>
                                        <th>Status</th>
                                        <th className="text-right">{isEn ? 'Actions' : 'Aksi'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAccounts.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="py-8 text-center text-xs text-[var(--nd-muted)]"
                                            >
                                                {isEn
                                                    ? 'No matching accounts.'
                                                    : 'Tidak ada akun yang cocok.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAccounts.map((acc) => {
                                            const isSelf = authUser?.id === acc.id;
                                            return (
                                                <tr key={acc.id}>
                                                    <td>
                                                        <p className="font-semibold text-[var(--nd-ink)]">
                                                            {acc.name}
                                                        </p>
                                                        <p className="text-xs text-[var(--nd-muted)]">
                                                            {acc.email}
                                                        </p>
                                                    </td>
                                                    <td>
                                                        <NdSelect
                                                            compact
                                                            disabled={isSelf}
                                                            value={acc.role}
                                                            onChange={(val) =>
                                                                router.patch(
                                                                    `/admin/accounts/${acc.id}/role`,
                                                                    { role: val },
                                                                    {
                                                                        preserveScroll: true,
                                                                        preserveState: true,
                                                                    },
                                                                )
                                                            }
                                                            options={ROLE_OPTIONS.map((opt) => ({
                                                                value: opt.value,
                                                                label: isEn ? opt.labelEn : opt.labelId,
                                                            }))}
                                                            ariaLabel={isEn ? 'Change role' : 'Ubah peran'}
                                                        />
                                                    </td>
                                                    <td>
                                                        <span
                                                            className={`nd-badge ${
                                                                acc.isActive
                                                                    ? 'nd-badge--active'
                                                                    : 'nd-badge--muted'
                                                            }`}
                                                        >
                                                            {acc.isActive
                                                                ? isEn
                                                                    ? 'Active'
                                                                    : 'Aktif'
                                                                : isEn
                                                                  ? 'Inactive'
                                                                  : 'Nonaktif'}
                                                        </span>
                                                    </td>
                                                    <td className="text-right whitespace-nowrap">
                                                        {!isSelf && (
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.patch(
                                                                            `/admin/accounts/${acc.id}/toggle`,
                                                                            {},
                                                                            {
                                                                                preserveScroll: true,
                                                                                preserveState: true,
                                                                            },
                                                                        )
                                                                    }
                                                                    title={
                                                                        acc.isActive
                                                                            ? isEn
                                                                                ? 'Deactivate'
                                                                                : 'Nonaktifkan'
                                                                            : isEn
                                                                              ? 'Activate'
                                                                              : 'Aktifkan'
                                                                    }
                                                                    className="nd-icon-btn"
                                                                >
                                                                    <Power size={14} />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            !window.confirm(
                                                                                isEn
                                                                                    ? `Delete account ${acc.email}?`
                                                                                    : `Hapus akun ${acc.email}?`,
                                                                            )
                                                                        )
                                                                            return;
                                                                        router.delete(
                                                                            `/admin/accounts/${acc.id}`,
                                                                            {
                                                                                preserveScroll: true,
                                                                                preserveState: true,
                                                                            },
                                                                        );
                                                                    }}
                                                                    title={isEn ? 'Delete' : 'Hapus'}
                                                                    className="nd-icon-btn nd-icon-btn--danger"
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}

            {/* ==================== TAB: INVITE TOKENS ==================== */}
            {activeTab === 'tokens' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <section className="lg:col-span-4 nd-card space-y-4">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <KeyRound size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Create Token' : 'Buat Token'}
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn ? 'Generate invite registration code' : 'Buat kode undangan daftar'}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitToken} className="space-y-3">
                            <div>
                                <label htmlFor="n-tok-label" className="nd-label">
                                    {isEn ? 'Token Label' : 'Label Token'}
                                </label>
                                <input
                                    id="n-tok-label"
                                    required
                                    value={tokLabel}
                                    onChange={(e) => setTokLabel(e.target.value)}
                                    placeholder="SMKN 1 Batch Januari"
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="n-tok-role" className="nd-label">
                                    {isEn ? 'Target Role' : 'Peran Tujuan'}
                                </label>
                                <NdSelect
                                    id="n-tok-role"
                                    value={tokRole}
                                    onChange={(val) => setTokRole(val as UserRoleValue)}
                                    options={TARGET_ROLE_OPTIONS.map((opt) => ({
                                        value: opt.value,
                                        label: isEn ? opt.labelEn : opt.labelId,
                                    }))}
                                />
                            </div>
                            <div>
                                <label htmlFor="n-tok-guild" className="nd-label">
                                    {isEn ? 'School (Optional)' : 'Sekolah (Opsional)'}
                                </label>
                                <NdSelect
                                    id="n-tok-guild"
                                    value={tokGuildId}
                                    onChange={(val) => {
                                        setTokGuildId(val);
                                        setTokPeriodId('');
                                    }}
                                    options={[
                                        {
                                            value: '',
                                            label: isEn ? '— No school —' : '— Tanpa sekolah —',
                                        },
                                        ...guilds.map((g) => ({
                                            value: String(g.id),
                                            label: g.name,
                                        })),
                                    ]}
                                />
                            </div>
                            <div>
                                <label htmlFor="n-tok-period" className="nd-label">
                                    {isEn ? 'Period (Optional)' : 'Periode (Opsional)'}
                                </label>
                                <NdSelect
                                    id="n-tok-period"
                                    value={tokPeriodId}
                                    onChange={setTokPeriodId}
                                    options={[
                                        {
                                            value: '',
                                            label: isEn ? '— No period —' : '— Tanpa periode —',
                                        },
                                        ...matchingPeriods.map((p) => ({
                                            value: String(p.id),
                                            label: p.name,
                                        })),
                                    ]}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="n-tok-max" className="nd-label">
                                        {isEn ? 'Max Uses' : 'Kuota Pakai'}
                                    </label>
                                    <input
                                        id="n-tok-max"
                                        type="number"
                                        min={1}
                                        value={tokMaxUses}
                                        onChange={(e) => setTokMaxUses(e.target.value)}
                                        className="nd-input"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-tok-exp" className="nd-label">
                                        {isEn ? 'Expires At' : 'Berlaku Sampai'}
                                    </label>
                                    <input
                                        id="n-tok-exp"
                                        type="date"
                                        value={tokExpiresAt}
                                        onChange={(e) => setTokExpiresAt(e.target.value)}
                                        className="nd-input"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={submittingTok}
                                className="nd-btn-primary w-full"
                            >
                                {submittingTok
                                    ? isEn
                                        ? 'Generating...'
                                        : 'Membuat...'
                                    : isEn
                                      ? 'Generate Token'
                                      : 'Generate Token'}
                            </button>
                        </form>
                    </section>

                    <section className="lg:col-span-8 nd-card space-y-4">
                        <div className="nd-card-head">
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Invite Tokens' : 'Daftar Token'} ({inviteTokens.length})
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Share codes with advisors or students to register.'
                                        : 'Bagikan kode ke pembina atau siswa untuk mendaftar.'}
                                </p>
                            </div>
                        </div>

                        <ul className="divide-y divide-[var(--nd-border)]">
                            {inviteTokens.length === 0 ? (
                                <li className="py-8 text-center text-xs text-[var(--nd-muted)]">
                                    {isEn
                                        ? 'No invite tokens generated yet.'
                                        : 'Belum ada token undangan.'}
                                </li>
                            ) : (
                                inviteTokens.map((token) => (
                                    <li
                                        key={token.id}
                                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <code className="rounded-lg bg-[var(--nd-sky)] px-2.5 py-0.5 text-xs font-bold text-[var(--nd-ink)] tracking-wider">
                                                    {token.code}
                                                </code>
                                                <span className="font-semibold text-sm text-[var(--nd-ink)]">
                                                    {token.label}
                                                </span>
                                                <span
                                                    className={`nd-badge ${
                                                        token.isExpired
                                                            ? 'nd-badge--danger'
                                                            : token.isActive
                                                              ? 'nd-badge--active'
                                                              : 'nd-badge--muted'
                                                    }`}
                                                >
                                                    {token.isExpired
                                                        ? isEn
                                                            ? 'Expired'
                                                            : 'Kedaluwarsa'
                                                        : token.isActive
                                                          ? isEn
                                                              ? 'Active'
                                                              : 'Aktif'
                                                          : isEn
                                                            ? 'Inactive'
                                                            : 'Nonaktif'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--nd-muted)]">
                                                {token.targetRoleNormal}
                                                {token.guildName ? ` · ${token.guildName}` : ''}
                                                {token.periodName ? ` · ${token.periodName}` : ''} ·{' '}
                                                {isEn ? 'Used' : 'Terpakai'} {token.usedCount}/
                                                {token.maxUses} · Exp: {token.expiresAt}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(token)}
                                                title={isEn ? 'Copy code' : 'Salin kode'}
                                                className={`nd-icon-btn ${
                                                    copiedId === token.id ? 'nd-icon-btn--active' : ''
                                                }`}
                                            >
                                                {copiedId === token.id ? (
                                                    <Check size={14} />
                                                ) : (
                                                    <Copy size={14} />
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/tokens/${token.id}/toggle`,
                                                        {},
                                                        { preserveScroll: true, preserveState: true },
                                                    )
                                                }
                                                title={
                                                    token.isActive
                                                        ? isEn
                                                            ? 'Deactivate'
                                                            : 'Nonaktifkan'
                                                        : isEn
                                                          ? 'Activate'
                                                          : 'Aktifkan'
                                                }
                                                className="nd-icon-btn"
                                            >
                                                <Power size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (
                                                        !window.confirm(
                                                            isEn
                                                                ? `Permanently delete Invite Token ${token.code}?`
                                                                : `Hapus permanen Invite Token ${token.code}?`,
                                                        )
                                                    )
                                                        return;
                                                    router.delete(`/admin/tokens/${token.id}`, {
                                                        preserveScroll: true,
                                                        preserveState: true,
                                                    });
                                                }}
                                                title={isEn ? 'Delete' : 'Hapus'}
                                                className="nd-icon-btn nd-icon-btn--danger"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </section>
                </div>
            )}

            {/* ==================== TAB: DATASET & TRACKS ==================== */}
            {activeTab === 'dataset' && (
                <div className="space-y-5">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="nd-segmented self-start">
                            <button
                                type="button"
                                data-active={datasetTab === 'themes' ? 'true' : 'false'}
                                onClick={() => {
                                    setDatasetTab('themes');
                                    setDatasetPage(1);
                                }}
                            >
                                {isEn ? 'Project Themes' : 'Tema Proyek'} ({projectThemes.length})
                            </button>
                            <button
                                type="button"
                                data-active={datasetTab === 'classes' ? 'true' : 'false'}
                                onClick={() => {
                                    setDatasetTab('classes');
                                    setDatasetPage(1);
                                }}
                            >
                                {isEn ? 'Competency Tracks' : 'Jalur Kompetensi'} ({classLines.length})
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative w-full sm:w-64">
                                <Search className="h-4 w-4 text-[var(--nd-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="search"
                                    value={datasetQuery}
                                    onChange={(e) => {
                                        setDatasetQuery(e.target.value);
                                        setDatasetPage(1);
                                    }}
                                    placeholder={
                                        datasetTab === 'themes'
                                            ? isEn
                                                ? 'Search theme or category...'
                                                : 'Cari tema atau kategori...'
                                            : isEn
                                              ? 'Search track or focus...'
                                              : 'Cari jalur atau fokus...'
                                    }
                                    className="nd-input !pl-9 w-full"
                                />
                            </div>

                            {datasetTab === 'themes' && (
                                <div className="w-full sm:w-48">
                                    <NdSelect
                                        value={themeCategory}
                                        onChange={(val) => {
                                            setThemeCategory(val);
                                            setDatasetPage(1);
                                        }}
                                        options={[
                                            {
                                                value: 'all',
                                                label: isEn ? 'All Categories' : 'Semua Kategori',
                                            },
                                            ...themeCategories.map((cat) => ({
                                                value: cat,
                                                label: cat,
                                            })),
                                        ]}
                                    />
                                </div>
                            )}

                            {hasDatasetFilters && (
                                <button
                                    type="button"
                                    onClick={resetDatasetFilters}
                                    className="h-9 px-3 rounded-lg border border-[var(--nd-line)] text-xs font-semibold text-[var(--nd-muted)] hover:text-[var(--nd-ink)] cursor-pointer transition-colors"
                                >
                                    {isEn ? 'Reset' : 'Reset'}
                                </button>
                            )}
                        </div>
                    </div>

                    {datasetTab === 'themes' && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                {(
                                    [
                                        { key: 'all', label: isEn ? 'All' : 'Semua' },
                                        { key: 'basic', label: 'Basic' },
                                        { key: 'advance', label: 'Advance' },
                                        { key: 'expert', label: 'Expert' },
                                    ] as const
                                ).map((item) => {
                                    const active = themeDifficulty === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onClick={() => {
                                                setThemeDifficulty(item.key);
                                                setDatasetPage(1);
                                            }}
                                            className={`h-8 px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                                active
                                                    ? 'bg-[var(--nd-accent)] border-[var(--nd-accent)] text-white'
                                                    : 'bg-transparent border-[var(--nd-line)] text-[var(--nd-muted)] hover:text-[var(--nd-ink)]'
                                            }`}
                                        >
                                            {item.label} ({difficultyCounts[item.key]})
                                        </button>
                                    );
                                })}
                            </div>
                            <span className="text-xs text-[var(--nd-subtle)]">
                                {filteredThemes.length === 0
                                    ? isEn
                                        ? '0 results'
                                        : '0 hasil'
                                    : isEn
                                      ? `Showing ${(safeThemePage - 1) * THEMES_PER_PAGE + 1}–${Math.min(safeThemePage * THEMES_PER_PAGE, filteredThemes.length)} of ${filteredThemes.length}`
                                      : `Menampilkan ${(safeThemePage - 1) * THEMES_PER_PAGE + 1}–${Math.min(safeThemePage * THEMES_PER_PAGE, filteredThemes.length)} dari ${filteredThemes.length}`}
                            </span>
                        </div>
                    )}

                    {datasetTab === 'themes' ? (
                        filteredThemes.length === 0 ? (
                            <div className="nd-card text-center py-10 space-y-2">
                                <p className="text-sm font-semibold text-[var(--nd-ink)]">
                                    {isEn
                                        ? 'No project themes match your filter.'
                                        : 'Tidak ada tema proyek yang cocok dengan filter.'}
                                </p>
                                <button
                                    type="button"
                                    onClick={resetDatasetFilters}
                                    className="text-xs font-semibold text-[var(--nd-accent)] hover:underline cursor-pointer"
                                >
                                    {isEn ? 'Clear filters' : 'Reset filter'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {pagedThemes.map((theme) => (
                                        <article key={theme.id} className="nd-card space-y-2.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-subtle)]">
                                                    {theme.category}
                                                </span>
                                                <span className="nd-badge nd-badge--accent uppercase">
                                                    {theme.difficulty}
                                                </span>
                                            </div>
                                            <h3 className="text-[15px] font-extrabold text-[var(--nd-ink)]">
                                                {theme.title}
                                            </h3>
                                            <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                                                {theme.description}
                                            </p>
                                        </article>
                                    ))}
                                </div>

                                {totalThemePages > 1 && (
                                    <div className="flex items-center justify-center gap-3 pt-1">
                                        <button
                                            type="button"
                                            disabled={safeThemePage <= 1}
                                            onClick={() =>
                                                setDatasetPage((prev) => Math.max(1, prev - 1))
                                            }
                                            aria-label={isEn ? 'Previous page' : 'Halaman sebelumnya'}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--nd-line)] text-[var(--nd-ink)] disabled:opacity-35 disabled:cursor-default cursor-pointer"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <span className="text-xs font-semibold tabular-nums text-[var(--nd-muted)]">
                                            {safeThemePage} / {totalThemePages}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={safeThemePage >= totalThemePages}
                                            onClick={() =>
                                                setDatasetPage((prev) =>
                                                    Math.min(totalThemePages, prev + 1),
                                                )
                                            }
                                            aria-label={isEn ? 'Next page' : 'Halaman berikutnya'}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--nd-line)] text-[var(--nd-ink)] disabled:opacity-35 disabled:cursor-default cursor-pointer"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                    ) : filteredClassLines.length === 0 ? (
                        <div className="nd-card text-center py-10 space-y-2">
                            <p className="text-sm font-semibold text-[var(--nd-ink)]">
                                {isEn
                                    ? 'No competency tracks match your search.'
                                    : 'Tidak ada jalur kompetensi yang cocok dengan pencarian.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredClassLines.map((cls) => (
                                <article key={cls.id} className="nd-card space-y-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                        {isEn ? 'Track' : 'Jalur'} #{cls.lineNumber} · {cls.domainFocus}
                                    </span>
                                    <h3 className="text-[15px] font-extrabold text-[var(--nd-ink)]">
                                        {cls.rankCName}
                                    </h3>
                                    <p className="text-xs font-semibold text-[var(--nd-subtle)]">
                                        {cls.rankCName} → {cls.rankBName} → {cls.rankAName} →{' '}
                                        {cls.rankSName}
                                    </p>
                                    <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                                        {cls.descriptionNormal}
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </NormalDashboardShell>
    );
}
