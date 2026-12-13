import React, { useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import gsap from 'gsap';
import { Award, Compass, ScrollText, Shield } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { Fireflies } from '@/Components/Landing/Fireflies';
import { NIGHT_STARS } from '@/Components/Landing/Hero';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { TavernFlashNotice } from '@/Components/ui/TavernFlashNotice';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { DivisionValue, SharedPageProps, UiMode } from '@/types/auth';

type TravelerTabKey = 'profile' | 'class' | 'quests';
type RoomView = 'room' | 'desk';
type TransitionPhase = 'idle' | 'zooming-to-desk' | 'zooming-to-room';

interface TravelerProfile {
    name: string;
    email: string;
    division: DivisionValue;
    divisionLabelId: string;
    divisionLabelEn: string;
    divisionRpgTitle: string;
    guildName: string | null;
    guildCode: string | null;
    guildCity: string | null;
    periodName: string | null;
    periodDuration: string | null;
    periodStart: string | null;
    periodEnd: string | null;
}

interface TravelerClassLine {
    id: number;
    lineNumber: number;
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

interface ProjectThemeSummary {
    id: number;
    title: string;
    category: string;
    difficulty: 'basic' | 'advance' | 'expert';
    weight: number;
    description: string | null;
}

interface TravelerDashboardProps {
    profile: TravelerProfile;
    classLine: TravelerClassLine | null;
    projectThemes: ProjectThemeSummary[];
}

interface ParallaxLayerConfig {
    key: string;
    src: string;
    factor: number;
    filterClass?: string;
}

const OUTDOOR_VISTA_LAYERS: ParallaxLayerConfig[] = [
    {
        key: 'vista-sky',
        src: '/landing/traveler-room/vista-sky.webp',
        factor: -0.14,
        filterClass: 'study-vista-layer study-vista-layer--sky',
    },
    {
        key: 'vista-far-peaks',
        src: '/landing/traveler-room/vista-far-peaks.webp',
        factor: -0.26,
        filterClass: 'study-vista-layer study-vista-layer--far',
    },
    {
        key: 'vista-mid-peaks',
        src: '/landing/traveler-room/vista-mid-peaks.webp',
        factor: -0.38,
        filterClass: 'study-vista-layer study-vista-layer--mid',
    },
    {
        key: 'vista-clouds',
        src: '/landing/traveler-room/vista-clouds.webp',
        factor: -0.46,
        filterClass: 'study-vista-layer study-vista-layer--mid',
    },
    {
        key: 'vista-valley',
        src: '/landing/traveler-room/vista-valley.webp',
        factor: -0.58,
        filterClass: 'study-vista-layer study-vista-layer--valley',
    },
    {
        key: 'vista-meadow',
        src: '/landing/traveler-room/vista-meadow.webp',
        factor: -0.72,
        filterClass: 'study-vista-layer study-vista-layer--cliffs',
    },
    {
        key: 'vista-foreground',
        src: '/landing/traveler-room/vista-foreground.webp',
        factor: -0.88,
        filterClass: 'study-vista-layer study-vista-layer--cliffs',
    },
];

const ROOM_CANDLE_FLAMES = [
    { x: 19.3, y: 26.2, size: '16%', alpha: 0.52, dur: '3.1s', delay: '0s' },
    { x: 80.7, y: 73.5, size: '22%', alpha: 0.62, dur: '2.6s', delay: '-1.2s' },
] as const;

interface RoomHotspotConfig {
    id: string;
    tabKey: TravelerTabKey;
    left: string;
    top: string;
    width: string;
    height: string;
    spotX: string;
    spotY: string;
    hintRpgId: string;
    hintRpgEn: string;
    hintNormalId: string;
    hintNormalEn: string;
}

const ROOM_OBJECT_HOTSPOTS: RoomHotspotConfig[] = [
    {
        id: 'quest-board',
        tabKey: 'quests',
        left: '1.5%',
        top: '12%',
        width: '15%',
        height: '36%',
        spotX: '9%',
        spotY: '29%',
        hintRpgId: 'Papan Quest Dinding · Katalog Misi',
        hintRpgEn: 'Wall Quest Board · Mission Catalog',
        hintNormalId: 'Papan Proyek · Daftar Tema PKL',
        hintNormalEn: 'Project Board · Internship Themes',
    },
    {
        id: 'bookshelf-cloak',
        tabKey: 'class',
        left: '79.5%',
        top: '12%',
        width: '19%',
        height: '62%',
        spotX: '88.5%',
        spotY: '39%',
        hintRpgId: 'Rak Kitab & Jubah · Pohon Evolusi Class',
        hintRpgEn: 'Tome Shelf & Cloak · Class Evolution Tree',
        hintNormalId: 'Rak Referensi · Jalur Kompetensi',
        hintNormalEn: 'Reference Shelf · Skill Track',
    },
    {
        id: 'journal-book',
        tabKey: 'profile',
        left: '13%',
        top: '66%',
        width: '22%',
        height: '26%',
        spotX: '24%',
        spotY: '79%',
        hintRpgId: 'Buku Jurnal Pengelana · Identitas & Guild',
        hintRpgEn: "Traveler's Journal · Identity & Guild",
        hintNormalId: 'Buku Catatan · Profil & Penempatan PKL',
        hintNormalEn: 'Notebook · Profile & Placement',
    },
    {
        id: 'backpack',
        tabKey: 'profile',
        left: '4.5%',
        top: '55%',
        width: '14%',
        height: '29%',
        spotX: '11.5%',
        spotY: '69%',
        hintRpgId: 'Tas Ransel Pengelana · Status & Guild',
        hintRpgEn: "Traveler's Pack · Status & Guild",
        hintNormalId: 'Perlengkapan PKL · Profil Siswa',
        hintNormalEn: 'Student Kit · Profile & Guild',
    },
    {
        id: 'scroll-lantern',
        tabKey: 'quests',
        left: '65%',
        top: '57%',
        width: '20%',
        height: '32%',
        spotX: '75%',
        spotY: '74%',
        hintRpgId: 'Gulungan & Lentera Meja · Misi Aktif',
        hintRpgEn: 'Desk Scroll & Lantern · Active Quests',
        hintNormalId: 'Dokumen & Lentera · Tema Proyek',
        hintNormalEn: 'Scroll & Lantern · Project Themes',
    },
];

const TRANSITION_MS = 560;

export default function TravelerDashboard({
    profile,
    classLine,
    projectThemes,
}: TravelerDashboardProps) {
    const { flash } = usePage<SharedPageProps>().props;
    const [activeTab, setActiveTab] = useState<TravelerTabKey>('profile');
    const [view, setView] = useState<RoomView>('room');
    const [phase, setPhase] = useState<TransitionPhase>('idle');
    const [mobileTabsOpen, setMobileTabsOpen] = useState(false);
    const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
    const [focusedTabIdx, setFocusedTabIdx] = useState(0);
    const [mode, setMode] = useState<UiMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('cybertavern_ui_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [exiting, setExiting] = useState(false);
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [timeMode, setTimeMode] = useState<'sunset' | 'night'>(() => {
        if (typeof window === 'undefined') return 'sunset';
        return window.localStorage.getItem('landing_time') === 'night' ? 'night' : 'sunset';
    });

    const vistaRefs = useRef<Array<HTMLDivElement | null>>([]);
    const wallRef = useRef<HTMLDivElement | null>(null);
    const wallPropsRef = useRef<HTMLDivElement | null>(null);
    const deskRef = useRef<HTMLDivElement | null>(null);
    const backpackRef = useRef<HTMLDivElement | null>(null);
    const deskPropsRef = useRef<HTMLDivElement | null>(null);
    const transitionTimerRef = useRef<number | null>(null);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
    }, [mode]);

    useEffect(() => {
        return () => {
            if (transitionTimerRef.current !== null) {
                window.clearTimeout(transitionTimerRef.current);
            }
        };
    }, []);

    // Desktop mouse parallax for 7-layer outdoor vista + 5-layer room interior
    useEffect(() => {
        if (view !== 'room' || phase !== 'idle') return;
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const handleMove = (event: MouseEvent) => {
            const nx = event.clientX / window.innerWidth - 0.5;
            const ny = event.clientY / window.innerHeight - 0.5;

            OUTDOOR_VISTA_LAYERS.forEach((layer, idx) => {
                const el = vistaRefs.current[idx];
                if (!el) return;
                gsap.to(el, {
                    x: nx * 36 * layer.factor,
                    y: ny * 18 * layer.factor,
                    duration: 0.75,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            });

            const roomTargets: Array<{ el: HTMLDivElement | null; fx: number; fy: number }> = [
                { el: wallRef.current, fx: 10, fy: 6 },
                { el: wallPropsRef.current, fx: 15, fy: 8 },
                { el: deskRef.current, fx: 24, fy: 11 },
                { el: backpackRef.current, fx: 28, fy: 13 },
                { el: deskPropsRef.current, fx: 32, fy: 14 },
            ];

            roomTargets.forEach(({ el, fx, fy }) => {
                if (!el) return;
                gsap.to(el, {
                    x: nx * fx,
                    y: ny * fy,
                    duration: 0.7,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            });
        };

        window.addEventListener('mousemove', handleMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMove);
    }, [view, phase]);

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';
    const isNight = timeMode === 'night';

    const tabs: Array<{ key: TravelerTabKey; label: string }> = [
        {
            key: 'profile',
            label: isEn
                ? isRpg
                    ? "Traveler's Quarters"
                    : 'Profile & PKL'
                : isRpg
                  ? 'Kamar Petualang'
                  : 'Profil & PKL',
        },
        {
            key: 'class',
            label: isEn
                ? isRpg
                    ? 'Class Lineage'
                    : 'Skill Track'
                : isRpg
                  ? 'Jalur Class'
                  : 'Jalur Keahlian',
        },
        {
            key: 'quests',
            label: isEn
                ? isRpg
                    ? 'Quest Board'
                    : 'Project Themes'
                : isRpg
                  ? 'Papan Quest'
                  : 'Tema Proyek',
        },
    ];

    const enterDesk = (tabKey: TravelerTabKey) => {
        setActiveTab(tabKey);
        setMobileTabsOpen(false);
        const idx = tabs.findIndex((t) => t.key === tabKey);
        if (idx >= 0) setFocusedTabIdx(idx);

        if (view === 'desk') return;
        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setView('desk');
            setPhase('idle');
            return;
        }

        if (phase !== 'idle') return;
        setHoveredSpotId(null);
        setPhase('zooming-to-desk');
        transitionTimerRef.current = window.setTimeout(() => {
            setView('desk');
            setPhase('idle');
        }, TRANSITION_MS);
    };

    const returnToRoom = () => {
        setMobileTabsOpen(false);
        if (view === 'room') return;
        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setView('room');
            setPhase('idle');
            return;
        }

        if (phase !== 'idle') return;
        setPhase('zooming-to-room');
        transitionTimerRef.current = window.setTimeout(() => {
            setView('room');
            setPhase('idle');
        }, TRANSITION_MS);
    };

    const cycleFocusedTab = (delta: number) => {
        setFocusedTabIdx((prev) => (prev + delta + tabs.length) % tabs.length);
    };

    const handleLogout = () => {
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const navigateToGate = (event: React.MouseEvent) => {
        event.preventDefault();
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.visit('/'), 180);
    };

    const divisionTitle = isEn ? profile.divisionLabelEn : profile.divisionLabelId;
    const focusedTab = tabs[focusedTabIdx] ?? tabs[0];

    const hoveredSpot = hoveredSpotId
        ? ROOM_OBJECT_HOTSPOTS.find((s) => s.id === hoveredSpotId) ?? null
        : null;
    const hoveredTabItem = hoveredSpot
        ? tabs.find((t) => t.key === hoveredSpot.tabKey) ?? null
        : null;

    const resolveSpotHint = (spot: RoomHotspotConfig) => {
        if (isEn) return isRpg ? spot.hintRpgEn : spot.hintNormalEn;
        return isRpg ? spot.hintRpgId : spot.hintNormalId;
    };

    const difficultyStyle = (diff: ProjectThemeSummary['difficulty']) => {
        if (diff === 'expert') return 'border-[#8B2C16] bg-[#8B2C16]/15 text-[#7A200E]';
        if (diff === 'advance') return 'border-[#A66E1E] bg-[#C88E32]/20 text-[#613E0B]';
        return 'border-[#2E6B42] bg-[#2E6B42]/15 text-[#194729]';
    };

    const showRoomLayer = view === 'room' || phase !== 'idle';
    const showDeskLayer = view === 'desk' || phase !== 'idle';

    const roomLayerMotionClass =
        phase === 'zooming-to-desk'
            ? 'fixed inset-0 z-50 pointer-events-none study-zoom-to-desk'
            : phase === 'zooming-to-room'
              ? 'fixed inset-0 z-50 pointer-events-none study-zoom-from-desk'
              : 'relative h-[100dvh] w-full';

    const deskLayerMotionClass =
        phase === 'zooming-to-desk'
            ? 'fixed inset-0 z-40 overflow-hidden desk-stage-enter'
            : phase === 'zooming-to-room'
              ? 'fixed inset-0 z-40 overflow-hidden desk-stage-exit'
              : 'relative min-h-[100dvh] w-full';

    const renderUtilityButtons = () => (
        <>
            <div
                className="nav-thin-lang h-8 sm:h-10"
                role="group"
                aria-label={isEn ? 'Select Language' : 'Pilih Bahasa'}
            >
                <img
                    src={isEn ? '/landing/ui/nav-lang-en.webp' : '/landing/ui/nav-lang-id.webp'}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
                <button
                    type="button"
                    aria-label="Bahasa Indonesia"
                    aria-pressed={!isEn}
                    onClick={() => setLang('id')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--id"
                />
                <button
                    type="button"
                    aria-label="English"
                    aria-pressed={isEn}
                    onClick={() => setLang('en')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--en"
                />
            </div>

            <button
                type="button"
                onClick={() => setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'))}
                aria-label={
                    isNight
                        ? isEn
                            ? 'Sunset Mode'
                            : 'Mode Senja'
                        : isEn
                          ? 'Night Mode'
                          : 'Mode Malam'
                }
                aria-pressed={isNight}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src={isNight ? '/landing/ui/nav-time-sun.webp' : '/landing/ui/nav-time-moon.webp'}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </button>

            <button
                type="button"
                onClick={() => setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'))}
                aria-label={mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                aria-pressed={mode === 'rpg'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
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
            </button>

            <a
                href="/"
                onClick={navigateToGate}
                aria-label={isEn ? 'Main Gate' : 'Gerbang Utama'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src="/landing/ui/nav-login.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </a>

            <button
                type="button"
                onClick={handleLogout}
                aria-label={isEn ? 'Sign Out' : 'Keluar'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src="/landing/ui/nav-logout.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </button>
        </>
    );

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? "Traveler's Quarters — CyberTavern"
                            : 'Student Dashboard — CyberTavern'
                        : isRpg
                          ? 'Kamar Petualang — CyberTavern'
                          : 'Dashboard Siswa PKL — CyberTavern'
                }
            />

            <div
                className={`landing-theme relative min-h-[100dvh] w-full overflow-x-clip bg-[#160e0b] text-[#F5EFE6] font-sans ${
                    isNight ? 'landing-night' : ''
                }`}
            >
                <TavernFlashNotice
                    success={flash.success}
                    error={flash.error}
                    mode={mode}
                    lang={lang}
                />

                {/* Exit veil — eliminates white flash when logging out or returning to Gate */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-[70] bg-[#160e0b] transition-opacity duration-[200ms] ${
                        exiting ? 'opacity-100' : 'opacity-0'
                    }`}
                />

                {/* ====================================================================
                    VIEW 2: DESK / PARCHMENT WORKSPACE (Zoomed-in Detail View)
                   ==================================================================== */}
                {showDeskLayer && (
                    <div className={`${deskLayerMotionClass} flex flex-col`}>
                        {/* Cozy Traveler Desk Backdrop Layer */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
                        >
                            <img
                                src="/landing/tavern/table-clean.webp"
                                alt=""
                                className={`block h-full w-full object-cover object-center transition-all duration-700 ${
                                    isNight ? 'brightness-[0.68] contrast-[1.06]' : 'brightness-90'
                                }`}
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: isNight
                                        ? 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 198, 118, 0.10) 0%, rgba(18, 10, 8, 0.65) 70%, rgba(10, 5, 4, 0.90) 100%)'
                                        : 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 210, 134, 0.14) 0%, rgba(22, 13, 9, 0.45) 70%, rgba(12, 7, 5, 0.84) 100%)',
                                }}
                            />
                        </div>

                        {/* Sticky Wooden Desk Navigation Header matching Super Admin Desk View */}
                        <header className="sticky top-0 z-40 h-[64px] sm:h-[72px] border-b border-[#462918]/85 bg-[#1B100B]/90 backdrop-blur-[2px] shadow-[0_6px_18px_rgba(8,4,2,0.72)]">
                            <div className="h-full px-3 sm:px-8 md:px-12 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                    <WoodButton
                                        variant="icon"
                                        icon="prev"
                                        iconSize="sm"
                                        aria-label={isEn ? 'Back to Room' : 'Kembali ke Kamar'}
                                        onClick={returnToRoom}
                                    />
                                    <a
                                        href="/"
                                        onClick={navigateToGate}
                                        className="hidden sm:inline-block font-cinzel text-[16px] md:text-[20px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0"
                                    >
                                        CyberTavern
                                    </a>
                                    <div className="lg:hidden">
                                        <WoodButton
                                            variant="icon"
                                            icon={mobileTabsOpen ? 'close' : 'menu'}
                                            iconSize="sm"
                                            aria-label={
                                                mobileTabsOpen
                                                    ? isEn
                                                        ? 'Close menu'
                                                        : 'Tutup menu'
                                                    : isEn
                                                      ? 'Open menu'
                                                      : 'Buka menu'
                                            }
                                            aria-expanded={mobileTabsOpen}
                                            onClick={() => setMobileTabsOpen((prev) => !prev)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 md:gap-6 shrink-0">
                                    <nav
                                        aria-label={
                                            isEn
                                                ? 'Traveler Navigation'
                                                : 'Navigasi Kamar Traveler'
                                        }
                                        className="hidden lg:flex items-center gap-6 xl:gap-8"
                                    >
                                        {tabs.map((tab) => {
                                            const active = activeTab === tab.key;
                                            return (
                                                <button
                                                    key={tab.key}
                                                    type="button"
                                                    onClick={() => setActiveTab(tab.key)}
                                                    className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap transition-colors ${
                                                        active
                                                            ? 'text-[#F6E3B0]'
                                                            : 'text-[#FFF8F1]/80 hover:text-[#F6E3B0]'
                                                    }`}
                                                >
                                                    {tab.label}
                                                    {active && (
                                                        <img
                                                            src="/landing/ui/nav-active-star.webp"
                                                            alt=""
                                                            aria-hidden="true"
                                                            draggable={false}
                                                            className="pointer-events-none select-none absolute -bottom-3.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2"
                                                        />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </nav>

                                    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                                        {renderUtilityButtons()}
                                    </div>
                                </div>
                            </div>

                            {mobileTabsOpen && (
                                <nav
                                    aria-label={
                                        isEn
                                            ? 'Mobile Traveler Menu'
                                            : 'Menu Mobile Kamar Traveler'
                                    }
                                    className="lg:hidden border-t border-[#3E2416] bg-[#190F0A]/96 px-4 py-3 flex flex-wrap gap-2"
                                >
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => {
                                                setActiveTab(tab.key);
                                                setMobileTabsOpen(false);
                                            }}
                                            className={`tavern-frame-btn !min-h-[34px] !px-3.5 !text-[10px] ${
                                                activeTab === tab.key
                                                    ? 'brightness-115 !text-[#FFF8F1]'
                                                    : 'opacity-80'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>
                            )}
                        </header>

                        {/* Main Content Desk */}
                        <main className="relative z-10 mx-auto w-full max-w-6xl px-3 sm:px-8 py-5 sm:py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5 flex-1">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                {/* Left Column: Class Card Display */}
                                <div className="lg:col-span-4 flex flex-col items-center">
                                    <div className="w-full max-w-[290px] rounded-[6px] border-2 border-[#C89448]/75 bg-[#1B110B]/92 p-3 shadow-[0_22px_44px_rgba(6,3,1,0.82)]">
                                        <div className="aspect-[3/4] w-full overflow-hidden rounded-[3px] border border-[#5B3A21]">
                                            <img
                                                src={`/landing/cards/${classLine?.slug ?? 'unknown'}.webp`}
                                                alt={classLine?.rankCName ?? 'Traveler Class'}
                                                className="h-full w-full object-cover"
                                                draggable={false}
                                            />
                                        </div>
                                        <div className="mt-3 text-center">
                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9A85A]">
                                                {isRpg ? profile.divisionRpgTitle : divisionTitle}
                                            </p>
                                            <h2 className="mt-0.5 font-cinzel text-lg font-bold uppercase tracking-[0.08em] text-[#FFF8F1]">
                                                {classLine?.rankCName ?? '-'}
                                            </h2>
                                            <p className="mt-0.5 font-sans text-xs text-[#D9C7B0]/90">
                                                {profile.name}
                                            </p>
                                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-[2px] border border-[#D4A15A]/50 bg-[#2C1B12] px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                                <Award className="h-3 w-3" />
                                                <span>Rank C · Starter</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Parchment Panel matching Active Tab */}
                                <div className="lg:col-span-8">
                                    <FantasyScrollPanel className="w-full">
                                        {activeTab === 'profile' && (
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                        {isRpg
                                                            ? 'Kamar Pengelana · Identitas Guild'
                                                            : 'Profil & Penempatan PKL'}
                                                    </p>
                                                    <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                        {profile.name}
                                                    </h2>
                                                    <p className="font-sans text-xs text-[#54321D]">
                                                        {profile.email}
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3">
                                                        <div className="flex items-center gap-2 text-[#7A3415]">
                                                            <Compass className="h-4 w-4" />
                                                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em]">
                                                                {isEn ? 'Division' : 'Divisi Aktif'}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                            {divisionTitle}
                                                        </p>
                                                        <p className="font-sans text-xs text-[#54321D]">
                                                            {profile.divisionRpgTitle}
                                                        </p>
                                                    </div>

                                                    <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3">
                                                        <div className="flex items-center gap-2 text-[#7A3415]">
                                                            <Shield className="h-4 w-4" />
                                                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em]">
                                                                {isRpg
                                                                    ? 'Asal Guild & Periode'
                                                                    : 'Sekolah & Gelombang'}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                            {profile.guildName ??
                                                                (isEn
                                                                    ? 'Not assigned'
                                                                    : 'Belum terhubung')}
                                                        </p>
                                                        <p className="font-sans text-xs text-[#54321D]">
                                                            {profile.periodName
                                                                ? `${profile.periodName} (${profile.periodStart ?? '-'} s/d ${profile.periodEnd ?? '-'})`
                                                                : isEn
                                                                  ? 'No active period'
                                                                  : 'Periode belum ditautkan'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {classLine && (
                                                    <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3.5">
                                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                            {isEn
                                                                ? 'Specialization Focus'
                                                                : 'Fokus Spesialisasi'}
                                                        </p>
                                                        <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                            {classLine.rankCName} —{' '}
                                                            {classLine.domainFocus}
                                                        </p>
                                                        <p className="mt-1 font-sans text-xs leading-relaxed text-[#3F2414]">
                                                            {isRpg
                                                                ? classLine.descriptionRpg
                                                                : classLine.descriptionNormal}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {activeTab === 'class' && classLine && (
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                        {isRpg
                                                            ? 'Pohon Evolusi Class'
                                                            : 'Jenjang Kompetensi'}
                                                    </p>
                                                    <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                        {classLine.rankCName} Lineage
                                                    </h2>
                                                </div>

                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                    {[
                                                        {
                                                            tier: 'Rank C',
                                                            name: classLine.rankCName,
                                                            current: true,
                                                        },
                                                        {
                                                            tier: 'Rank B',
                                                            name: classLine.rankBName,
                                                            current: false,
                                                        },
                                                        {
                                                            tier: 'Rank A',
                                                            name: classLine.rankAName,
                                                            current: false,
                                                        },
                                                        {
                                                            tier: 'Rank S',
                                                            name: classLine.rankSName,
                                                            current: false,
                                                        },
                                                    ].map((step) => (
                                                        <div
                                                            key={step.tier}
                                                            className={`rounded-[4px] border p-3 text-center ${
                                                                step.current
                                                                    ? 'border-[#8B2C16] bg-[#8B2C16]/15 ring-1 ring-[#C6862C]'
                                                                    : 'border-[#6E4728]/40 bg-[#FFFDF8]/60 opacity-75'
                                                            }`}
                                                        >
                                                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                {step.tier}
                                                            </span>
                                                            <p className="mt-1 font-cinzel text-sm font-bold text-[#241108]">
                                                                {step.name}
                                                            </p>
                                                            <span className="mt-1 inline-block font-sans text-[10px] font-semibold text-[#54321D]">
                                                                {step.current
                                                                    ? isEn
                                                                        ? 'Active'
                                                                        : 'Aktif'
                                                                    : isEn
                                                                      ? 'Locked'
                                                                      : 'Terkunci'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <p className="font-sans text-xs leading-relaxed text-[#3F2414]">
                                                    {isEn
                                                        ? 'Complete Quest Projects and weekly evaluations from your Quest Master and Trainers to advance from Rank C toward Rank S.'
                                                        : 'Selesaikan proyek Quest dan evaluasi berkala dari Quest Master & Trainer untuk naik peringkat dari Rank C hingga Rank S.'}
                                                </p>
                                            </div>
                                        )}

                                        {activeTab === 'quests' && (
                                            <div className="space-y-3.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div>
                                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                            {isRpg
                                                                ? 'Katalog Tema Quest Tavern'
                                                                : 'Daftar Tema Proyek PKL'}
                                                        </p>
                                                        <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                            {isEn
                                                                ? 'Available Quests'
                                                                : 'Quest Tersedia'}
                                                        </h2>
                                                    </div>
                                                    <ScrollText className="h-5 w-5 text-[#7A3415]" />
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    {projectThemes.map((theme) => (
                                                        <div
                                                            key={theme.id}
                                                            className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/78 p-3"
                                                        >
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span
                                                                    className={`rounded-[2px] border px-2 py-0.5 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] ${difficultyStyle(
                                                                        theme.difficulty,
                                                                    )}`}
                                                                >
                                                                    {theme.difficulty} · +
                                                                    {theme.weight} XP
                                                                </span>
                                                                <span className="font-sans text-[11px] font-semibold text-[#6E4728]">
                                                                    {theme.category}
                                                                </span>
                                                            </div>
                                                            <h3 className="mt-1.5 font-cinzel text-[13px] font-bold text-[#241108]">
                                                                {theme.title}
                                                            </h3>
                                                            {theme.description && (
                                                                <p className="mt-1 font-sans text-xs leading-snug text-[#4A2E1B]">
                                                                    {theme.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </FantasyScrollPanel>
                                </div>
                            </div>
                        </main>
                    </div>
                )}

                {/* ====================================================================
                    VIEW 1: FULL-SCREEN 100dvh TRAVELER ROOM (12-Layer Parallax)
                   ==================================================================== */}
                {showRoomLayer && (
                    <section
                        aria-label={isEn ? "Traveler's Quarters" : 'Kamar Petualang'}
                        className={`landing-theme ${roomLayerMotionClass} min-h-[540px] w-full overflow-hidden bg-[#190F0A] ${
                            isNight ? 'landing-night' : ''
                        }`}
                    >
                        {/* 16:9 Stage with 1.055x overscan so parallax never exposes edges */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video min-h-full min-w-full scale-[1.055] overflow-hidden select-none">
                            {/* LAYER 0: 7-Layer Outdoor Sunset / Night Vista framed to show upper valley + distant S-curve road */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute overflow-hidden"
                                style={{
                                    left: '30%',
                                    top: '9%',
                                    width: '40%',
                                    height: '61%',
                                }}
                            >
                                {OUTDOOR_VISTA_LAYERS.map((layer, idx) => (
                                    <div
                                        key={layer.key}
                                        ref={(el) => {
                                            vistaRefs.current[idx] = el;
                                        }}
                                        className="absolute -inset-[6%] will-change-transform"
                                    >
                                        <img
                                            src={layer.src}
                                            alt=""
                                            loading="eager"
                                            decoding="async"
                                            draggable={false}
                                            className={`block h-full w-full object-cover object-center ${layer.filterClass ?? ''}`}
                                        />
                                    </div>
                                ))}

                                {/* Night Sky Multiply Wash, Stars & Crescent Moon inside arched window */}
                                <div
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-700 ${
                                        isNight ? 'opacity-100' : 'opacity-0'
                                    }`}
                                >
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background:
                                                'linear-gradient(to bottom, rgba(10, 14, 34, 0.62) 0%, rgba(14, 18, 42, 0.38) 52%, rgba(8, 10, 24, 0.45) 100%)',
                                            mixBlendMode: 'multiply',
                                        }}
                                    />
                                    <div className="absolute inset-x-0 top-[10%] h-[44%]">
                                        {NIGHT_STARS.slice(0, 16).map((star, idx) => (
                                            <span
                                                key={idx}
                                                className="hero-night-star absolute rounded-full bg-[#FFF8E4]"
                                                style={{
                                                    left: star.left,
                                                    top: star.top,
                                                    width: `${star.size}px`,
                                                    height: `${star.size}px`,
                                                    animationDuration: star.dur,
                                                    animationDelay: star.delay,
                                                }}
                                            />
                                        ))}
                                        <span
                                            className="absolute left-[46%] top-[16%] h-6 w-6 rounded-full"
                                            style={{
                                                boxShadow: 'inset -6px -2px 0 0 #F9EAC3',
                                                filter: 'drop-shadow(0 0 10px rgba(246,227,176,0.65))',
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* LAYER 1: Stone & Wood Room Wall with transparent arched window cutout */}
                            <div
                                ref={wallRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[8] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-wall.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 2: Wall Props (Quest Board, Candle, Shutters, Bookshelf & Cloak) */}
                            <div
                                ref={wallPropsRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[12] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-wall-props.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 3: Wooden Desk */}
                            <div
                                ref={deskRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[16] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-desk.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 4: Traveler Leather Backpack */}
                            <div
                                ref={backpackRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[19] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-backpack.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 5: Desk Props (Open Journal + Quill, Rolled Scroll + Glowing Lantern) */}
                            <div
                                ref={deskPropsRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[22] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-desk-props.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* Warm Flickering Candle & Lantern Glows (matching Super Admin Study Room) */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[24]"
                            >
                                {ROOM_CANDLE_FLAMES.map((flame, idx) => (
                                    <div
                                        key={idx}
                                        className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                                        style={{
                                            left: `${flame.x}%`,
                                            top: `${flame.y}%`,
                                            width: flame.size,
                                        }}
                                    >
                                        <div
                                            className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen transition-opacity duration-700"
                                            style={{
                                                opacity: isNight
                                                    ? Math.min(0.95, flame.alpha + 0.3)
                                                    : flame.alpha,
                                                animationDuration: flame.dur,
                                                animationDelay: flame.delay,
                                                background:
                                                    'radial-gradient(circle, rgba(255, 224, 150, 0.78) 0%, rgba(226, 138, 62, 0.38) 36%, rgba(212, 148, 72, 0.12) 60%, transparent 76%)',
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Floating Ambient Golden Fireflies / Dust Motes */}
                            <div className="pointer-events-none absolute inset-0 z-[25]">
                                <Fireflies />
                            </div>

                            {/* Interactive Diegetic Object Hotspots */}
                            {ROOM_OBJECT_HOTSPOTS.map((spot) => {
                                const tab = tabs.find((t) => t.key === spot.tabKey);
                                return (
                                    <button
                                        key={spot.id}
                                        type="button"
                                        onMouseEnter={() => setHoveredSpotId(spot.id)}
                                        onMouseLeave={() =>
                                            setHoveredSpotId((prev) =>
                                                prev === spot.id ? null : prev,
                                            )
                                        }
                                        onFocus={() => setHoveredSpotId(spot.id)}
                                        onBlur={() =>
                                            setHoveredSpotId((prev) =>
                                                prev === spot.id ? null : prev,
                                            )
                                        }
                                        onClick={() => enterDesk(spot.tabKey)}
                                        aria-label={`${tab?.label ?? spot.tabKey} — ${resolveSpotHint(spot)}`}
                                        style={{
                                            left: spot.left,
                                            top: spot.top,
                                            width: spot.width,
                                            height: spot.height,
                                        }}
                                        className="absolute z-[28] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0BE6E] rounded-[4px]"
                                    />
                                );
                            })}

                            {/* Hall-Style Dynamic Spotlight Overlay when hovering an object */}
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 z-[26] transition-opacity duration-300 ${
                                    hoveredSpot ? 'opacity-100' : 'opacity-0'
                                }`}
                                style={
                                    hoveredSpot
                                        ? {
                                              background: `radial-gradient(ellipse 22% 32% at ${hoveredSpot.spotX} ${hoveredSpot.spotY}, rgba(255, 224, 148, 0.16) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.48) 88%)`,
                                          }
                                        : undefined
                                }
                            />
                        </div>

                        {/* Top & bottom scrims */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 z-[28] h-24"
                            style={{
                                background:
                                    'linear-gradient(to bottom, rgba(16, 9, 6, 0.72) 0%, rgba(16, 9, 6, 0.34) 55%, transparent 100%)',
                            }}
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 z-[28] h-24"
                            style={{
                                background:
                                    'linear-gradient(to top, rgba(18, 10, 6, 0.62) 0%, rgba(18, 10, 6, 0.24) 55%, transparent 100%)',
                            }}
                        />

                        {/* Top Floating Bar matching Admin Study Room */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-1.5 sm:gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.82)] to-transparent">
                            <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 min-w-0">
                                <a
                                    href="/"
                                    onClick={navigateToGate}
                                    className="font-cinzel text-[13px] sm:text-[20px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.75)]"
                                >
                                    CyberTavern
                                </a>
                            </div>

                            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 md:gap-6 lg:gap-8 shrink-0">
                                <nav
                                    aria-label={
                                        isEn
                                            ? 'Choose Traveler Room Section'
                                            : 'Pilih Menu Kamar Traveler'
                                    }
                                    className="hidden lg:flex items-center lg:gap-6 xl:gap-8"
                                >
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => enterDesk(tab.key)}
                                            className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFF8F1]/85 hover:text-[#F6E3B0] transition-colors cursor-pointer whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.8)]"
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>

                                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                                    {renderUtilityButtons()}
                                </div>
                            </div>
                        </div>

                        {/* Unboxed RPG Hover Title right below CYBERTAVERN logo (matching Admin & /enter) */}
                        <div
                            aria-live="polite"
                            className={`pointer-events-none fixed top-[70px] sm:top-[76px] left-4 sm:left-6 md:left-12 z-30 transition-all duration-200 ${
                                hoveredSpot && hoveredTabItem
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 -translate-y-1'
                            }`}
                        >
                            {hoveredSpot && hoveredTabItem && (
                                <div>
                                    <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                        {resolveSpotHint(hoveredSpot)}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.98)]">
                                        {hoveredTabItem.label}
                                    </p>
                                    <p className="mt-1 font-sans text-xs sm:text-[13px] font-medium text-[#F5EFE6]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                        {isEn ? 'Click object to open' : 'Klik objek untuk membuka'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Bottom Center Prev / Primary Feature / Next Selector + Mobile Quick-Jump */}
                        <h1 className="sr-only">
                            {isEn
                                ? isRpg
                                    ? "Traveler's Quarters"
                                    : 'Student Dashboard'
                                : isRpg
                                  ? 'Kamar Petualang'
                                  : 'Dashboard Siswa PKL'}
                        </h1>
                        <div className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-7 z-30 flex flex-col items-center justify-center gap-2.5 px-3 sm:px-4 pb-[env(safe-area-inset-bottom)]">
                            {/* Mobile Quick-Jump Strip */}
                            <div className="lg:hidden pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-md">
                                {tabs.map((tab) => {
                                    const isFocused = tab.key === focusedTab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => enterDesk(tab.key)}
                                            className={`tavern-frame-btn !min-h-[32px] !px-3 !text-[10px] ${
                                                isFocused
                                                    ? '!text-[#FFE8B0] brightness-115'
                                                    : 'opacity-90'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-4">
                                <WoodButton
                                    variant="icon"
                                    icon="prev"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Previous menu' : 'Menu sebelumnya'}
                                    onClick={() => cycleFocusedTab(-1)}
                                />

                                <WoodButton
                                    variant="primary"
                                    pulse
                                    onClick={() => enterDesk(focusedTab.key)}
                                >
                                    {focusedTab.label}
                                </WoodButton>

                                <WoodButton
                                    variant="icon"
                                    icon="next"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Next menu' : 'Menu berikutnya'}
                                    onClick={() => cycleFocusedTab(1)}
                                />
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}
