import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Menu, X, LogOut } from 'lucide-react';
import { Divider } from '@/Components/ui';

export interface NavItem {
    label: string;
    href: string;
    active?: boolean;
    icon?: React.ReactNode;
}

export interface AppLayoutProps {
    title: string;
    appName?: string;
    userName?: string;
    roleLabel?: string;
    navItems?: NavItem[];
    topbarActions?: React.ReactNode;
    onLogout?: () => void;
    children: React.ReactNode;
}

export function AppLayout({
    title,
    appName = 'Cyber_Project',
    userName,
    roleLabel,
    navItems = [],
    topbarActions,
    onLogout,
    children,
}: AppLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-mist-bg text-ink flex">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-ink-strong/30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 bg-mist-surface border-r border-muted/45 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="h-16 px-6 flex items-center justify-between border-b border-muted/35">
                    <span className="font-cinzel text-sm font-bold uppercase tracking-[0.12em] text-primary">
                        {appName}
                    </span>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-1 text-text-muted hover:text-ink-strong"
                        aria-label="Tutup navigasi"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    {navItems.map((item) => (
                        <Link
                            key={item.href + item.label}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded transition-colors duration-150 ${
                                item.active
                                    ? 'bg-mist-alt text-primary font-medium border-l-2 border-primary'
                                    : 'text-text-muted hover:bg-mist-alt/60 hover:text-ink-strong'
                            }`}
                        >
                            {item.icon && <span className="shrink-0">{item.icon}</span>}
                            <span className="truncate">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                {(userName || onLogout) && (
                    <div className="p-4 border-t border-muted/35 space-y-3">
                        <Divider />
                        {userName && (
                            <div className="px-2">
                                <p className="text-sm font-medium text-ink-strong truncate">
                                    {userName}
                                </p>
                                {roleLabel && (
                                    <p className="text-xs text-text-muted truncate">{roleLabel}</p>
                                )}
                            </div>
                        )}
                        {onLogout && (
                            <button
                                type="button"
                                onClick={onLogout}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-text-muted hover:text-accent hover:bg-mist-alt/60 rounded transition-colors cursor-pointer"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Keluar</span>
                            </button>
                        )}
                    </div>
                )}
            </aside>

            {/* Main Area */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 px-4 sm:px-8 bg-mist-surface/90 border-b border-muted/35 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-text-muted hover:text-ink-strong rounded"
                            aria-label="Buka navigasi"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="font-cinzel text-base sm:text-lg font-semibold uppercase tracking-[0.08em] text-ink-strong truncate">
                            {title}
                        </h1>
                    </div>
                    {topbarActions && (
                        <div className="flex items-center gap-3 shrink-0">{topbarActions}</div>
                    )}
                </header>

                <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
