import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from '@inertiajs/react';
import {
    ChevronDown,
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
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const isEn = lang === 'en';

    useEffect(() => {
        if (!userMenuOpen) return;
        const onOutside = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setUserMenuOpen(false);
        };
        document.addEventListener('mousedown', onOutside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onOutside);
            document.removeEventListener('keydown', onKey);
        };
    }, [userMenuOpen]);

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

                        <div ref={userMenuRef} className="nd-user-menu-wrap" data-open={userMenuOpen ? 'true' : 'false'}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className="nd-user-chip"
                                title={`${userName} · ${roleLabel}`}
                            >
                                <span className="nd-avatar" aria-hidden="true">
                                    {getInitials(userName)}
                                </span>
                                <span className="nd-user-name">{userName}</span>
                                <ChevronDown size={13} className="nd-user-chevron" />
                            </button>

                            {userMenuOpen && (
                                <div role="menu" className="nd-user-popover">
                                    <div className="nd-user-popover-head">
                                        <p className="nd-user-popover-name">{userName}</p>
                                        <p className="nd-user-popover-role">{roleLabel}</p>
                                    </div>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={(e) => {
                                            setUserMenuOpen(false);
                                            onToggleMode(e);
                                        }}
                                        className="nd-user-popover-item"
                                    >
                                        <Swords size={14} />
                                        <span>{isEn ? 'Switch to RPG Mode' : 'Beralih ke Mode RPG'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setUserMenuOpen(false);
                                            onLogout();
                                        }}
                                        className="nd-user-popover-item nd-user-popover-item--danger"
                                    >
                                        <LogOut size={14} />
                                        <span>{isEn ? 'Sign Out' : 'Keluar'}</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="nd-workspace">
                    <main key={activeKey} className="nd-main nd-tab-enter">
                        {children}
                    </main>
                    {rightRail && (
                        <aside key={`rail-${activeKey}`} className="nd-right-rail nd-tab-enter">
                            {rightRail}
                        </aside>
                    )}
                </div>
            </div>
        </div>
    );
}
