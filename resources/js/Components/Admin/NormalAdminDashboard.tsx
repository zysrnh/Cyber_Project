import type React from 'react';
import { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarDays,
    Check,
    Copy,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Menu,
    Power,
    Search,
    Swords,
    Trash2,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import type { AccountRowItem } from '@/Components/Admin/AccountScrollPanel';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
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
import type { RecentUserItem, RoleBreakdownItem } from '@/Pages/Admin/Dashboard';
import type { SharedPageProps, UserRoleValue } from '@/types/auth';

export interface NormalAdminDashboardProps {
    activeTab: AdminTabKey;
    onSelectTab: (tab: AdminTabKey) => void;
    onToggleMode: () => void;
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

const NAV_ITEMS: Array<{
    key: AdminTabKey;
    label: string;
    icon: typeof LayoutDashboard;
}> = [
    { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    { key: 'guilds', label: 'Sekolah & Periode', icon: Building2 },
    { key: 'accounts', label: 'Akun', icon: Users },
    { key: 'tokens', label: 'Token', icon: KeyRound },
    { key: 'dataset', label: 'Dataset', icon: BookOpen },
];

const ROLE_OPTIONS: Array<{ value: UserRoleValue; label: string }> = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'guild_leader', label: 'Pembina Sekolah' },
    { value: 'quest_master', label: 'Pembina Cyberlabs' },
    { value: 'trainer', label: 'Mentor' },
    { value: 'main_boss', label: 'Penilai Utama' },
    { value: 'traveler', label: 'Siswa PKL' },
];

const TARGET_ROLE_OPTIONS: Array<{ value: UserRoleValue; label: string }> = [
    { value: 'traveler', label: 'Siswa PKL' },
    { value: 'guild_leader', label: 'Pembina Sekolah' },
    { value: 'quest_master', label: 'Pembina Cyberlabs' },
    { value: 'trainer', label: 'Mentor Teknis' },
    { value: 'main_boss', label: 'Penilai Utama' },
];

const DURATION_LABELS: Record<DurationType, string> = {
    '1_month': '1 Bulan',
    '3_months': '3 Bulan',
    '6_months': '6 Bulan',
    custom: 'Custom',
};

const WASH_BG = 'linear-gradient(108deg, #fce1fd, #ffede0)';

const INPUT_CLASS =
    'w-full h-10 rounded-xl border border-[#19151b]/20 bg-white px-3.5 font-sans text-sm text-[#19151b] placeholder:text-[#19151b]/40 transition-colors focus:outline-none focus:border-[#19151b] focus:ring-2 focus:ring-[#19151b]/10';

const LABEL_CLASS =
    'block font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#19151b]/65 mb-1.5';

const PRIMARY_BTN =
    'inline-flex items-center justify-center gap-2 rounded-full bg-[#19151b] px-5 h-10 font-sans text-xs font-semibold text-white hover:opacity-80 disabled:opacity-45 cursor-pointer transition-opacity';

const ICON_BTN =
    'inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#19151b]/20 text-[#19151b]/75 hover:bg-[linear-gradient(108deg,#fce1fd,#ffede0)] hover:border-[#19151b]/35 hover:text-[#19151b] cursor-pointer transition-colors';

function addMonthsIso(startIso: string, months: number): string {
    if (!startIso) return '';
    const d = new Date(`${startIso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
}

export function NormalAdminDashboard({
    activeTab,
    onSelectTab,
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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

    const matchingPeriods = tokGuildId
        ? pklPeriods.filter((p) => String(p.guildId) === tokGuildId)
        : pklPeriods;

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

    const selectTab = (tab: AdminTabKey) => {
        onSelectTab(tab);
        setMobileMenuOpen(false);
    };

    return (
        <div className="min-h-screen w-full bg-white text-[#19151b] font-sans antialiased flex flex-col relative overflow-x-clip">
            {/* Subtle pastel atmospheric wash mirroring NormalLandingView */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -right-28 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl z-0"
                style={{ background: WASH_BG }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed bottom-0 -left-32 h-[360px] w-[360px] rounded-full opacity-40 blur-3xl z-0"
                style={{ background: WASH_BG }}
            />

            {/* Minimal Folio Top Navbar */}
            <header className="sticky top-0 z-30 h-[72px] border-b border-[#19151b]/12 bg-white/85 backdrop-blur-md">
                <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                    <div className="flex flex-col justify-center min-w-0">
                        <Link
                            href="/"
                            aria-label="CyberTavern"
                            className="inline-flex items-center hover:opacity-75 transition-opacity shrink-0"
                        >
                            <BrandLogo variant="normal" theme="light" className="h-6 sm:h-7 w-auto" />
                        </Link>
                        {authUser && (
                            <span className="inline-flex items-center gap-1.5 text-[10px] leading-tight text-[#19151b]/65 truncate max-w-[240px]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#19151b] shrink-0"
                                    aria-hidden="true"
                                />
                                <span className="truncate">
                                    Super Admin ·{' '}
                                    <strong className="font-semibold text-[#19151b]">
                                        {authUser.name}
                                    </strong>
                                </span>
                            </span>
                        )}
                    </div>

                    <div className="hidden lg:flex items-center gap-7">
                        <nav aria-label="Navigasi Admin" className="flex items-center gap-7">
                            {NAV_ITEMS.map((item) => {
                                const isActive = activeTab === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => selectTab(item.key)}
                                        className={`relative py-1.5 font-sans text-[13px] font-semibold cursor-pointer transition-opacity ${
                                            isActive
                                                ? 'text-[#19151b]'
                                                : 'text-[#19151b]/60 hover:text-[#19151b]'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        {isActive && (
                                            <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#19151b]" />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="flex items-center gap-2 pl-2">
                            <button
                                type="button"
                                onClick={onToggleMode}
                                title="Mode RPG"
                                aria-label="Mode RPG"
                                className={ICON_BTN}
                            >
                                <Swords className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                title="Keluar"
                                aria-label="Keluar"
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#19151b] px-4 font-sans text-xs font-semibold text-white hover:opacity-80 cursor-pointer transition-opacity"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                <span>Keluar</span>
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                        className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#19151b]/20 text-[#19151b]"
                    >
                        {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="lg:hidden border-b border-[#19151b]/12 bg-white px-5 py-4 space-y-3 shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                            {NAV_ITEMS.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => selectTab(item.key)}
                                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-sans text-xs font-semibold ${
                                            isActive
                                                ? 'border-[#19151b] bg-[#19151b] text-white'
                                                : 'border-[#19151b]/15 bg-white text-[#19151b]'
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5 shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="pt-2 border-t border-[#19151b]/10 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    onToggleMode();
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#19151b]/20 px-4 font-sans text-xs font-semibold text-[#19151b]"
                            >
                                <Swords className="h-3.5 w-3.5" />
                                <span>Mode RPG</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-[#19151b] px-4 font-sans text-xs font-semibold text-white"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                <span>Keluar</span>
                            </button>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 py-8 space-y-6">
                {/* ==================== TAB: OVERVIEW ==================== */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                {
                                    label: 'Total Pengguna',
                                    value: stats.totalUsers,
                                    hint: `${stats.activeUsers} aktif · ${stats.inactiveUsers} nonaktif`,
                                },
                                {
                                    label: 'Pengguna Aktif',
                                    value: stats.activeUsers,
                                    hint: 'Dapat masuk ke sistem',
                                },
                                {
                                    label: 'Pembina & Mentor',
                                    value: stats.managersCount,
                                    hint: 'Sekolah · Mentor · Penilai',
                                },
                                {
                                    label: 'Siswa PKL',
                                    value: stats.travelersCount,
                                    hint:
                                        stats.inactiveUsers > 0
                                            ? `${stats.inactiveUsers} nonaktif`
                                            : 'Semua aktif',
                                },
                            ].map((kpi) => (
                                <div
                                    key={kpi.label}
                                    className="rounded-2xl border border-[#19151b]/12 bg-white p-5 sm:p-6 space-y-2"
                                >
                                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#19151b]/55">
                                        {kpi.label}
                                    </p>
                                    <p className="font-sans text-4xl font-black tracking-[-0.04em] text-[#19151b] leading-none">
                                        {kpi.value}
                                    </p>
                                    <p className="text-xs text-[#19151b]/60">{kpi.hint}</p>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Role Breakdown */}
                            <section className="lg:col-span-5 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                                <div>
                                    <h2
                                        className="font-sans text-lg font-extrabold tracking-[-0.02em] text-[#19151b] normal-case"
                                        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                    >
                                        Distribusi Role
                                    </h2>
                                    <p className="text-xs text-[#19151b]/55">
                                        Jumlah akun berdasarkan peran aktif.
                                    </p>
                                </div>
                                <ul className="divide-y divide-[#19151b]/10">
                                    {roleBreakdown.map((item) => (
                                        <li
                                            key={item.role}
                                            className="py-3 flex items-center justify-between text-sm"
                                        >
                                            <span className="font-medium text-[#19151b]">
                                                {item.normalLabel}
                                            </span>
                                            <span className="rounded-full bg-[#19151b]/6 px-3 py-0.5 font-sans text-xs font-bold text-[#19151b]">
                                                {item.count}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            {/* Recent Users */}
                            <section className="lg:col-span-7 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <h2
                                            className="font-sans text-lg font-extrabold tracking-[-0.02em] text-[#19151b] normal-case"
                                            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                        >
                                            Pengguna Terbaru
                                        </h2>
                                        <p className="text-xs text-[#19151b]/55">
                                            Akun terakhir yang terdaftar ke sistem.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => selectTab('accounts')}
                                        className="rounded-full border border-[#19151b]/20 px-3.5 py-1.5 font-sans text-xs font-semibold text-[#19151b] hover:bg-[#19151b] hover:text-white cursor-pointer transition-colors"
                                    >
                                        Lihat semua
                                    </button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-[#19151b]/12 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#19151b]/50">
                                                <th className="py-2.5 pr-4">Pengguna</th>
                                                <th className="py-2.5 pr-4">Role</th>
                                                <th className="py-2.5 pr-4">Status</th>
                                                <th className="py-2.5 text-right">Tanggal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#19151b]/8">
                                            {recentUsers.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="py-8 text-center text-xs text-[#19151b]/50"
                                                    >
                                                        Belum ada pengguna terdaftar.
                                                    </td>
                                                </tr>
                                            ) : (
                                                recentUsers.map((user) => (
                                                    <tr key={user.id}>
                                                        <td className="py-3.5 pr-4">
                                                            <p className="font-semibold text-[#19151b]">
                                                                {user.name}
                                                            </p>
                                                            <p className="text-xs text-[#19151b]/55">
                                                                {user.email}
                                                            </p>
                                                        </td>
                                                        <td className="py-3.5 pr-4 text-xs text-[#19151b]/75 whitespace-nowrap">
                                                            {user.normalLabel}
                                                        </td>
                                                        <td className="py-3.5 pr-4 whitespace-nowrap">
                                                            <span
                                                                className={`inline-block rounded-full px-2.5 py-0.5 font-sans text-[10.5px] font-semibold ${
                                                                    user.isActive
                                                                        ? 'bg-[#19151b] text-white'
                                                                        : 'border border-[#19151b]/20 text-[#19151b]/55'
                                                                }`}
                                                            >
                                                                {user.isActive ? 'Aktif' : 'Nonaktif'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 text-right text-xs text-[#19151b]/50 whitespace-nowrap">
                                                            {user.createdAt}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </div>
                    </div>
                )}

                {/* ==================== TAB: GUILDS & PERIODS ==================== */}
                {activeTab === 'guilds' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        {/* Schools / Guilds */}
                        <section className="rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-5">
                            <div className="flex items-center gap-2.5 text-[#19151b]">
                                <Building2 className="h-4 w-4" />
                                <h2
                                    className="font-sans text-lg font-extrabold tracking-[-0.02em] normal-case"
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                >
                                    Daftar Sekolah
                                </h2>
                            </div>

                            <form
                                onSubmit={submitGuild}
                                className="rounded-xl border border-[#19151b]/10 bg-[#f7f6f9] p-4 space-y-3"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="n-guild-name" className={LABEL_CLASS}>
                                            Nama Sekolah
                                        </label>
                                        <input
                                            id="n-guild-name"
                                            required
                                            value={guildName}
                                            onChange={(e) => setGuildName(e.target.value)}
                                            placeholder="SMK Negeri 1 Bandung"
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="n-guild-code" className={LABEL_CLASS}>
                                            Kode Sekolah
                                        </label>
                                        <input
                                            id="n-guild-code"
                                            required
                                            value={guildCode}
                                            onChange={(e) => setGuildCode(e.target.value.toUpperCase())}
                                            placeholder="SMKN1-BDG"
                                            className={`${INPUT_CLASS} uppercase`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="n-guild-city" className={LABEL_CLASS}>
                                        Kota
                                    </label>
                                    <input
                                        id="n-guild-city"
                                        required
                                        value={guildCity}
                                        onChange={(e) => setGuildCity(e.target.value)}
                                        placeholder="Bandung"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <button type="submit" disabled={submittingGuild} className={PRIMARY_BTN}>
                                    {submittingGuild ? 'Menyimpan...' : 'Tambah Sekolah'}
                                </button>
                            </form>

                            <ul className="divide-y divide-[#19151b]/10">
                                {guilds.length === 0 ? (
                                    <li className="py-6 text-center text-xs text-[#19151b]/50">
                                        Belum ada sekolah terdaftar.
                                    </li>
                                ) : (
                                    guilds.map((guild) => (
                                        <li
                                            key={guild.id}
                                            className="py-3.5 flex items-center justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-semibold text-sm text-[#19151b] truncate">
                                                    {guild.name}
                                                </p>
                                                <p className="text-xs text-[#19151b]/55">
                                                    {guild.code} · {guild.city} · {guild.periodsCount} periode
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
                                                    title={guild.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                                                        guild.isActive
                                                            ? 'border-[#19151b] bg-[#19151b] text-white'
                                                            : 'border-[#19151b]/20 text-[#19151b]/55'
                                                    }`}
                                                >
                                                    <Power className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!window.confirm(`Hapus sekolah ${guild.name}?`))
                                                            return;
                                                        router.delete(`/admin/guilds/${guild.id}`, {
                                                            preserveScroll: true,
                                                            preserveState: true,
                                                        });
                                                    }}
                                                    title="Hapus"
                                                    className={ICON_BTN}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </section>

                        {/* PKL Periods */}
                        <section className="rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-5">
                            <div className="flex items-center gap-2.5 text-[#19151b]">
                                <CalendarDays className="h-4 w-4" />
                                <h2
                                    className="font-sans text-lg font-extrabold tracking-[-0.02em] normal-case"
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                >
                                    Periode PKL
                                </h2>
                            </div>

                            <form
                                onSubmit={submitPeriod}
                                className="rounded-xl border border-[#19151b]/10 bg-[#f7f6f9] p-4 space-y-3"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="n-period-guild" className={LABEL_CLASS}>
                                            Sekolah
                                        </label>
                                        <select
                                            id="n-period-guild"
                                            value={periodGuildId}
                                            onChange={(e) => setPeriodGuildId(e.target.value)}
                                            className={INPUT_CLASS}
                                        >
                                            {guilds.map((g) => (
                                                <option key={g.id} value={g.id}>
                                                    {g.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="n-period-dur" className={LABEL_CLASS}>
                                            Durasi
                                        </label>
                                        <select
                                            id="n-period-dur"
                                            value={durationType}
                                            onChange={(e) =>
                                                handleDurationChange(e.target.value as DurationType)
                                            }
                                            className={INPUT_CLASS}
                                        >
                                            {Object.entries(DURATION_LABELS).map(([k, v]) => (
                                                <option key={k} value={k}>
                                                    {v}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="n-period-name" className={LABEL_CLASS}>
                                        Nama Periode
                                    </label>
                                    <input
                                        id="n-period-name"
                                        required
                                        value={periodName}
                                        onChange={(e) => setPeriodName(e.target.value)}
                                        placeholder="Gelombang 1 - 2026"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="n-period-start" className={LABEL_CLASS}>
                                            Mulai
                                        </label>
                                        <input
                                            id="n-period-start"
                                            type="date"
                                            required
                                            value={startDate}
                                            onChange={(e) => handleStartDateChange(e.target.value)}
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="n-period-end" className={LABEL_CLASS}>
                                            Selesai
                                        </label>
                                        <input
                                            id="n-period-end"
                                            type="date"
                                            required
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={submittingPeriod || guilds.length === 0}
                                    className={PRIMARY_BTN}
                                >
                                    {submittingPeriod ? 'Menyimpan...' : 'Tambah Periode'}
                                </button>
                            </form>

                            <ul className="divide-y divide-[#19151b]/10">
                                {pklPeriods.length === 0 ? (
                                    <li className="py-6 text-center text-xs text-[#19151b]/50">
                                        Belum ada periode PKL.
                                    </li>
                                ) : (
                                    pklPeriods.map((period) => (
                                        <li
                                            key={period.id}
                                            className="py-3.5 flex items-center justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-semibold text-sm text-[#19151b] truncate">
                                                    {period.name}
                                                </p>
                                                <p className="text-xs text-[#19151b]/55">
                                                    {period.guildName} · {DURATION_LABELS[period.durationType]} ·{' '}
                                                    {period.startDate} – {period.endDate}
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
                                                    title={period.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                                                        period.isActive
                                                            ? 'border-[#19151b] bg-[#19151b] text-white'
                                                            : 'border-[#19151b]/20 text-[#19151b]/55'
                                                    }`}
                                                >
                                                    <Power className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!window.confirm(`Hapus periode ${period.name}?`))
                                                            return;
                                                        router.delete(
                                                            `/admin/periods/${period.id}`,
                                                            { preserveScroll: true, preserveState: true },
                                                        );
                                                    }}
                                                    title="Hapus"
                                                    className={ICON_BTN}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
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
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <section className="lg:col-span-4 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                            <div className="flex items-center gap-2.5 text-[#19151b]">
                                <UserPlus className="h-4 w-4" />
                                <h2
                                    className="font-sans text-lg font-extrabold tracking-[-0.02em] normal-case"
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                >
                                    Buat Akun
                                </h2>
                            </div>
                            <form onSubmit={submitAccount} className="space-y-3">
                                <div>
                                    <label htmlFor="n-acc-name" className={LABEL_CLASS}>
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="n-acc-name"
                                        required
                                        value={accName}
                                        onChange={(e) => setAccName(e.target.value)}
                                        placeholder="Nama pengguna"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-acc-email" className={LABEL_CLASS}>
                                        Email
                                    </label>
                                    <input
                                        id="n-acc-email"
                                        type="email"
                                        required
                                        value={accEmail}
                                        onChange={(e) => setAccEmail(e.target.value)}
                                        placeholder="nama@cyberlabs.test"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-acc-pass" className={LABEL_CLASS}>
                                        Kata Sandi
                                    </label>
                                    <input
                                        id="n-acc-pass"
                                        type="password"
                                        required
                                        value={accPassword}
                                        onChange={(e) => setAccPassword(e.target.value)}
                                        placeholder="Minimal 8 karakter"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-acc-role" className={LABEL_CLASS}>
                                        Role
                                    </label>
                                    <select
                                        id="n-acc-role"
                                        value={accRole}
                                        onChange={(e) =>
                                            setAccRole(e.target.value as UserRoleValue)
                                        }
                                        className={INPUT_CLASS}
                                    >
                                        {ROLE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={submittingAcc}
                                    className={`${PRIMARY_BTN} w-full`}
                                >
                                    {submittingAcc ? 'Menyimpan...' : 'Simpan Akun'}
                                </button>
                            </form>
                        </section>

                        <section className="lg:col-span-8 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="relative flex-1">
                                    <Search className="h-4 w-4 text-[#19151b]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="text"
                                        value={accQuery}
                                        onChange={(e) => setAccQuery(e.target.value)}
                                        placeholder="Cari nama atau email..."
                                        className={`${INPUT_CLASS} pl-10 rounded-full`}
                                    />
                                </div>
                                <select
                                    value={roleFilter}
                                    onChange={(e) =>
                                        setRoleFilter(e.target.value as 'all' | UserRoleValue)
                                    }
                                    className={`${INPUT_CLASS} rounded-full sm:w-48`}
                                >
                                    <option value="all">Semua Role</option>
                                    {ROLE_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-[#19151b]/12 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#19151b]/50">
                                            <th className="py-2.5 pr-4">Pengguna</th>
                                            <th className="py-2.5 pr-4">Role</th>
                                            <th className="py-2.5 pr-4">Status</th>
                                            <th className="py-2.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#19151b]/8">
                                        {filteredAccounts.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="py-8 text-center text-xs text-[#19151b]/50"
                                                >
                                                    Tidak ada akun yang cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAccounts.map((acc) => {
                                                const isSelf = authUser?.id === acc.id;
                                                return (
                                                    <tr key={acc.id}>
                                                        <td className="py-3.5 pr-4">
                                                            <p className="font-semibold text-[#19151b]">
                                                                {acc.name}
                                                            </p>
                                                            <p className="text-xs text-[#19151b]/55">
                                                                {acc.email}
                                                            </p>
                                                        </td>
                                                        <td className="py-3.5 pr-4">
                                                            <select
                                                                disabled={isSelf}
                                                                value={acc.role}
                                                                onChange={(e) =>
                                                                    router.patch(
                                                                        `/admin/accounts/${acc.id}/role`,
                                                                        { role: e.target.value },
                                                                        {
                                                                            preserveScroll: true,
                                                                            preserveState: true,
                                                                        },
                                                                    )
                                                                }
                                                                className="h-8 rounded-full border border-[#19151b]/20 bg-white px-3 text-xs font-medium text-[#19151b] disabled:opacity-50"
                                                            >
                                                                {ROLE_OPTIONS.map((opt) => (
                                                                    <option
                                                                        key={opt.value}
                                                                        value={opt.value}
                                                                    >
                                                                        {opt.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="py-3.5 pr-4">
                                                            <span
                                                                className={`inline-block rounded-full px-2.5 py-0.5 font-sans text-[10.5px] font-semibold ${
                                                                    acc.isActive
                                                                        ? 'bg-[#19151b] text-white'
                                                                        : 'border border-[#19151b]/20 text-[#19151b]/55'
                                                                }`}
                                                            >
                                                                {acc.isActive ? 'Aktif' : 'Nonaktif'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 text-right whitespace-nowrap">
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
                                                                                ? 'Nonaktifkan'
                                                                                : 'Aktifkan'
                                                                        }
                                                                        className={ICON_BTN}
                                                                    >
                                                                        <Power className="h-3.5 w-3.5" />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (
                                                                                !window.confirm(
                                                                                    `Hapus akun ${acc.email}?`,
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
                                                                        title="Hapus"
                                                                        className={ICON_BTN}
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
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
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <section className="lg:col-span-4 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                            <div className="flex items-center gap-2.5 text-[#19151b]">
                                <KeyRound className="h-4 w-4" />
                                <h2
                                    className="font-sans text-lg font-extrabold tracking-[-0.02em] normal-case"
                                    style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                >
                                    Buat Token
                                </h2>
                            </div>
                            <form onSubmit={submitToken} className="space-y-3">
                                <div>
                                    <label htmlFor="n-tok-label" className={LABEL_CLASS}>
                                        Label Token
                                    </label>
                                    <input
                                        id="n-tok-label"
                                        required
                                        value={tokLabel}
                                        onChange={(e) => setTokLabel(e.target.value)}
                                        placeholder="SMKN 1 Batch Januari"
                                        className={INPUT_CLASS}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="n-tok-role" className={LABEL_CLASS}>
                                        Role Tujuan
                                    </label>
                                    <select
                                        id="n-tok-role"
                                        value={tokRole}
                                        onChange={(e) =>
                                            setTokRole(e.target.value as UserRoleValue)
                                        }
                                        className={INPUT_CLASS}
                                    >
                                        {TARGET_ROLE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="n-tok-guild" className={LABEL_CLASS}>
                                        Sekolah (Opsional)
                                    </label>
                                    <select
                                        id="n-tok-guild"
                                        value={tokGuildId}
                                        onChange={(e) => {
                                            setTokGuildId(e.target.value);
                                            setTokPeriodId('');
                                        }}
                                        className={INPUT_CLASS}
                                    >
                                        <option value="">— Tanpa sekolah —</option>
                                        {guilds.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="n-tok-period" className={LABEL_CLASS}>
                                        Periode (Opsional)
                                    </label>
                                    <select
                                        id="n-tok-period"
                                        value={tokPeriodId}
                                        onChange={(e) => setTokPeriodId(e.target.value)}
                                        className={INPUT_CLASS}
                                    >
                                        <option value="">— Tanpa periode —</option>
                                        {matchingPeriods.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="n-tok-max" className={LABEL_CLASS}>
                                            Kuota Pakai
                                        </label>
                                        <input
                                            id="n-tok-max"
                                            type="number"
                                            min={1}
                                            value={tokMaxUses}
                                            onChange={(e) => setTokMaxUses(e.target.value)}
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="n-tok-exp" className={LABEL_CLASS}>
                                            Berlaku Sampai
                                        </label>
                                        <input
                                            id="n-tok-exp"
                                            type="date"
                                            value={tokExpiresAt}
                                            onChange={(e) => setTokExpiresAt(e.target.value)}
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={submittingTok}
                                    className={`${PRIMARY_BTN} w-full`}
                                >
                                    {submittingTok ? 'Membuat...' : 'Generate Token'}
                                </button>
                            </form>
                        </section>

                        <section className="lg:col-span-8 rounded-2xl border border-[#19151b]/12 bg-white p-6 space-y-4">
                            <h2
                                className="font-sans text-lg font-extrabold tracking-[-0.02em] text-[#19151b] normal-case"
                                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                            >
                                Daftar Token ({inviteTokens.length})
                            </h2>
                            <ul className="divide-y divide-[#19151b]/10">
                                {inviteTokens.length === 0 ? (
                                    <li className="py-8 text-center text-xs text-[#19151b]/50">
                                        Belum ada token undangan.
                                    </li>
                                ) : (
                                    inviteTokens.map((token) => (
                                        <li
                                            key={token.id}
                                            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                        >
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <code className="rounded-full bg-[#19151b]/6 px-3 py-0.5 text-xs font-bold text-[#19151b] tracking-wider">
                                                        {token.code}
                                                    </code>
                                                    <span className="font-semibold text-sm text-[#19151b]">
                                                        {token.label}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 font-sans text-[10.5px] font-semibold ${
                                                            token.isActive && !token.isExpired
                                                                ? 'bg-[#19151b] text-white'
                                                                : 'border border-[#19151b]/20 text-[#19151b]/55'
                                                        }`}
                                                    >
                                                        {token.isExpired
                                                            ? 'Kedaluwarsa'
                                                            : token.isActive
                                                              ? 'Aktif'
                                                              : 'Nonaktif'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[#19151b]/55">
                                                    {token.targetRoleNormal}
                                                    {token.guildName ? ` · ${token.guildName}` : ''}
                                                    {token.periodName ? ` · ${token.periodName}` : ''} ·
                                                    Terpakai {token.usedCount}/{token.maxUses} · Exp:{' '}
                                                    {token.expiresAt}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(token)}
                                                    title="Salin kode"
                                                    className={ICON_BTN}
                                                >
                                                    {copiedId === token.id ? (
                                                        <Check className="h-3.5 w-3.5" />
                                                    ) : (
                                                        <Copy className="h-3.5 w-3.5" />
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
                                                    title={token.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                                    className={ICON_BTN}
                                                >
                                                    <Power className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (
                                                            !window.confirm(
                                                                `Hapus permanen Invite Token ${token.code}?`,
                                                            )
                                                        )
                                                            return;
                                                        router.delete(`/admin/tokens/${token.id}`, {
                                                            preserveScroll: true,
                                                            preserveState: true,
                                                        });
                                                    }}
                                                    title="Hapus"
                                                    className={ICON_BTN}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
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
                        <div className="inline-flex rounded-full border border-[#19151b]/15 bg-white p-1">
                            <button
                                type="button"
                                onClick={() => setDatasetTab('themes')}
                                className={`px-4 py-1.5 rounded-full font-sans text-xs font-semibold cursor-pointer transition-colors ${
                                    datasetTab === 'themes'
                                        ? 'bg-[#19151b] text-white'
                                        : 'text-[#19151b]/65 hover:text-[#19151b]'
                                }`}
                            >
                                Tema Proyek ({projectThemes.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setDatasetTab('classes')}
                                className={`px-4 py-1.5 rounded-full font-sans text-xs font-semibold cursor-pointer transition-colors ${
                                    datasetTab === 'classes'
                                        ? 'bg-[#19151b] text-white'
                                        : 'text-[#19151b]/65 hover:text-[#19151b]'
                                }`}
                            >
                                Jalur Kompetensi ({classLines.length})
                            </button>
                        </div>

                        {datasetTab === 'themes' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {projectThemes.map((theme) => (
                                    <article
                                        key={theme.id}
                                        className="rounded-2xl border border-[#19151b]/12 bg-white p-5 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#19151b]/50">
                                                {theme.category}
                                            </span>
                                            <span className="rounded-full bg-[#19151b]/6 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase text-[#19151b]">
                                                {theme.difficulty}
                                            </span>
                                        </div>
                                        <h3
                                            className="font-sans text-base font-extrabold tracking-[-0.02em] text-[#19151b] normal-case"
                                            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                        >
                                            {theme.title}
                                        </h3>
                                        <p className="text-xs text-[#19151b]/65 leading-relaxed">
                                            {theme.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {classLines.map((cls) => (
                                    <article
                                        key={cls.id}
                                        className="rounded-2xl border border-[#19151b]/12 bg-white p-5 space-y-2"
                                    >
                                        <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#19151b]/50">
                                            Jalur #{cls.lineNumber} · {cls.domainFocus}
                                        </span>
                                        <h3
                                            className="font-sans text-base font-extrabold tracking-[-0.02em] text-[#19151b] normal-case"
                                            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                                        >
                                            {cls.rankCName}
                                        </h3>
                                        <p className="text-xs text-[#19151b]/55">
                                            {cls.rankCName} → {cls.rankBName} → {cls.rankAName} →{' '}
                                            {cls.rankSName}
                                        </p>
                                        <p className="text-xs text-[#19151b]/75 leading-relaxed">
                                            {cls.descriptionNormal}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>

            <footer className="relative z-10 border-t border-[#19151b]/10 bg-white/80 px-5 sm:px-8 lg:px-12 py-5">
                <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#19151b]/55">
                    <span className="font-semibold text-[#19151b]">CyberTavern</span>
                    <span>Sistem Manajemen PKL Terpadu</span>
                </div>
            </footer>
        </div>
    );
}
