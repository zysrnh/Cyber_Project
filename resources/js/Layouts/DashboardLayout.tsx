import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    KeyRound,
    LayoutDashboard,
    LogOut,
    Menu,
    Repeat,
    ScrollText,
    Shield,
    Users,
    X,
} from 'lucide-react';
import type { SharedPageProps, UiMode } from '@/types/auth';

export interface DashboardLayoutProps {
    title: string;
    mode: UiMode;
    onToggleMode: () => void;
    activeKey?: string;
    children: React.ReactNode;
}

interface SidebarNavItem {
    key: string;
    rpgLabel: string;
    normalLabel: string;
    href?: string;
    icon: React.ComponentType<{ className?: string }>;
    ready?: boolean;
}

const SUPER_ADMIN_NAV: SidebarNavItem[] = [
    {
        key: 'overview',
        rpgLabel: 'Ringkasan Tavern',
        normalLabel: 'Dashboard Utama',
        href: '/admin/dashboard',
        icon: LayoutDashboard,
        ready: true,
    },
    {
        key: 'guilds',
        rpgLabel: 'Guild & Periode',
        normalLabel: 'Sekolah & Periode',
        icon: Building2,
        ready: false,
    },
    {
        key: 'accounts',
        rpgLabel: 'Akun Peran',
        normalLabel: 'Manajemen Akun',
        icon: Users,
        ready: false,
    },
    {
        key: 'tokens',
        rpgLabel: 'Invite Token',
        normalLabel: 'Token Pendaftaran',
        icon: KeyRound,
        ready: false,
    },
    {
        key: 'dataset',
        rpgLabel: 'Dataset & Class',
        normalLabel: 'Master Tema & Level',
        icon: ScrollText,
        ready: false,
    },
];

export function DashboardLayout({
    title,
    mode,
    onToggleMode,
    activeKey = 'overview',
    children,
}: DashboardLayoutProps) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const user = auth.user;
    const roleDisplay = user
        ? mode === 'rpg'
            ? user.role_label_rpg
            : user.role_label_normal
        : '';

    const handleLogout = () => {
        router.post('/logout');
    };

    const navItems = user?.role === 'super_admin' ? SUPER_ADMIN_NAV : SUPER_ADMIN_NAV.slice(0, 1);

    const sidebarBody = (
        <div className="flex h-full flex-col bg-[#161316] border-r border-[#2E2830]">
            {/* Brand Header */}
            <div className="flex h-16 items-center justify-between px-5 border-b border-[#2E2830]">
                <Link
                    href="/"
                    className="font-cinzel text-[15px] font-bold uppercase tracking-[0.14em] text-[#F5EFE6] hover:text-[#D9A85A] transition-colors"
                >
                    CyberTavern
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-1.5 text-[#A89E96] hover:text-[#F5EFE6] cursor-pointer"
                    aria-label="Tutup menu"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Active Role Panel */}
            <div className="px-4 py-4 border-b border-[#2E2830]">
                <div className="flex items-center gap-2.5 rounded-[4px] border border-[#3A313D] bg-[#1E1A20] px-3 py-2.5">
                    <Shield className="h-4 w-4 text-[#D9A85A] shrink-0" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A89E96]">
                            {mode === 'rpg' ? 'Peran Aktif' : 'Hak Akses'}
                        </p>
                        <p className="truncate font-cinzel text-xs font-bold uppercase tracking-[0.08em] text-[#F6E3B0]">
                            {roleDisplay}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menu Dashboard">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const label = mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                    const isActive = activeKey === item.key;

                    if (item.ready && item.href) {
                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`flex items-center justify-between rounded-[4px] px-3 py-2.5 text-xs font-medium transition-colors ${
                                    isActive
                                        ? 'bg-[#262028] text-[#F6E3B0] border-l-2 border-[#D9A85A]'
                                        : 'text-[#C8BFB8] hover:bg-[#1E1A20] hover:text-[#F5EFE6]'
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{label}</span>
                                </span>
                            </Link>
                        );
                    }

                    return (
                        <div
                            key={item.key}
                            aria-disabled="true"
                            className="flex items-center justify-between rounded-[4px] px-3 py-2.5 text-xs text-[#736966] cursor-not-allowed"
                        >
                            <span className="flex items-center gap-2.5">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{label}</span>
                            </span>
                            <span className="rounded-[2px] border border-[#2E2830] bg-[#1E1A20] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] text-[#8E827D]">
                                Segera
                            </span>
                        </div>
                    );
                })}
            </nav>

            {/* Footer Actions */}
            <div className="border-t border-[#2E2830] p-3 space-y-2">
                <Link
                    href="/"
                    className="flex w-full items-center justify-center rounded-[4px] border border-[#352E38] bg-[#1E1A20] px-3 py-2 text-xs font-medium text-[#D6CEC7] hover:border-[#D9A85A]/60 hover:text-[#F6E3B0] transition-colors"
                >
                    Lihat Gerbang Utama
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#5A2D2C] bg-[#2D1718] px-3 py-2 text-xs font-semibold text-[#F4C2C0] hover:bg-[#3B1E1F] transition-colors cursor-pointer"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#110F12] text-[#F5EFE6] font-sans flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0">{sidebarBody}</aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/70"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-64 h-full">{sidebarBody}</aside>
                </div>
            )}

            {/* Main Workspace */}
            <div className="flex-1 min-w-0 flex flex-col">
                <header className="h-16 bg-[#161316] border-b border-[#2E2830] px-4 sm:px-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden rounded-[4px] border border-[#352E38] bg-[#1E1A20] p-2 text-[#D6CEC7] hover:text-[#F6E3B0] cursor-pointer"
                            aria-label="Buka menu"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <h1 className="truncate font-cinzel text-sm sm:text-base font-bold uppercase tracking-[0.12em] text-[#F5EFE6]">
                            {title}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D9A85A]/50 bg-[#1E1A20] px-2.5 py-1.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F6E3B0] hover:border-[#D9A85A] transition-colors cursor-pointer"
                        >
                            <Repeat className="h-3 w-3" />
                            <span>{mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}</span>
                        </button>

                        {user && (
                            <div className="hidden sm:flex flex-col items-end leading-tight">
                                <span className="text-xs font-semibold text-[#F5EFE6]">{user.name}</span>
                                <span className="text-[11px] text-[#A89E96]">{user.email}</span>
                            </div>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
                    {flash.success && (
                        <div
                            role="status"
                            className="rounded-[4px] border border-[#2F6B48] bg-[#16291F] px-4 py-3 text-xs text-[#BCE8CC]"
                        >
                            {flash.success}
                        </div>
                    )}

                    {flash.error && (
                        <div
                            role="alert"
                            className="rounded-[4px] border border-[#7A3535] bg-[#2B1516] px-4 py-3 text-xs text-[#F4C2C0]"
                        >
                            {flash.error}
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
