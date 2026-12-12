import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ShieldCheck, UserCheck, Users, UserX } from 'lucide-react';
import {
    GrimoireDatasetBook,
    ProjectThemeItem,
    RpgClassLineItem,
} from '@/Components/Admin/GrimoireDatasetBook';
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

export default function AdminDashboard({
    stats,
    roleBreakdown,
    recentUsers,
    classLines,
    projectThemes,
}: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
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

    const kpiCards = [
        {
            label: mode === 'rpg' ? 'Total Penghuni Tavern' : 'Total Pengguna',
            value: stats.totalUsers,
            hint: `${stats.activeUsers} aktif · ${stats.inactiveUsers} nonaktif`,
            icon: Users,
            paper: '/landing/board/paper-4.webp',
        },
        {
            label: mode === 'rpg' ? 'Pengguna Aktif' : 'Akun Aktif',
            value: stats.activeUsers,
            hint: 'Dapat login ke sistem',
            icon: UserCheck,
            paper: '/landing/board/paper-5.webp',
        },
        {
            label: mode === 'rpg' ? 'Pengelola & Penilai' : 'Pembina & Mentor',
            value: stats.managersCount,
            hint:
                mode === 'rpg'
                    ? 'Leader, Quest Master, Trainer, Boss'
                    : 'Sekolah, Cyberlabs, Mentor, Penilai',
            icon: ShieldCheck,
            paper: '/landing/board/paper-6.webp',
        },
        {
            label: mode === 'rpg' ? 'Traveler Terdaftar' : 'Siswa PKL',
            value: stats.travelersCount,
            hint: stats.inactiveUsers > 0 ? `${stats.inactiveUsers} nonaktif` : 'Semua aktif',
            icon: UserX,
            paper: '/landing/board/paper-1.webp',
        },
    ];

    const activeTabMeta = SUPER_ADMIN_TABS.find((t) => t.key === activeTab);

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
                    <div key="tab-overview" className="desk-paper-enter space-y-5">
                        {/* Ledger Intro Banner on Parchment Sheet (paper-1) */}
                        <section
                            className="relative px-6 sm:px-8 py-6 text-[#261710] drop-shadow-[0_10px_18px_rgba(8,4,2,0.68)]"
                            style={{
                                backgroundImage: "url('/landing/board/paper-1.webp')",
                                backgroundSize: '100% 100%',
                                backgroundRepeat: 'no-repeat',
                            }}
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                        {mode === 'rpg'
                                            ? 'Buku Besar Meja Game Master'
                                            : 'Pusat Kendali Sistem'}
                                    </p>
                                    <h2 className="mt-1 font-cinzel text-lg sm:text-xl font-bold text-[#1F120C]">
                                        {mode === 'rpg'
                                            ? 'Kendali Ekosistem CyberTavern'
                                            : 'Ringkasan Akun & Peran Sistem'}
                                    </h2>
                                    <p className="mt-1 text-xs text-[#4A3122] max-w-2xl">
                                        {mode === 'rpg'
                                            ? 'Pantau seluruh peran aktif di Tavern dari meja kerja sebelum membuka gulungan Guild, Periode PKL, dan Invite Token.'
                                            : 'Pantau distribusi peran pengguna sebelum mengaktifkan manajemen Sekolah, Periode PKL, dan Token Pendaftaran.'}
                                    </p>
                                </div>

                                <div className="shrink-0 rounded-[4px] border border-[#7A5434]/50 bg-[#EFE0C2]/80 px-3.5 py-2 text-right">
                                    <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B4830]">
                                        Mode Tampilan
                                    </span>
                                    <span className="font-cinzel text-xs font-bold uppercase tracking-[0.12em] text-[#2A1810]">
                                        {mode === 'rpg' ? 'RPG (Game Master)' : 'Normal (Super Admin)'}
                                    </span>
                                </div>
                            </div>
                        </section>

                        {/* 4 KPI Cards on Parchment Sheets */}
                        <section
                            aria-label="Ringkasan Statistik"
                            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                        >
                            {kpiCards.map((card) => {
                                const Icon = card.icon;
                                return (
                                    <div
                                        key={card.label}
                                        className="px-6 py-5 text-[#261710] drop-shadow-[0_8px_16px_rgba(8,4,2,0.62)] transition-transform duration-200 hover:-translate-y-0.5"
                                        style={{
                                            backgroundImage: `url('${card.paper}')`,
                                            backgroundSize: '100% 100%',
                                            backgroundRepeat: 'no-repeat',
                                        }}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]">
                                                {card.label}
                                            </p>
                                            <Icon className="h-4 w-4 text-[#7A351E] shrink-0" />
                                        </div>
                                        <p className="mt-2 font-cinzel text-2xl font-bold text-[#1F120C]">
                                            {card.value}
                                        </p>
                                        <p className="mt-1 text-[11px] text-[#5E412D]">{card.hint}</p>
                                    </div>
                                );
                            })}
                        </section>

                        {/* Role Breakdown + Recent Users Table on Parchment Sheets */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                            <section
                                className="min-w-0 px-8 sm:px-9 pt-8 pb-7 text-[#261710] drop-shadow-[0_10px_18px_rgba(8,4,2,0.68)]"
                                style={{
                                    backgroundImage: "url('/landing/board/paper-6.webp')",
                                    backgroundSize: '100% 100%',
                                    backgroundRepeat: 'no-repeat',
                                }}
                            >
                                <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#2A1810]">
                                    {mode === 'rpg'
                                        ? 'Distribusi 6 Peran Tavern'
                                        : 'Distribusi 6 Role Sistem'}
                                </h3>
                                <p className="mt-1 text-[11px] text-[#5C3D28]">
                                    {mode === 'rpg'
                                        ? 'Jumlah akun terdaftar pada tiap peran RPG.'
                                        : 'Jumlah akun terdaftar berdasarkan hak akses.'}
                                </p>

                                <div className="mt-4 space-y-2">
                                    {roleBreakdown.map((item) => {
                                        const primaryName =
                                            mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                                        const secondaryName =
                                            mode === 'rpg' ? item.normalLabel : item.rpgLabel;
                                        return (
                                            <div
                                                key={item.role}
                                                className="flex items-center justify-between rounded-[3px] border border-[#6E4A2E]/35 bg-[#EAD7B1]/55 px-3 py-2"
                                            >
                                                <div>
                                                    <p className="text-xs font-bold text-[#22130C]">
                                                        {primaryName}
                                                    </p>
                                                    <p className="text-[11px] text-[#5C3D28]">
                                                        {secondaryName}
                                                    </p>
                                                </div>
                                                <span className="rounded-[3px] border border-[#7A5434]/55 bg-[#2A1911] px-2.5 py-0.5 font-cinzel text-xs font-bold text-[#F6E3B0]">
                                                    {item.count}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            <section
                                className="min-w-0 lg:col-span-2 px-7 sm:px-9 py-7 text-[#261710] drop-shadow-[0_10px_18px_rgba(8,4,2,0.68)] overflow-hidden"
                                style={{
                                    backgroundImage: "url('/landing/board/paper-5.webp')",
                                    backgroundSize: '100% 100%',
                                    backgroundRepeat: 'no-repeat',
                                }}
                            >
                                <div>
                                    <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#2A1810]">
                                        Daftar Pengguna Terbaru
                                    </h3>
                                    <p className="mt-1 text-[11px] text-[#5C3D28]">
                                        Data langsung dari tabel users (maksimal 10 akun terbaru).
                                    </p>
                                </div>

                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b-2 border-[#6E4A2E]/45 text-[10px] font-bold uppercase tracking-[0.12em] text-[#5C3A24]">
                                                <th className="py-2.5 px-3">Nama</th>
                                                <th className="py-2.5 px-3">Email</th>
                                                <th className="py-2.5 px-3">Peran</th>
                                                <th className="py-2.5 px-3">Status</th>
                                                <th className="py-2.5 px-3 text-right">Terdaftar</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#6E4A2E]/25 text-xs">
                                            {recentUsers.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="py-6 text-center text-[#5C3D28]"
                                                    >
                                                        Belum ada data pengguna di database.
                                                    </td>
                                                </tr>
                                            ) : (
                                                recentUsers.map((account) => (
                                                    <tr
                                                        key={account.id}
                                                        className="hover:bg-[#8B623C]/10 transition-colors"
                                                    >
                                                        <td className="py-2.5 px-3 font-bold text-[#1F120C] whitespace-nowrap">
                                                            {account.name}
                                                        </td>
                                                        <td className="py-2.5 px-3 text-[#4A3122] whitespace-nowrap">
                                                            {account.email}
                                                        </td>
                                                        <td className="py-2.5 px-3 whitespace-nowrap">
                                                            <span className="inline-block rounded-[3px] border border-[#6E4A2E]/50 bg-[#3B2416] px-2 py-0.5 text-[11px] font-semibold text-[#F6E3B0]">
                                                                {mode === 'rpg'
                                                                    ? account.rpgLabel
                                                                    : account.normalLabel}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 px-3 whitespace-nowrap">
                                                            {account.isActive ? (
                                                                <span className="inline-block rounded-[3px] border border-[#245A3B] bg-[#1F4D34] px-2 py-0.5 text-[11px] font-semibold text-[#E6F5EC]">
                                                                    Aktif
                                                                </span>
                                                            ) : (
                                                                <span className="inline-block rounded-[3px] border border-[#7A2424] bg-[#691D1D] px-2 py-0.5 text-[11px] font-semibold text-[#FDE8E8]">
                                                                    Nonaktif
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 px-3 text-right text-[#5C3D28] whitespace-nowrap">
                                                            {account.createdAt}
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
                            Klik tab <span className="underline">Ringkasan</span> di tepi meja untuk
                            kembali melihat Buku Besar &amp; daftar akun aktif.
                        </p>
                    </section>
                )}
            </DashboardLayout>
        </>
    );
}
