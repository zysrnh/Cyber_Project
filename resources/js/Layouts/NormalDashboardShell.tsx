import type React from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    LogOut,
    Menu,
    Moon,
    Search,
    Sun,
    Swords,
    X,
} from 'lucide-react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import './NormalDashboardShell.css';

export interface NormalDashboardNavItem<TKey extends string = string> {
    key: TKey;
    label: string;
    icon: React.ComponentType<{ className?: string; size?: number }>;
    badge?: number | string;
}

export interface NormalDashboardShellProps<TKey extends string = string> {
    roleLabel: string;
    userName: string;
    pageTitle?: string;
    navItems: NormalDashboardNavItem<TKey>[];
    activeKey: TKey;
    onSelectKey: (key: TKey) => void;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
    rightRail?: React.ReactNode;
    children: React.ReactNode;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CT';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function NormalDashboardShell<TKey extends string = string>({
    roleLabel,
    userName,
    pageTitle,
    navItems,
    activeKey,
    onSelectKey,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
    searchValue,
    onSearchChange,
    searchPlaceholder,
    rightRail,
    children,
}: NormalDashboardShellProps<TKey>) {
    const [dark, toggleDark] = useIndonesiaNormalDark();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const isEn = lang === 'en';

    const handleToggleDark = (event: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => toggleDark());
            },
            850,
            'circle',
            reducedMotion,
        );
    };

    const handleSelectNav = (key: TKey) => {
        onSelectKey(key);
        setDrawerOpen(false);
    };

    return (
        <div className="nd-root" data-theme={dark ? 'dark' : 'light'}>
            {drawerOpen && (
                <div
                    className="nd-drawer-backdrop"
                    onClick={() => setDrawerOpen(false)}
                    aria-hidden="true"
                />
            )}

            {/* Left Sidebar */}
            <aside
                className="nd-sidebar"
                data-open={drawerOpen ? 'true' : 'false'}
                aria-label={isEn ? 'Dashboard navigation' : 'Navigasi dashboard'}
            >
                <div className="flex items-center justify-between gap-2">
                    <Link href="/" className="nd-brand" aria-label="CyberTavern">
                        <BrandLogo variant="normal" theme={dark ? 'dark' : 'light'} size="sm" />
                        <span className="nd-brand-text">
                            <span className="nd-brand-name">CyberTavern</span>
                            <span className="nd-brand-role">{roleLabel}</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        aria-label={isEn ? 'Close navigation' : 'Tutup menu'}
                        className="nd-mobile-menu-btn"
                    >
                        <X size={16} />
                    </button>
                </div>

                <nav className="nd-nav">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = item.key === activeKey;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                data-active={active ? 'true' : 'false'}
                                onClick={() => handleSelectNav(item.key)}
                                className="nd-nav-item"
                            >
                                <span className="nd-nav-item-icon">
                                    <Icon size={16} />
                                </span>
                                <span className="truncate">{item.label}</span>
                                {item.badge !== undefined && (
                                    <span className="nd-nav-badge">{item.badge}</span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="nd-sidebar-footer">
                    <div className="nd-rpg-card">
                        <p className="nd-rpg-card-title">
                            {isEn ? 'Switch to RPG Mode' : 'Coba Mode RPG'}
                        </p>
                        <p className="nd-rpg-card-desc">
                            {isEn
                                ? 'Explore the interactive tavern desk anytime.'
                                : 'Beralih ke tampilan meja interaktif kapan saja.'}
                        </p>
                        <div className="nd-rpg-card-row">
                            <span className="nd-rpg-card-tag">
                                <Swords size={13} />
                                {isEn ? 'Tavern Desk' : 'Meja Tavern'}
                            </span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    setDrawerOpen(false);
                                    onToggleMode(e);
                                }}
                                aria-label={isEn ? 'Switch to RPG Mode' : 'Beralih ke Mode RPG'}
                                className="nd-rpg-card-btn"
                            >
                                <ArrowRight size={15} />
                            </button>
                        </div>
                    </div>

                    <button type="button" onClick={onLogout} className="nd-logout-btn">
                        <LogOut size={14} />
                        <span>{isEn ? 'Sign Out' : 'Keluar'}</span>
                    </button>
                </div>
            </aside>

            {/* Right Body (Topbar + Workspace) */}
            <div className="nd-body">
                <header className="nd-topbar">
                    <div className="nd-topbar-left">
                        <button
                            type="button"
                            onClick={() => setDrawerOpen(true)}
                            aria-label={isEn ? 'Open navigation' : 'Buka menu'}
                            className="nd-mobile-menu-btn"
                        >
                            <Menu size={17} />
                        </button>

                        {onSearchChange ? (
                            <div className="nd-search-wrap">
                                <Search size={15} className="nd-search-icon" />
                                <input
                                    type="search"
                                    value={searchValue ?? ''}
                                    onChange={(e) => onSearchChange(e.target.value)}
                                    placeholder={
                                        searchPlaceholder ??
                                        (isEn ? 'Search users, schools, tokens...' : 'Cari pengguna, sekolah, token...')
                                    }
                                    className="nd-search-input"
                                />
                            </div>
                        ) : (
                            pageTitle && <h1 className="nd-page-title">{pageTitle}</h1>
                        )}
                    </div>

                    <div className="nd-topbar-right">
                        <div
                            role="group"
                            aria-label={isEn ? 'Language' : 'Bahasa'}
                            className="nd-lang-switch"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    aria-pressed={lang === code}
                                    onClick={() => onChangeLang(code)}
                                >
                                    {code.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleToggleDark}
                            className="nd-icon-btn"
                            aria-label={
                                dark
                                    ? isEn
                                        ? 'Light mode'
                                        : 'Mode terang'
                                    : isEn
                                      ? 'Dark mode'
                                      : 'Mode gelap'
                            }
                            title={
                                dark
                                    ? isEn
                                        ? 'Light mode'
                                        : 'Mode terang'
                                    : isEn
                                      ? 'Dark mode'
                                      : 'Mode gelap'
                            }
                        >
                            {dark ? <Sun size={16} /> : <Moon size={16} />}
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="nd-icon-btn"
                            aria-label={isEn ? 'Switch to RPG Mode' : 'Mode RPG'}
                            title={isEn ? 'Switch to RPG Mode' : 'Mode RPG'}
                        >
                            <Swords size={16} />
                        </button>

                        <div className="nd-user-chip" title={`${userName} · ${roleLabel}`}>
                            <span className="nd-avatar" aria-hidden="true">
                                {getInitials(userName)}
                            </span>
                            <span className="nd-user-name">{userName}</span>
                        </div>
                    </div>
                </header>

                <div className="nd-workspace">
                    <main className="nd-main">{children}</main>
                    {rightRail && <aside className="nd-right-rail">{rightRail}</aside>}
                </div>
            </div>
        </div>
    );
}
