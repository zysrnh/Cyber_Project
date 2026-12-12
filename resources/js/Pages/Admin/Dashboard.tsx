import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import {
    GrimoireDatasetBook,
    ProjectThemeItem,
    RpgClassLineItem,
} from '@/Components/Admin/GrimoireDatasetBook';
import { FantasyGrimoireBook } from '@/Components/Admin/FantasyGrimoireBook';
import { AdminTabKey, DashboardLayout, SUPER_ADMIN_TABS } from '@/Layouts/DashboardLayout';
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
}

const UPCOMING_MODULE_NOTES: Record<
    Exclude<AdminTabKey, 'overview' | 'dataset'>,
    { rpgDesc: string; normalDesc: string; paper: string }
> = {
    guilds: {
        rpgDesc:
            'Lembaran ini akan menampung pendaftaran Guild (Sekolah mitra), kontrak Periode PKL (1, 3, 6 bulan / custom), serta status aktif setiap periode.',
        normalDesc:
            'Halaman ini akan mengelola daftar Sekolah mitra PKL, pengaturan Periode PKL (1, 3, 6 bulan / custom), dan masa berlaku tiap gelombang.',
        paper: '/landing/board/paper-2.webp',
    },
    accounts: {
        rpgDesc:
            'Lembaran ini akan mengelola pembuatan & status akun Guild Leader, Quest Master, Trainer, Main Boss, serta kontrol akses Traveler.',
        normalDesc:
            'Halaman ini akan mengelola pembuatan akun Pembina Sekolah, Pembina Cyberlabs, Mentor, Penilai Utama, serta aktivasi akun Siswa PKL.',
        paper: '/landing/board/paper-4.webp',
    },
    tokens: {
        rpgDesc:
            'Lembaran ini akan menerbitkan Invite Token terikat Guild & Periode beserta tanggal kadaluarsa untuk disebarkan oleh Guild Leader.',
        normalDesc:
            'Halaman ini akan membuat Token Pendaftaran yang otomatis mengikat siswa ke Sekolah & Periode tertentu lengkap dengan batas waktu berlaku.',
        paper: '/landing/board/paper-5.webp',
    },
};

const USERS_PER_PAGE = 5;

export default function AdminDashboard({
    stats,
    roleBreakdown,
    recentUsers,
    classLines,
    projectThemes,
}: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
    const [overviewPage, setOverviewPage] = useState(0);
    const [mode, setMode] = useState<UiMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('cybertavern_ui_mode') === 'normal' ? 'normal' : 'rpg';
    });

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
    }, [mode]);

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const pageTitle = mode === 'rpg' ? 'Dashboard Game Master' : 'Dashboard Super Admin';
    const activeTabMeta = SUPER_ADMIN_TABS.find((t) => t.key === activeTab);

    const totalUserPages = Math.max(1, Math.ceil(recentUsers.length / USERS_PER_PAGE));
    const safeOverviewPage = Math.min(overviewPage, totalUserPages - 1);
    const visibleUsers = recentUsers.slice(
        safeOverviewPage * USERS_PER_PAGE,
        safeOverviewPage * USERS_PER_PAGE + USERS_PER_PAGE,
    );

    const kpiEntries = [
        {
            label: mode === 'rpg' ? 'Total Penghuni' : 'Total Pengguna',
            value: stats.totalUsers,
            hint: `${stats.activeUsers} aktif · ${stats.inactiveUsers} nonaktif`,
        },
        {
            label: mode === 'rpg' ? 'Akun Aktif' : 'Pengguna Aktif',
            value: stats.activeUsers,
            hint: 'Dapat masuk ke sistem',
        },
        {
            label: mode === 'rpg' ? 'Pengelola & Penilai' : 'Pembina & Mentor',
            value: stats.managersCount,
            hint: mode === 'rpg' ? 'Leader · QM · Trainer · Boss' : 'Sekolah · Mentor · Penilai',
        },
        {
            label: mode === 'rpg' ? 'Traveler' : 'Siswa PKL',
            value: stats.travelersCount,
            hint: stats.inactiveUsers > 0 ? `${stats.inactiveUsers} nonaktif` : 'Semua aktif',
        },
    ];

    // ==================== RINGKASAN LEFT & RIGHT BOOK PAGES ====================
    const overviewLeftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Kitab Besar Meja Game Master' : 'Ringkasan Sistem'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08] leading-snug">
                    {mode === 'rpg' ? 'Kendali Ekosistem' : 'Ikhtisar Akun & Peran'}
                </h2>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Catatan resmi penghuni Tavern pada meja kerja lantai dua.'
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
                    Jurnal Registrasi
                </p>
                <h3 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Penghuni Terbaru' : 'Pengguna Terbaru'}
                </h3>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    Tercatat langsung dari buku induk tabel pengguna.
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
                ) : (
                    <section
                        key={`tab-${activeTab}`}
                        className="desk-paper-enter mx-auto max-w-2xl px-7 sm:px-10 py-8 text-[#261710] drop-shadow-[0_12px_22px_rgba(8,4,2,0.72)]"
                        style={{
                            backgroundImage: `url('${UPCOMING_MODULE_NOTES[activeTab].paper}')`,
                            backgroundSize: '100% 100%',
                            backgroundRepeat: 'no-repeat',
                        }}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                    {mode === 'rpg' ? 'Gulungan Meja Kerja' : 'Modul Pengelolaan'}
                                </p>
                                <h2 className="mt-1 font-cinzel text-lg sm:text-xl font-bold text-[#1F120C]">
                                    {activeTabMeta
                                        ? mode === 'rpg'
                                            ? activeTabMeta.rpgLabel
                                            : activeTabMeta.normalLabel
                                        : ''}
                                </h2>
                            </div>
                            <span className="shrink-0 rounded-[3px] border border-[#7A2424] bg-[#691D1D] px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#FDE8E8]">
                                Segera Hadir
                            </span>
                        </div>

                        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#4A3122]">
                            {mode === 'rpg'
                                ? UPCOMING_MODULE_NOTES[activeTab].rpgDesc
                                : UPCOMING_MODULE_NOTES[activeTab].normalDesc}
                        </p>

                        <p className="mt-4 text-[11px] font-semibold text-[#6B4830]">
                            Klik tab <span className="underline">Ringkasan</span> di navigasi atas
                            untuk kembali membuka Kitab Besar Game Master.
                        </p>
                    </section>
                )}
            </DashboardLayout>
        </>
    );
}
