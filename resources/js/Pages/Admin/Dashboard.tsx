import type React from 'react';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head } from '@inertiajs/react';
import {
    AccountRowItem,
    AccountScrollPanel,
} from '@/Components/Admin/AccountScrollPanel';
import { NormalAdminDashboard } from '@/Components/Admin/NormalAdminDashboard';
import {
    GrimoireDatasetBook,
    ProjectThemeItem,
    RpgClassLineItem,
} from '@/Components/Admin/GrimoireDatasetBook';
import {
    GrimoireInviteTokenBook,
    InviteTokenItem,
} from '@/Components/Admin/GrimoireInviteTokenBook';
import {
    GuildItem,
    GuildScrollPanel,
    PklPeriodItem,
} from '@/Components/Admin/GuildScrollPanel';
import { FantasyGrimoireBook } from '@/Components/Admin/FantasyGrimoireBook';
import { AdminTabKey, DashboardLayout } from '@/Layouts/DashboardLayout';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { UiMode, UserRoleValue } from '@/types/auth';

export interface RoleBreakdownItem {
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    count: number;
}

export interface RecentUserItem {
    id: number;
    name: string;
    email: string;
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    isActive: boolean;
    createdAt: string;
}

export interface AdminDashboardProps {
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

const USERS_PER_PAGE = 5;

export default function AdminDashboard({
    stats,
    roleBreakdown,
    recentUsers,
    classLines,
    projectThemes,
    inviteTokens,
    guilds,
    pklPeriods,
    accounts,
}: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
    const [overviewPage, setOverviewPage] = useState(0);
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [mode, setMode] = useState<UiMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        const saved =
            window.localStorage.getItem('landing_mode') ??
            window.localStorage.getItem('cybertavern_ui_mode');
        return saved === 'normal' ? 'normal' : 'rpg';
    });

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    useEffect(() => {
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    const toggleMode = (event?: React.MouseEvent<HTMLButtonElement>) => {
        const next: UiMode = mode === 'rpg' ? 'normal' : 'rpg';
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (event && !reducedMotion) {
            void runInkViewTransition(
                event,
                () => {
                    flushSync(() => setMode(next));
                },
                850,
                'circle',
                reducedMotion,
            );
            return;
        }
        setMode(next);
    };

    const pageTitle = mode === 'rpg' ? 'Dashboard Game Master' : 'Dashboard Super Admin';

    const totalUserPages = Math.max(1, Math.ceil(recentUsers.length / USERS_PER_PAGE));
    const safeOverviewPage = Math.min(overviewPage, totalUserPages - 1);
    const visibleUsers = recentUsers.slice(
        safeOverviewPage * USERS_PER_PAGE,
        safeOverviewPage * USERS_PER_PAGE + USERS_PER_PAGE,
    );

    const kpiEntries = [
        {
            label: mode === 'rpg' ? 'Penghuni Tavern' : 'Total Pengguna',
            value: stats.totalUsers,
            hint: `${stats.activeUsers} aktif · ${stats.inactiveUsers} tersegel`,
        },
        {
            label: mode === 'rpg' ? 'Segel Aktif' : 'Pengguna Aktif',
            value: stats.activeUsers,
            hint: mode === 'rpg' ? 'Bebas melintas gerbang' : 'Dapat masuk ke sistem',
        },
        {
            label: mode === 'rpg' ? 'Dewan Pengurus' : 'Pembina & Mentor',
            value: stats.managersCount,
            hint: mode === 'rpg' ? 'Leader · QM · Trainer · Boss' : 'Sekolah · Mentor · Penilai',
        },
        {
            label: mode === 'rpg' ? 'Para Traveler' : 'Siswa PKL',
            value: stats.travelersCount,
            hint:
                stats.inactiveUsers > 0
                    ? `${stats.inactiveUsers} nonaktif`
                    : mode === 'rpg'
                      ? 'Siap menjalankan Quest'
                      : 'Semua aktif',
        },
    ];

    // ==================== RINGKASAN LEFT & RIGHT BOOK PAGES ====================
    const overviewLeftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Kitab Induk Meja Game Master' : 'Ringkasan Sistem'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08] leading-snug">
                    {mode === 'rpg' ? 'Tatanan CyberTavern' : 'Ikhtisar Akun & Peran'}
                </h2>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Kronik seluruh penghuni Tavern, para Dewan, dan Traveler yang bernaung di bawah menara.'
                        : 'Rekapitulasi distribusi peran pengguna aktif di dalam sistem.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                {/* 4 Manuscript Ink Stat Blocks (blended directly into parchment) */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-[#6E4A2E]/35 pb-3.5">
                    {kpiEntries.map((entry) => (
                        <div key={entry.label} className="min-w-0">
                            <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                {entry.label}
                            </p>
                            <p className="mt-0.5 font-cinzel text-2xl font-bold text-[#1E0F08] leading-none">
                                {entry.value}
                            </p>
                            <p className="mt-0.5 text-[11px] italic text-[#5C3A24] truncate">
                                {entry.hint}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Role Breakdown with dotted ledger leaders */}
                <div className="mt-3.5">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                        {mode === 'rpg' ? 'Distribusi 6 Peran Tavern' : 'Distribusi 6 Role Sistem'}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                        {roleBreakdown.map((item) => {
                            const primary = mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                            const secondary = mode === 'rpg' ? item.normalLabel : item.rpgLabel;
                            return (
                                <li
                                    key={item.role}
                                    className="flex items-baseline gap-2 text-sm text-[#2B170D]"
                                >
                                    <span className="font-bold leading-tight">
                                        {primary}{' '}
                                        <span className="text-[11px] font-normal italic text-[#6E4A2E]">
                                            ({secondary})
                                        </span>
                                    </span>
                                    <span className="flex-1 border-b border-dotted border-[#6E4A2E]/45" />
                                    <span className="font-cinzel text-xs font-bold text-[#5B1A0B]">
                                        {item.count}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            <div className="mt-3 border-t border-[#6E4A2E]/25 pt-2 flex items-center justify-between text-[11px] italic text-[#6E4A2E]">
                <span>Mode: {mode === 'rpg' ? 'RPG (Game Master)' : 'Normal (Super Admin)'}</span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em]">
                    Lembar Kiri
                </span>
            </div>
        </div>
    );

    const overviewRightPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Kronik Gerbang Masuk' : 'Jurnal Registrasi'}
                </p>
                <h3 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Pendatang Terbaru' : 'Pengguna Terbaru'}
                </h3>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Nama-nama terakhir yang menapaki gerbang Tavern dan disahkan sumpahnya.'
                        : 'Tercatat langsung dari buku induk tabel pengguna.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                {visibleUsers.length === 0 ? (
                    <p className="py-10 text-center italic text-sm text-[#6E4A2E]">
                        Belum ada catatan penghuni di dalam kitab ini.
                    </p>
                ) : (
                    <ul className="divide-y divide-[#6E4A2E]/25">
                        {visibleUsers.map((account) => (
                            <li key={account.id} className="py-2.5 first:pt-0">
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-cinzel text-xs font-bold text-[#1E0F08] truncate">
                                        {account.name}
                                    </span>
                                    <span
                                        className={`shrink-0 font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                            account.isActive
                                                ? 'text-[#1E5631] border-[#1E5631]/55'
                                                : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                        }`}
                                    >
                                        {account.isActive ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                <p className="text-xs italic text-[#5C3A24] truncate">
                                    {account.email}
                                </p>
                                <div className="mt-1 flex items-center justify-between text-[11px] text-[#6E4A2E]">
                                    <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7A351E]">
                                        {mode === 'rpg' ? account.rpgLabel : account.normalLabel}
                                    </span>
                                    <span className="italic">{account.createdAt}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="mt-3 border-t border-[#6E4A2E]/25 pt-2 flex items-center justify-between text-[11px] italic text-[#6E4A2E]">
                <span>Total tercatat: {recentUsers.length} akun terbaru</span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em]">
                    Hal. {safeOverviewPage + 1} / {totalUserPages}
                </span>
            </div>
        </div>
    );

    if (mode === 'normal') {
        return (
            <>
                <Head title="Dashboard Super Admin — Cyberlabs" />
                <NormalAdminDashboard
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                    lang={lang}
                    onChangeLang={setLang}
                    onToggleMode={toggleMode}
                    stats={stats}
                    roleBreakdown={roleBreakdown}
                    recentUsers={recentUsers}
                    classLines={classLines}
                    projectThemes={projectThemes}
                    inviteTokens={inviteTokens}
                    guilds={guilds}
                    pklPeriods={pklPeriods}
                    accounts={accounts}
                />
            </>
        );
    }

    return (
        <>
            <Head title={pageTitle} />

            <DashboardLayout
                title={pageTitle}
                mode={mode}
                onToggleMode={toggleMode}
                activeKey={activeTab}
                onSelectTab={setActiveTab}
            >
                {activeTab === 'overview' ? (
                    <div key="tab-overview" className="desk-paper-enter">
                        <FantasyGrimoireBook
                            leftPage={overviewLeftPage}
                            rightPage={overviewRightPage}
                            canPrev={safeOverviewPage > 0}
                            canNext={safeOverviewPage < totalUserPages - 1}
                            onPrevPage={() => setOverviewPage((p) => Math.max(0, p - 1))}
                            onNextPage={() =>
                                setOverviewPage((p) => Math.min(totalUserPages - 1, p + 1))
                            }
                            pageLabel={
                                totalUserPages > 1
                                    ? `Hal. ${safeOverviewPage + 1} / ${totalUserPages}`
                                    : 'Ringkasan'
                            }
                            spreadKey={`overview-${safeOverviewPage}`}
                        />
                    </div>
                ) : activeTab === 'dataset' ? (
                    <GrimoireDatasetBook
                        mode={mode}
                        classLines={classLines}
                        projectThemes={projectThemes}
                    />
                ) : activeTab === 'tokens' ? (
                    <GrimoireInviteTokenBook
                        mode={mode}
                        inviteTokens={inviteTokens}
                        guilds={guilds}
                        pklPeriods={pklPeriods}
                    />
                ) : activeTab === 'guilds' ? (
                    <GuildScrollPanel mode={mode} guilds={guilds} pklPeriods={pklPeriods} />
                ) : (
                    <AccountScrollPanel mode={mode} accounts={accounts} guilds={guilds} />
                )}
            </DashboardLayout>
        </>
    );
}
