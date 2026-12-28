import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Camera,
    ChevronDown,
    LogOut,
    Menu,
    Moon,
    PanelLeftClose,
    PanelLeftOpen,
    Search,
    Sun,
    Swords,
    Trash2,
    Upload,
    User,
    X,
} from 'lucide-react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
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
    modals?: React.ReactNode;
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
    modals,
    children,
}: NormalDashboardShellProps<TKey>) {
    const authUser = usePage<SharedPageProps>().props.auth?.user;
    const avatarUrl = authUser?.avatar_url ?? null;
    const userEmail = authUser?.email ?? '';

    const [dark, toggleDark] = useIndonesiaNormalDark();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [collapsed, setCollapsed] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.localStorage.getItem('nd_sidebar_collapsed') === '1';
    });
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarSaving, setAvatarSaving] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const avatarInputRef = useRef<HTMLInputElement | null>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const isEn = lang === 'en';

    useEffect(() => {
        return () => {
            if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        };
    }, [avatarPreview]);

    const openProfileModal = () => {
        setUserMenuOpen(false);
        setAvatarError(null);
        setProfileModalOpen(true);
    };

    const closeProfileModal = () => {
        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
        setAvatarFile(null);
        setAvatarError(null);
        if (avatarInputRef.current) avatarInputRef.current.value = '';
        setProfileModalOpen(false);
    };

    const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        setAvatarError(null);
        setAvatarFile(file);
        setAvatarPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleSaveAvatar = (e: React.FormEvent) => {
        e.preventDefault();
        if (!avatarFile || avatarSaving) return;
        setAvatarSaving(true);
        setAvatarError(null);
        router.post(
            '/profile/avatar',
            { avatar: avatarFile },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => closeProfileModal(),
                onError: (errors) => {
                    setAvatarError(
                        errors.avatar ??
                            (isEn ? 'Failed to upload photo.' : 'Gagal mengunggah foto.'),
                    );
                },
                onFinish: () => setAvatarSaving(false),
            },
        );
    };

    const handleRemoveAvatar = () => {
        if (avatarSaving || !avatarUrl) return;
        setAvatarSaving(true);
        router.delete('/profile/avatar', {
            preserveScroll: true,
            onSuccess: () => closeProfileModal(),
            onFinish: () => setAvatarSaving(false),
        });
    };

    const toggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('nd_sidebar_collapsed', next ? '1' : '0');
            }
            return next;
        });
    };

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
        setProfileModalOpen(false);
        onSelectKey(key);
        setDrawerOpen(false);
    };

    return (
        <div
            className="nd-root"
            data-theme={dark ? 'dark' : 'light'}
            data-collapsed={collapsed ? 'true' : 'false'}
        >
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
                data-collapsed={collapsed ? 'true' : 'false'}
                aria-label={isEn ? 'Dashboard navigation' : 'Navigasi dashboard'}
            >
                <div className="nd-sidebar-head">
                    <Link href="/" className="nd-brand" aria-label="CyberTavern">
                        <BrandLogo variant="normal" theme={dark ? 'dark' : 'light'} size="sm" />
                        <span className="nd-brand-text">
                            <span className="nd-brand-name">CyberTavern</span>
                            <span className="nd-brand-role">{roleLabel}</span>
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={toggleCollapsed}
                        aria-label={
                            collapsed
                                ? isEn
                                    ? 'Expand sidebar'
                                    : 'Buka sidebar'
                                : isEn
                                  ? 'Collapse sidebar'
                                  : 'Tutup sidebar'
                        }
                        title={
                            collapsed
                                ? isEn
                                    ? 'Expand sidebar'
                                    : 'Buka sidebar'
                                : isEn
                                  ? 'Collapse sidebar'
                                  : 'Tutup sidebar'
                        }
                        className="nd-collapse-btn"
                    >
                        {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
                    </button>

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
                                title={collapsed ? item.label : undefined}
                                aria-label={item.label}
                                className="nd-nav-item"
                            >
                                <span className="nd-nav-item-icon">
                                    <Icon size={16} />
                                </span>
                                <span className="nd-nav-label truncate">{item.label}</span>
                                {item.badge !== undefined && (
                                    <span className="nd-nav-badge">{item.badge}</span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Subtle CyberLabs ambient emblem in sidebar empty space */}
                <div className="nd-sidebar-art" aria-hidden="true">
                    <svg viewBox="0 0 212 160" fill="none">
                        <circle
                            cx="106"
                            cy="92"
                            r="58"
                            stroke="currentColor"
                            strokeOpacity="0.22"
                            strokeWidth="1.2"
                            strokeDasharray="4 6"
                        />
                        <g className="nd-sidebar-orbit">
                            <ellipse
                                cx="106"
                                cy="92"
                                rx="74"
                                ry="26"
                                transform="rotate(-22 106 92)"
                                stroke="currentColor"
                                strokeOpacity="0.34"
                                strokeWidth="1.2"
                            />
                            <ellipse
                                cx="106"
                                cy="92"
                                rx="74"
                                ry="26"
                                transform="rotate(28 106 92)"
                                stroke="currentColor"
                                strokeOpacity="0.22"
                                strokeWidth="1"
                            />
                            <circle cx="172" cy="64" r="3.5" fill="currentColor" fillOpacity="0.5" />
                            <circle cx="42" cy="118" r="2.5" fill="currentColor" fillOpacity="0.38" />
                        </g>
                        <path
                            className="nd-sidebar-star"
                            d="M106 72 L110.5 87.5 L126 92 L110.5 96.5 L106 112 L101.5 96.5 L86 92 L101.5 87.5 Z"
                            fill="currentColor"
                            fillOpacity="0.32"
                        />
                        <path
                            d="M28 42 h10 M33 37 v10 M174 134 h8 M178 130 v8"
                            stroke="currentColor"
                            strokeOpacity="0.32"
                            strokeWidth="1.2"
                        />
                    </svg>
                </div>

                <div className="nd-sidebar-footer">
                    <button
                        type="button"
                        onClick={onLogout}
                        title={collapsed ? (isEn ? 'Sign Out' : 'Keluar') : undefined}
                        aria-label={isEn ? 'Sign Out' : 'Keluar'}
                        className="nd-logout-btn"
                    >
                        <LogOut size={14} />
                        <span className="nd-logout-label">{isEn ? 'Sign Out' : 'Keluar'}</span>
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
                            strokeOpacity="0.32"
                            strokeWidth="1.5"
                            strokeDasharray="6 8"
                        />
                        <path
                            d="M-60 760 C 310 640, 740 860, 1140 700 C 1290 640, 1400 680, 1520 740"
                            stroke="currentColor"
                            strokeOpacity="0.3"
                            strokeWidth="1.4"
                            strokeDasharray="5 8"
                        />

                        {/* Top-right floating orbital rings */}
                        <g className="nd-bg-orbit-tr">
                            <circle
                                cx="1290"
                                cy="145"
                                r="126"
                                stroke="currentColor"
                                strokeOpacity="0.28"
                                strokeWidth="1.3"
                                strokeDasharray="4 7"
                            />
                            <ellipse
                                cx="1290"
                                cy="145"
                                rx="158"
                                ry="56"
                                transform="rotate(-24 1290 145)"
                                stroke="currentColor"
                                strokeOpacity="0.34"
                                strokeWidth="1.4"
                            />
                            <circle cx="1418" cy="96" r="4.5" fill="currentColor" fillOpacity="0.52" />
                        </g>

                        {/* Bottom-left orbital cluster */}
                        <g className="nd-bg-orbit-bl">
                            <circle
                                cx="130"
                                cy="775"
                                r="118"
                                stroke="currentColor"
                                strokeOpacity="0.28"
                                strokeWidth="1.3"
                                strokeDasharray="5 7"
                            />
                            <circle
                                cx="130"
                                cy="775"
                                r="72"
                                stroke="currentColor"
                                strokeOpacity="0.34"
                                strokeWidth="1.3"
                            />
                            <ellipse
                                cx="130"
                                cy="775"
                                rx="146"
                                ry="46"
                                transform="rotate(18 130 775)"
                                stroke="currentColor"
                                strokeOpacity="0.24"
                                strokeWidth="1.2"
                            />
                            <circle cx="244" cy="752" r="4" fill="currentColor" fillOpacity="0.5" />
                        </g>

                        {/* Bottom-right geometric compass emblem */}
                        <g className="nd-bg-orbit-br">
                            <circle
                                cx="1270"
                                cy="770"
                                r="84"
                                stroke="currentColor"
                                strokeOpacity="0.26"
                                strokeWidth="1.3"
                                strokeDasharray="4 7"
                            />
                            <circle
                                cx="1270"
                                cy="770"
                                r="48"
                                stroke="currentColor"
                                strokeOpacity="0.32"
                                strokeWidth="1.2"
                            />
                            <circle cx="1354" cy="770" r="3.5" fill="currentColor" fillOpacity="0.48" />
                        </g>

                        {/* 4-point CyberLabs stars */}
                        <path
                            className="nd-bg-float"
                            d="M1140 236 L1145 251 L1160 256 L1145 261 L1140 276 L1135 261 L1120 256 L1135 251 Z"
                            fill="currentColor"
                            fillOpacity="0.44"
                        />
                        <path
                            className="nd-bg-float-alt"
                            d="M340 695 L344 707 L356 711 L344 715 L340 727 L336 715 L324 711 L336 707 Z"
                            fill="currentColor"
                            fillOpacity="0.46"
                        />
                        <path
                            className="nd-bg-float"
                            d="M1270 754 L1274 766 L1286 770 L1274 774 L1270 786 L1266 774 L1254 770 L1266 766 Z"
                            fill="currentColor"
                            fillOpacity="0.42"
                        />
                        <path
                            className="nd-bg-float-alt"
                            d="M780 116 L783 125 L792 128 L783 131 L780 140 L777 131 L768 128 L777 125 Z"
                            fill="currentColor"
                            fillOpacity="0.36"
                        />

                        {/* Crosshairs & blueprint nodes */}
                        <g stroke="currentColor" strokeOpacity="0.44" strokeWidth="1.4">
                            <path d="M92 140 h14 M99 133 v14" />
                            <path d="M1346 530 h14 M1353 523 v14" />
                            <path d="M640 818 h14 M647 811 v14" />
                            <circle cx="490" cy="118" r="4" />
                            <circle cx="965" cy="762" r="4.5" />
                            <circle cx="545" cy="755" r="3.5" />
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

                        {onSearchChange && !profileModalOpen ? (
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
                            (profileModalOpen || pageTitle) && (
                                <h1 className="nd-page-title">
                                    {profileModalOpen
                                        ? isEn
                                            ? 'Profile & Photo'
                                            : 'Profil & Foto'
                                        : pageTitle}
                                </h1>
                            )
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
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt={userName} className="nd-avatar-img" />
                                    ) : (
                                        getInitials(userName)
                                    )}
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
                                        onClick={openProfileModal}
                                        className="nd-user-popover-item"
                                    >
                                        <User size={14} />
                                        <span>{isEn ? 'Profile & Photo' : 'Profil & Foto'}</span>
                                    </button>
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
                    {profileModalOpen ? (
                        <main key="__profile__" className="nd-main nd-tab-enter">
                            <div>
                                <button
                                    type="button"
                                    onClick={closeProfileModal}
                                    className="nd-btn-ghost"
                                >
                                    <ArrowLeft size={14} />
                                    {isEn ? 'Back' : 'Kembali'}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                <section className="lg:col-span-6 nd-card space-y-5">
                                    <div>
                                        <h2 className="nd-card-title">
                                            {isEn ? 'Profile & Photo' : 'Profil & Foto'}
                                        </h2>
                                        <p className="nd-card-sub">
                                            {isEn
                                                ? 'Customize your account avatar (JPG, PNG, WEBP max 2MB).'
                                                : 'Atur foto profil akunmu (JPG, PNG, WEBP maks 2MB).'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="nd-avatar nd-avatar--lg">
                                            {avatarPreview || avatarUrl ? (
                                                <img
                                                    src={avatarPreview ?? avatarUrl ?? ''}
                                                    alt={userName}
                                                    className="nd-avatar-img"
                                                />
                                            ) : (
                                                getInitials(userName)
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-base font-extrabold text-[var(--nd-ink)] truncate">
                                                {userName}
                                            </p>
                                            {userEmail && (
                                                <p className="text-xs text-[var(--nd-muted)] truncate">
                                                    {userEmail}
                                                </p>
                                            )}
                                            <span className="nd-badge nd-badge--accent mt-1.5">
                                                {roleLabel}
                                            </span>
                                        </div>
                                    </div>

                                    <form onSubmit={handleSaveAvatar} className="space-y-3">
                                        <input
                                            ref={avatarInputRef}
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleAvatarFileChange}
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => avatarInputRef.current?.click()}
                                            className="nd-btn-ghost w-full justify-center h-10"
                                        >
                                            <Camera size={15} />
                                            {avatarFile
                                                ? avatarFile.name
                                                : isEn
                                                  ? 'Choose photo'
                                                  : 'Pilih foto baru'}
                                        </button>

                                        {avatarError && (
                                            <p className="text-xs font-semibold text-[var(--nd-danger)]">
                                                {avatarError}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            {avatarUrl ? (
                                                <button
                                                    type="button"
                                                    disabled={avatarSaving}
                                                    onClick={handleRemoveAvatar}
                                                    className="nd-btn-ghost h-10 px-3.5 text-[var(--nd-danger)]"
                                                >
                                                    <Trash2 size={14} />
                                                    {isEn ? 'Remove' : 'Hapus'}
                                                </button>
                                            ) : (
                                                <span />
                                            )}

                                            <button
                                                type="submit"
                                                disabled={!avatarFile || avatarSaving}
                                                className="nd-btn-primary"
                                            >
                                                <Upload size={14} />
                                                {avatarSaving
                                                    ? isEn
                                                        ? 'Saving...'
                                                        : 'Menyimpan...'
                                                    : isEn
                                                      ? 'Save Photo'
                                                      : 'Simpan Foto'}
                                            </button>
                                        </div>
                                    </form>
                                </section>

                                <section className="lg:col-span-6 nd-card space-y-4">
                                    <div>
                                        <h2 className="nd-card-title">
                                            {isEn ? 'Account Information' : 'Informasi Akun'}
                                        </h2>
                                        <p className="nd-card-sub">
                                            {isEn
                                                ? 'Active portal session details.'
                                                : 'Detail akun yang sedang aktif di portal.'}
                                        </p>
                                    </div>

                                    <dl className="divide-y divide-[var(--nd-border)] text-xs">
                                        {[
                                            { label: isEn ? 'Name' : 'Nama', value: userName },
                                            { label: 'Email', value: userEmail || '—' },
                                            { label: isEn ? 'Role' : 'Peran', value: roleLabel },
                                            {
                                                label: 'Status',
                                                value: isEn ? 'Active' : 'Aktif',
                                            },
                                        ].map((row) => (
                                            <div
                                                key={row.label}
                                                className="py-3 flex items-center justify-between gap-3"
                                            >
                                                <dt className="font-semibold text-[var(--nd-muted)]">
                                                    {row.label}
                                                </dt>
                                                <dd className="font-bold text-[var(--nd-ink)] text-right truncate">
                                                    {row.value}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </section>
                            </div>
                        </main>
                    ) : (
                        <>
                            <main key={activeKey} className="nd-main nd-tab-enter">
                                {children}
                            </main>
                            {rightRail && (
                                <aside key={`rail-${activeKey}`} className="nd-right-rail nd-tab-enter">
                                    {rightRail}
                                </aside>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Shared Mobile Bottom Toolbar (applies to all 6 Normal Mode dashboards) */}
            <div
                className="nd-bottom-bar"
                role="navigation"
                aria-label={isEn ? 'Dashboard navigation' : 'Navigasi dashboard'}
                style={{
                    gridTemplateColumns: `repeat(${Math.max(1, navItems.length)}, minmax(0, 1fr))`,
                }}
            >
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = !profileModalOpen && item.key === activeKey;
                    const shortLabel = item.label.split(/\s*(?:&|\/|dan)\s*/i)[0].trim();
                    return (
                        <button
                            key={item.key}
                            type="button"
                            aria-current={isActive ? 'page' : undefined}
                            onClick={() => {
                                if (profileModalOpen) closeProfileModal();
                                onSelectKey(item.key);
                            }}
                            className={`nd-bottom-item ${isActive ? 'is-active' : ''}`}
                        >
                            <span className="nd-bottom-icon">
                                <Icon size={17} />
                                {item.badge !== undefined && Number(item.badge) > 0 && (
                                    <span className="nd-bottom-dot" aria-hidden="true" />
                                )}
                            </span>
                            <span className="nd-bottom-label">{shortLabel}</span>
                        </button>
                    );
                })}
            </div>

            {modals}
        </div>
    );
}
