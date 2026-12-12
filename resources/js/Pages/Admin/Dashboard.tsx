import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { ShieldCheck, UserCheck, Users, UserX } from 'lucide-react';
import { DashboardLayout } from '@/Layouts/DashboardLayout';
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
}

export default function AdminDashboard({
    stats,
    roleBreakdown,
    recentUsers,
}: AdminDashboardProps) {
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
            accentBorder: 'border-t-[#D9A85A]',
        },
        {
            label: mode === 'rpg' ? 'Pengguna Aktif' : 'Akun Aktif',
            value: stats.activeUsers,
            hint: 'Dapat login ke sistem',
            icon: UserCheck,
            accentBorder: 'border-t-[#4A9368]',
        },
        {
            label: mode === 'rpg' ? 'Pengelola & Penilai' : 'Pembina & Mentor',
            value: stats.managersCount,
            hint:
                mode === 'rpg'
                    ? 'Leader, Quest Master, Trainer, Boss'
                    : 'Sekolah, Cyberlabs, Mentor, Penilai',
            icon: ShieldCheck,
            accentBorder: 'border-t-[#5F84B8]',
        },
        {
            label: mode === 'rpg' ? 'Traveler Terdaftar' : 'Siswa PKL',
            value: stats.travelersCount,
            hint: stats.inactiveUsers > 0 ? `${stats.inactiveUsers} nonaktif` : 'Semua aktif',
            icon: UserX,
            accentBorder: 'border-t-[#C27849]',
        },
    ];

    return (
        <>
            <Head title={pageTitle} />

            <DashboardLayout title={pageTitle} mode={mode} onToggleMode={toggleMode} activeKey="overview">
                {/* Intro Header */}
                <section className="rounded-[4px] border border-[#2E2830] bg-[#181519] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9A85A]">
                            {mode === 'rpg' ? 'Tavern Keeper Control Center' : 'Pusat Kendali Sistem'}
                        </p>
                        <h2 className="mt-1 font-cinzel text-lg sm:text-xl font-bold text-[#F5EFE6]">
                            {mode === 'rpg'
                                ? 'Kendali Ekosistem CyberTavern'
                                : 'Ringkasan Akun & Peran Sistem'}
                        </h2>
                        <p className="mt-1 text-xs text-[#A89E96] max-w-2xl">
                            {mode === 'rpg'
                                ? 'Pantau jumlah peran aktif di Tavern sebelum membuka manajemen Guild, Periode PKL, dan generator Invite Token.'
                                : 'Pantau distribusi peran pengguna sebelum mengaktifkan manajemen Sekolah, Periode PKL, dan Token Pendaftaran.'}
                        </p>
                    </div>

                    <div className="shrink-0 rounded-[4px] border border-[#352E38] bg-[#121013] px-3.5 py-2 text-right">
                        <span className="block text-[10px] uppercase tracking-[0.12em] text-[#8E827D]">
                            Mode Tampilan
                        </span>
                        <span className="font-cinzel text-xs font-bold uppercase tracking-[0.12em] text-[#F6E3B0]">
                            {mode === 'rpg' ? 'RPG (Game Master)' : 'Normal (Super Admin)'}
                        </span>
                    </div>
                </section>

                {/* KPI Metrics */}
                <section
                    aria-label="Ringkasan Statistik"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                >
                    {kpiCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.label}
                                className={`rounded-[4px] border border-[#2E2830] border-t-2 ${card.accentBorder} bg-[#181519] p-4`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A89E96]">
                                        {card.label}
                                    </p>
                                    <Icon className="h-4 w-4 text-[#D9A85A] shrink-0" />
                                </div>
                                <p className="mt-2 font-cinzel text-2xl font-bold text-[#F5EFE6]">
                                    {card.value}
                                </p>
                                <p className="mt-1 text-[11px] text-[#8E827D]">{card.hint}</p>
                            </div>
                        );
                    })}
                </section>

                {/* Role Breakdown + Recent Users */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 6 Role Cards */}
                    <section className="rounded-[4px] border border-[#2E2830] bg-[#181519] p-5">
                        <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                            {mode === 'rpg' ? 'Distribusi 6 Peran Tavern' : 'Distribusi 6 Role Sistem'}
                        </h3>
                        <p className="mt-1 text-[11px] text-[#8E827D]">
                            {mode === 'rpg'
                                ? 'Jumlah akun terdaftar pada tiap peran RPG.'
                                : 'Jumlah akun terdaftar berdasarkan hak akses.'}
                        </p>

                        <div className="mt-4 space-y-2.5">
                            {roleBreakdown.map((item) => {
                                const primaryName = mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                                const secondaryName = mode === 'rpg' ? item.normalLabel : item.rpgLabel;
                                return (
                                    <div
                                        key={item.role}
                                        className="flex items-center justify-between rounded-[4px] border border-[#2B252D] bg-[#121013] px-3 py-2.5"
                                    >
                                        <div>
                                            <p className="text-xs font-semibold text-[#F5EFE6]">
                                                {primaryName}
                                            </p>
                                            <p className="text-[11px] text-[#8E827D]">
                                                {secondaryName}
                                            </p>
                                        </div>
                                        <span className="rounded-[3px] border border-[#3B333D] bg-[#1E1A20] px-2.5 py-1 font-cinzel text-xs font-bold text-[#F6E3B0]">
                                            {item.count}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Recent Users Table */}
                    <section className="lg:col-span-2 rounded-[4px] border border-[#2E2830] bg-[#181519] p-5 overflow-hidden">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h3 className="font-cinzel text-xs font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                    Daftar Pengguna Terbaru
                                </h3>
                                <p className="mt-1 text-[11px] text-[#8E827D]">
                                    Data langsung dari tabel users (maksimal 10 akun terbaru).
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-[#2E2830] bg-[#121013] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A89E96]">
                                        <th className="py-2.5 px-3">Nama</th>
                                        <th className="py-2.5 px-3">Email</th>
                                        <th className="py-2.5 px-3">Peran</th>
                                        <th className="py-2.5 px-3">Status</th>
                                        <th className="py-2.5 px-3 text-right">Terdaftar</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#252027] text-xs">
                                    {recentUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-6 text-center text-[#8E827D]">
                                                Belum ada data pengguna di database.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentUsers.map((account) => (
                                            <tr
                                                key={account.id}
                                                className="hover:bg-[#1E1A20] transition-colors"
                                            >
                                                <td className="py-2.5 px-3 font-medium text-[#F5EFE6] whitespace-nowrap">
                                                    {account.name}
                                                </td>
                                                <td className="py-2.5 px-3 text-[#B5ABA3] whitespace-nowrap">
                                                    {account.email}
                                                </td>
                                                <td className="py-2.5 px-3 whitespace-nowrap">
                                                    <span className="inline-block rounded-[3px] border border-[#443927] bg-[#221C14] px-2 py-0.5 text-[11px] font-medium text-[#F6E3B0]">
                                                        {mode === 'rpg'
                                                            ? account.rpgLabel
                                                            : account.normalLabel}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3 whitespace-nowrap">
                                                    {account.isActive ? (
                                                        <span className="inline-block rounded-[3px] border border-[#2F6B48] bg-[#16291F] px-2 py-0.5 text-[11px] font-medium text-[#BCE8CC]">
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="inline-block rounded-[3px] border border-[#7A3535] bg-[#2B1516] px-2 py-0.5 text-[11px] font-medium text-[#F4C2C0]">
                                                            Nonaktif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-right text-[#8E827D] whitespace-nowrap">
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
            </DashboardLayout>
        </>
    );
}
