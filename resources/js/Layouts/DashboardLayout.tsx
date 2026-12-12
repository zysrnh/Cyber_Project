import React, { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { HERO_LAYERS, NIGHT_STARS, resolveHeroLayerFilterClass } from '@/Components/Landing/Hero';
import { WoodButton } from '@/Components/Landing/WoodButton';
import type { SharedPageProps, UiMode } from '@/types/auth';

export type AdminTabKey = 'overview' | 'guilds' | 'accounts' | 'tokens' | 'dataset';

export interface DashboardLayoutProps {
    title: string;
    mode: UiMode;
    onToggleMode: () => void;
    activeKey?: AdminTabKey;
    onSelectTab?: (key: AdminTabKey) => void;
    children: React.ReactNode;
}

interface DeskNavItem {
    key: AdminTabKey;
    rpgLabel: string;
    normalLabel: string;
    href?: string;
}

export const SUPER_ADMIN_TABS: DeskNavItem[] = [
    {
        key: 'overview',
        rpgLabel: 'Ringkasan',
        normalLabel: 'Dashboard',
        href: '/admin/dashboard',
    },
    {
        key: 'guilds',
        rpgLabel: 'Guild & Periode',
        normalLabel: 'Sekolah & Periode',
    },
    {
        key: 'accounts',
        rpgLabel: 'Akun Peran',
        normalLabel: 'Manajemen Akun',
    },
    {
        key: 'tokens',
        rpgLabel: 'Invite Token',
        normalLabel: 'Token Daftar',
    },
    {
        key: 'dataset',
        rpgLabel: 'Dataset & Class',
        normalLabel: 'Master Tema',
    },
];

const STUDY_CANDLE_FLAMES = [
    { x: 16.15, y: 32.8, size: '18%', alpha: 0.56, dur: '3.2s', delay: '0s' },
    { x: 2.98, y: 64.29, size: '20%', alpha: 0.62, dur: '2.7s', delay: '-1.3s' },
] as const;

export function DashboardLayout({
    title,
    mode,
    onToggleMode,
    activeKey = 'overview',
    onSelectTab,
    children,
}: DashboardLayoutProps) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const [mobileTabsOpen, setMobileTabsOpen] = useState(false);
    const deskAnchorRef = useRef<HTMLDivElement | null>(null);
    const [timeMode, setTimeMode] = useState<'sunset' | 'night'>(() => {
        if (typeof window === 'undefined') return 'sunset';
        return window.localStorage.getItem('landing_time') === 'night' ? 'night' : 'sunset';
    });

    useEffect(() => {
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);

    const user = auth.user;
    const isNight = timeMode === 'night';
    const roleDisplay = user
        ? mode === 'rpg'
            ? user.role_label_rpg
            : user.role_label_normal
        : '';

    const navItems = user?.role === 'super_admin' ? SUPER_ADMIN_TABS : SUPER_ADMIN_TABS.slice(0, 1);

    const handleLogout = () => {
        router.post('/logout');
    };

    const toggleTime = () => {
        setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'));
    };

    const handleTabPress = (key: AdminTabKey) => {
        onSelectTab?.(key);
        setMobileTabsOpen(false);
        const anchor = deskAnchorRef.current;
        if (anchor) {
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            anchor.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
    };

    return (
        <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#160D09] text-[#F5EFE6] font-sans">
            {/* ====================================================================
                UPPER GAME MASTER STUDY ROOM + CHROMA-KEYED OPEN MOUNTAIN WINDOW
               ==================================================================== */}
            <header
                className={`landing-theme relative w-full overflow-hidden bg-[#190F0A] border-b border-[#3D2315] ${
                    isNight ? 'landing-night' : ''
                }`}
            >
                {/* Flanking brick wall backdrop so ultrawide 1920 screens blend seamlessly */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-45"
                    style={{
                        backgroundImage: "url('/landing/board/wall.webp')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 68% 85% at 50% 50%, rgba(20, 11, 7, 0.15) 45%, rgba(13, 8, 5, 0.94) 100%)',
                    }}
                />

                {/* Top Floating Navigation & Status Strip */}
                <div className="relative z-30 mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-8 pt-3 pb-1">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <Link
                            href="/"
                            className="font-cinzel text-[15px] sm:text-[19px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.85)]"
                        >
                            CyberTavern
                        </Link>
                        {user && (
                            <span className="hidden sm:inline-flex items-center rounded-[3px] border border-[#D9A85A]/65 bg-[#1B120E]/90 px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0]">
                                {roleDisplay}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                        {user && (
                            <div className="hidden md:flex flex-col items-end mr-1 rounded-[3px] border border-[#4A3123]/80 bg-[#18100C]/85 px-2.5 py-1 leading-tight">
                                <span className="text-[11px] font-semibold text-[#F5EFE6]">
                                    {user.name}
                                </span>
                                <span className="text-[10px] text-[#C8BFB8]">{user.email}</span>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={toggleTime}
                            aria-label={isNight ? 'Mode Senja' : 'Mode Malam'}
                            aria-pressed={isNight}
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src={
                                    isNight
                                        ? '/landing/ui/nav-time-sun.webp'
                                        : '/landing/ui/nav-time-moon.webp'
                                }
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                {isNight ? 'Mode Senja' : 'Mode Malam'}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMode}
                            aria-label={mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                            aria-pressed={mode === 'rpg'}
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src={
                                    mode === 'rpg'
                                        ? '/landing/ui/nav-mode-rpg.webp'
                                        : '/landing/ui/nav-mode-normal.webp'
                                }
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                {mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                            </span>
                        </button>

                        <Link
                            href="/"
                            aria-label="Gerbang Utama"
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src="/landing/ui/nav-login.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                Gerbang Utama
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Keluar"
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src="/landing/ui/nav-logout.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                Keluar
                            </span>
                        </button>
                    </div>
                </div>

                {/* Centered 16:9 Tavern Study Window Stage */}
                <div className="relative z-10 mx-auto w-full max-w-[1040px] aspect-[16/9] overflow-hidden shadow-[0_0_40px_rgba(12,6,4,0.85)]">
                    {/* Layer A: Live Hero Valley Vista positioned directly inside the open arched window */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute overflow-hidden select-none"
                        style={{
                            left: '35%',
                            top: '19%',
                            width: '30%',
                            height: '51%',
                        }}
                    >
                        {HERO_LAYERS.map((layer) => (
                            <img
                                key={layer.key}
                                src={layer.src}
                                alt=""
                                loading="eager"
                                decoding="async"
                                draggable={false}
                                className={`absolute inset-0 h-full w-full object-cover object-center ${resolveHeroLayerFilterClass(layer.key)}`}
                            />
                        ))}

                        {/* Night sky stars + crescent moon looking outside the window */}
                        <div
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                isNight ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                            {NIGHT_STARS.slice(0, 12).map((star, idx) => (
                                <span
                                    key={idx}
                                    className="hero-night-star absolute rounded-full bg-[#FFF8E4]"
                                    style={{
                                        left: star.left,
                                        top: star.top,
                                        width: `${star.size}px`,
                                        height: `${star.size}px`,
                                        animationDelay: star.delay,
                                        animationDuration: star.dur,
                                    }}
                                />
                            ))}
                            <span
                                className="absolute right-[22%] top-[18%] h-5 w-5 rounded-full"
                                style={{
                                    boxShadow: 'inset -5px -2px 0 0 #F9EAC3',
                                    filter: 'drop-shadow(0 0 8px rgba(246,227,176,0.5))',
                                }}
                            />
                        </div>
                    </div>

                    {/* Layer B: Chroma-keyed Warm Red-Brick Game Master Study Room & Open Shutters */}
                    <img
                        src="/landing/dashboard/study-window.webp"
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        className={`pointer-events-none absolute inset-0 h-full w-full object-cover select-none ${
                            isNight ? 'study-room-night' : 'study-room-day'
                        }`}
                    />

                    {/* Layer C: Living Warm Amber Candle Flame Glows matching wall sconce & desk candle */}
                    {STUDY_CANDLE_FLAMES.map((flame) => (
                        <div
                            key={flame.x}
                            aria-hidden="true"
                            className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                            style={{
                                left: `${flame.x}%`,
                                top: `${flame.y}%`,
                                width: flame.size,
                            }}
                        >
                            <div
                                className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen"
                                style={{
                                    opacity: isNight ? Math.min(0.95, flame.alpha + 0.25) : flame.alpha,
                                    background:
                                        'radial-gradient(circle, rgba(255, 224, 150, 0.72) 0%, rgba(226, 138, 62, 0.34) 36%, rgba(212, 148, 72, 0.1) 60%, transparent 76%)',
                                    animationDuration: flame.dur,
                                    animationDelay: flame.delay,
                                }}
                            />
                        </div>
                    ))}

                    {/* Title badge tucked cleanly above the oak desk front center */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-5 z-20 flex justify-center px-3">
                        <div className="rounded-[4px] border border-[#D9A85A]/55 bg-[#19100B]/90 px-4 py-1.5 text-center shadow-[0_4px_14px_rgba(8,4,2,0.75)]">
                            <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9A85A]">
                                {mode === 'rpg'
                                    ? 'Ruang Studi Lantai Dua CyberTavern'
                                    : 'Ruang Kerja Kendali Sistem'}
                            </p>
                            <h1 className="font-cinzel text-xs sm:text-base font-bold uppercase tracking-[0.12em] text-[#FFF8F1]">
                                {title}
                            </h1>
                        </div>
                    </div>
                </div>
            </header>

            {/* ====================================================================
                WOODEN DESK EDGE + OPSI 1 HORIZONTAL WOODBUTTON TAB BAR
               ==================================================================== */}
            <div
                ref={deskAnchorRef}
                className="relative z-30 border-y-2 border-[#462918] bg-[#21130D] shadow-[0_6px_16px_rgba(8,4,2,0.75)]"
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-8 py-2.5">
                    <nav
                        aria-label="Navigasi Meja Dashboard"
                        className="hidden md:flex flex-wrap items-center gap-2.5"
                    >
                        {navItems.map((item) => {
                            const label = mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                            const isActive = activeKey === item.key;

                            if (onSelectTab) {
                                return (
                                    <div key={item.key} className="relative inline-flex items-center">
                                        <WoodButton
                                            variant="compact"
                                            aria-pressed={isActive}
                                            onClick={() => handleTabPress(item.key)}
                                        >
                                            {label}
                                        </WoodButton>
                                        {isActive && (
                                            <img
                                                src="/landing/ui/nav-active-star.webp"
                                                alt=""
                                                aria-hidden="true"
                                                draggable={false}
                                                className="pointer-events-none select-none absolute -bottom-2.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2"
                                            />
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <WoodButton
                                    key={item.key}
                                    variant="compact"
                                    href={item.href ?? '/admin/dashboard'}
                                    aria-pressed={isActive}
                                >
                                    {label}
                                </WoodButton>
                            );
                        })}
                    </nav>

                    {/* Mobile menu toggle with WoodButton Menu / Close icon */}
                    <div className="flex w-full items-center justify-between md:hidden">
                        <span className="font-cinzel text-xs font-bold uppercase tracking-[0.12em] text-[#F6E3B0]">
                            {roleDisplay}
                        </span>
                        <WoodButton
                            variant="icon"
                            icon={mobileTabsOpen ? 'close' : 'menu'}
                            iconSize="sm"
                            aria-label={mobileTabsOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={mobileTabsOpen}
                            onClick={() => setMobileTabsOpen((prev) => !prev)}
                        />
                    </div>
                </div>

                {mobileTabsOpen && (
                    <nav
                        aria-label="Menu Mobile Dashboard"
                        className="md:hidden border-t border-[#3E2416] bg-[#190F0A] px-4 py-3 flex flex-wrap gap-2"
                    >
                        {navItems.map((item) => {
                            const label = mode === 'rpg' ? item.rpgLabel : item.normalLabel;
                            const isActive = activeKey === item.key;
                            if (onSelectTab) {
                                return (
                                    <WoodButton
                                        key={item.key}
                                        variant="compact"
                                        aria-pressed={isActive}
                                        onClick={() => handleTabPress(item.key)}
                                    >
                                        {label}
                                    </WoodButton>
                                );
                            }
                            return (
                                <WoodButton
                                    key={item.key}
                                    variant="compact"
                                    href={item.href ?? '/admin/dashboard'}
                                    aria-pressed={isActive}
                                >
                                    {label}
                                </WoodButton>
                            );
                        })}
                    </nav>
                )}
            </div>

            {/* ====================================================================
                OAK DESK SURFACE (table-clean.webp) WITH PARCHMENT LEDGER CONTAINERS
               ==================================================================== */}
            <div
                className="relative flex-1 overflow-x-clip bg-[#24160F]"
                style={{
                    backgroundImage: "url('/landing/tavern/table-clean.webp')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center top',
                }}
            >
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#120C09]/35"
                />

                {/* Edge desk printilan matching study desk theme */}
                <img
                    src="/landing/tavern/staged/candle.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none select-none hidden 2xl:block absolute left-4 top-6 h-24 w-auto opacity-85 drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
                />
                <img
                    src="/landing/tavern/staged/pewter-mug.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none select-none hidden 2xl:block absolute right-5 bottom-6 h-24 w-auto opacity-80 drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)]"
                />
                <img
                    src="/landing/tavern/props/coin-gold-1.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none select-none hidden 2xl:block absolute right-24 bottom-8 h-9 w-9 opacity-85 drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)]"
                />

                <main className="relative z-10 mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-8 py-6 sm:py-8 space-y-5">
                    {flash.success && (
                        <div
                            role="status"
                            className="rounded-[4px] border border-[#2F6B48] bg-[#14251C] px-4 py-3 text-xs text-[#BCE8CC]"
                        >
                            {flash.success}
                        </div>
                    )}

                    {flash.error && (
                        <div
                            role="alert"
                            className="rounded-[4px] border border-[#7A3535] bg-[#281314] px-4 py-3 text-xs text-[#F4C2C0]"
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
