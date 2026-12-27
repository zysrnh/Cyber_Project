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
                {/* CyberLabs Ambient Geometric Background */}
                <div className="nd-bg-stage" aria-hidden="true">
                    <div className="nd-bg-dots" />
                    <div className="nd-bg-glow nd-bg-glow--tr" />
                    <div className="nd-bg-glow nd-bg-glow--bl" />
                    <svg
                        className="nd-bg-svg"
                        viewBox="0 0 1440 900"
                        preserveAspectRatio="xMidYMid slice"
                        fill="none"
                    >
                        {/* Sweeping orbital curves */}
                        <path
                            d="M-80 180 C 260 40, 620 260, 1020 110 C 1220 35, 1360 95, 1520 190"
                            stroke="currentColor"
                            strokeOpacity="0.16"
                            strokeWidth="1.2"
                            strokeDasharray="5 8"
                        />
                        <path
                            d="M-60 760 C 310 640, 740 860, 1140 700 C 1290 640, 1400 680, 1520 740"
                            stroke="currentColor"
                            strokeOpacity="0.14"
                            strokeWidth="1.1"
                            strokeDasharray="4 8"
                        />

                        {/* Top-right floating orbital rings */}
                        <g className="nd-bg-orbit-tr">
                            <circle
                                cx="1290"
                                cy="145"
                                r="126"
                                stroke="currentColor"
                                strokeOpacity="0.13"
                                strokeDasharray="3 7"
                            />
                            <ellipse
                                cx="1290"
                                cy="145"
                                rx="158"
                                ry="56"
                                transform="rotate(-24 1290 145)"
                                stroke="currentColor"
                                strokeOpacity="0.16"
                                strokeWidth="1.1"
                            />
                            <circle cx="1418" cy="96" r="4" fill="currentColor" fillOpacity="0.28" />
                        </g>

                        {/* Bottom-left subtle ring cluster */}
                        <g className="nd-bg-orbit-bl">
                            <circle
                                cx="115"
                                cy="790"
                                r="105"
                                stroke="currentColor"
                                strokeOpacity="0.12"
                                strokeDasharray="4 7"
                            />
                            <circle
                                cx="115"
                                cy="790"
                                r="64"
                                stroke="currentColor"
                                strokeOpacity="0.15"
                            />
                            <circle cx="218" cy="770" r="3.5" fill="currentColor" fillOpacity="0.24" />
                        </g>

                        {/* 4-point CyberLabs stars */}
                        <path
                            className="nd-bg-float"
                            d="M1140 240 L1144 252 L1156 256 L1144 260 L1140 272 L1136 260 L1124 256 L1136 252 Z"
                            fill="currentColor"
                            fillOpacity="0.22"
                        />
                        <path
                            className="nd-bg-float-alt"
                            d="M280 650 L283 659 L292 662 L283 665 L280 674 L277 665 L268 662 L277 659 Z"
                            fill="currentColor"
                            fillOpacity="0.2"
                        />
                        <path
                            className="nd-bg-float"
                            d="M780 120 L782.5 127.5 L790 130 L782.5 132.5 L780 140 L777.5 132.5 L770 130 L777.5 127.5 Z"
                            fill="currentColor"
                            fillOpacity="0.18"
                        />

                        {/* Crosshairs & blueprint nodes */}
                        <g stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.2">
                            <path d="M92 140 h12 M98 134 v12" />
                            <path d="M1352 540 h12 M1358 534 v12" />
                            <path d="M640 826 h10 M645 821 v10" />
                            <circle cx="490" cy="118" r="3.5" />
                            <circle cx="1010" cy="756" r="4" />
                        </g>
                    </svg>
                    <span className="nd-bg-reticle nd-bg-reticle--tl" />
                    <span className="nd-bg-reticle nd-bg-reticle--br" />
                </div>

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
