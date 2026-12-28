import React, { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import gsap from 'gsap';
import { Home, LogOut } from 'lucide-react';
import { NIGHT_STARS } from '@/Components/Landing/Hero';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { TavernFlashNotice } from '@/Components/ui/TavernFlashNotice';
import { useIndonesiaTimeMode } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { SharedPageProps, UiMode } from '@/types/auth';

export type AdminTabKey = 'overview' | 'guilds' | 'accounts' | 'tokens' | 'dataset';
type MobileStudyStop = AdminTabKey | 'center';
const MOBILE_STUDY_STOPS: MobileStudyStop[] = [
    'accounts',
    'guilds',
    'tokens',
    'center',
    'overview',
    'dataset',
];

type DashboardView = 'study' | 'desk';
type TransitionPhase = 'idle' | 'zooming-to-desk' | 'zooming-to-study';
type TransitionAxis = 'vertical' | 'right' | 'left';

export interface DashboardLayoutProps {
    title: string;
    mode: UiMode;
    lang?: LandingLang;
    onChangeLang?: (lang: LandingLang) => void;
    onToggleMode: () => void;
    activeKey?: AdminTabKey;
    onSelectTab?: (key: AdminTabKey) => void;
    children: React.ReactNode;
}

interface DeskNavItem {
    key: AdminTabKey;
    rpgLabel: string;
    rpgLabelEn: string;
    normalLabel: string;
    normalLabelEn: string;
    href?: string;
}

export const SUPER_ADMIN_TABS: DeskNavItem[] = [
    {
        key: 'overview',
        rpgLabel: 'Kitab Tavern',
        rpgLabelEn: 'Tavern Codex',
        normalLabel: 'Ringkasan',
        normalLabelEn: 'Overview',
        href: '/admin/dashboard',
    },
    {
        key: 'guilds',
        rpgLabel: 'Piagam Guild',
        rpgLabelEn: 'Guild Charters',
        normalLabel: 'Sekolah & Periode',
        normalLabelEn: 'Schools & Periods',
    },
    {
        key: 'accounts',
        rpgLabel: 'Dewan Peran',
        rpgLabelEn: 'Role Council',
        normalLabel: 'Manajemen Akun',
        normalLabelEn: 'Accounts',
    },
    {
        key: 'tokens',
        rpgLabel: 'Segel Undangan',
        rpgLabelEn: 'Invite Seals',
        normalLabel: 'Token Daftar',
        normalLabelEn: 'Invite Tokens',
    },
    {
        key: 'dataset',
        rpgLabel: 'Grimoire Class',
        rpgLabelEn: 'Class Grimoire',
        normalLabel: 'Dataset & Class',
        normalLabelEn: 'Dataset & Class',
    },
];

const STUDY_CANDLE_FLAMES = [
    { x: 16.14, y: 33.73, size: '18%', alpha: 0.56, dur: '3.2s', delay: '0s' },
    { x: 3.24, y: 64.77, size: '20%', alpha: 0.62, dur: '2.7s', delay: '-1.3s' },
] as const;

interface WindowVistaLayerConfig {
    key: string;
    src: string;
    factor: number;
    filterClass: string;
}

const WINDOW_VISTA_LAYERS: WindowVistaLayerConfig[] = [
    {
        key: 'sky',
        src: '/landing/dashboard/window-vista-sky.webp',
        factor: -0.18,
        filterClass: 'study-vista-layer study-vista-layer--sky',
    },
    {
        key: 'far-peaks',
        src: '/landing/dashboard/window-vista-far-peaks.webp',
        factor: -0.34,
        filterClass: 'study-vista-layer study-vista-layer--far',
    },
    {
        key: 'mid-peaks',
        src: '/landing/dashboard/window-vista-mid-peaks.webp',
        factor: -0.52,
        filterClass: 'study-vista-layer study-vista-layer--mid',
    },
    {
        key: 'valley',
        src: '/landing/dashboard/window-vista-valley.webp',
        factor: -0.7,
        filterClass: 'study-vista-layer study-vista-layer--valley',
    },
    {
        key: 'cliffs',
        src: '/landing/dashboard/window-vista-cliffs.webp',
        factor: -0.92,
        filterClass: 'study-vista-layer study-vista-layer--cliffs',
    },
];

const GUILD_WALL_CANDLES = [
    { x: 96.09, y: 31.48, size: '24vw', alpha: 0.62, dur: '3.0s', delay: '0s' },
    { x: 76.41, y: 61.3, size: '26vw', alpha: 0.66, dur: '2.6s', delay: '-1.1s' },
] as const;

const SHUTTER_STAGE_MASK_STYLE = {
    WebkitMaskImage: 'url(/landing/dashboard/shutter-stage-mask.png)',
    maskImage: 'url(/landing/dashboard/shutter-stage-mask.png)',
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
} as const;

const TRANSITION_MS = 540;

interface DeskStagePropConfig {
    id: string;
    src: string;
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
    width: number;
    originClass: string;
    delayMs: number;
    enterX: number;
    enterY: number;
    enterRotate: number;
}

const DESK_STAGE_PROPS: DeskStagePropConfig[] = [
    {
        id: 'desk-quill',
        src: '/landing/dashboard/desk-prop-quill.webp',
        left: 1.0,
        top: 9.2,
        width: 15.5,
        originClass: 'origin-top-left',
        delayMs: 140,
        enterX: -95,
        enterY: -55,
        enterRotate: -10,
    },
    {
        id: 'desk-hourglass',
        src: '/landing/dashboard/desk-prop-hourglass.webp',
        right: 1.6,
        bottom: 29,
        width: 6.4,
        originClass: 'origin-bottom-right',
        delayMs: 280,
        enterX: 95,
        enterY: 28,
        enterRotate: 9,
    },
    {
        id: 'desk-book',
        src: '/landing/dashboard/desk-prop-book.webp',
        right: 0.9,
        bottom: 1.8,
        width: 11.8,
        originClass: 'origin-bottom-right',
        delayMs: 420,
        enterX: 90,
        enterY: 85,
        enterRotate: 10,
    },
];

interface StudyHotspotConfig {
    key: AdminTabKey;
    layer: 'sideProps' | 'deskProps';
    left: string;
    top: string;
    width: string;
    height: string;
    objectHintRpg: string;
    objectHintRpgEn: string;
    objectHintNormal: string;
    objectHintNormalEn: string;
}

const STUDY_OBJECT_HOTSPOTS: StudyHotspotConfig[] = [
    {
        key: 'accounts',
        layer: 'sideProps',
        left: '7.4%',
        top: '36%',
        width: '10%',
        height: '38%',
        objectHintRpg: 'Perisai Dewan Peran',
        objectHintRpgEn: 'Council of Roles Shield',
        objectHintNormal: 'Manajemen Akun',
        objectHintNormalEn: 'Account Management',
    },
    {
        key: 'guilds',
        layer: 'sideProps',
        left: '8.5%',
        top: '71%',
        width: '11%',
        height: '14%',
        objectHintRpg: 'Gulungan Piagam Guild',
        objectHintRpgEn: 'Guild Charter Scrolls',
        objectHintNormal: 'Sekolah & Periode',
        objectHintNormalEn: 'Schools & Periods',
    },
    {
        key: 'tokens',
        layer: 'deskProps',
        left: '17.5%',
        top: '80.5%',
        width: '13%',
        height: '19%',
        objectHintRpg: 'Pena Segel Undangan',
        objectHintRpgEn: 'Invitation Seal Quill',
        objectHintNormal: 'Token Pendaftaran',
        objectHintNormalEn: 'Registration Tokens',
    },
    {
        key: 'overview',
        layer: 'deskProps',
        left: '84.5%',
        top: '81%',
        width: '16%',
        height: '22%',
        objectHintRpg: 'Kitab Induk Tavern',
        objectHintRpgEn: 'Master Tavern Codex',
        objectHintNormal: 'Ringkasan Sistem',
        objectHintNormalEn: 'System Overview',
    },
    {
        key: 'dataset',
        layer: 'sideProps',
        left: '93%',
        top: '46%',
        width: '12%',
        height: '52%',
        objectHintRpg: 'Rak Grimoire Class',
        objectHintRpgEn: 'Class Grimoire Shelf',
        objectHintNormal: 'Dataset & Class',
        objectHintNormalEn: 'Dataset & Class',
    },
];

const DESK_PROP_DROP_SHADOW = 'drop-shadow(0 8px 12px rgba(0, 0, 0, 0.62))';

export function DashboardLayout({
    title,
    mode,
    lang: controlledLang,
    onChangeLang,
    onToggleMode,
    activeKey = 'overview',
    onSelectTab,
    children,
}: DashboardLayoutProps) {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const [view, setView] = useState<DashboardView>('study');
    const [phase, setPhase] = useState<TransitionPhase>('idle');
    const [transitionAxis, setTransitionAxis] = useState<TransitionAxis>('vertical');
    const [isWindowOpen, setIsWindowOpen] = useState<boolean>(true);
    const [mobileTabsOpen, setMobileTabsOpen] = useState(false);
    const [deskPropsSettled, setDeskPropsSettled] = useState<boolean>(false);
    const [focusedStudyTab, setFocusedStudyTab] = useState<AdminTabKey>(activeKey);
    const [hoveredStudyTab, setHoveredStudyTab] = useState<AdminTabKey | null>(null);
    const [cycledHudTab, setCycledHudTab] = useState<AdminTabKey | null>(null);
    const [exiting, setExiting] = useState<boolean>(false);
    const [isMobileStudy, setIsMobileStudy] = useState<boolean>(false);
    const [mobileStudyStop, setMobileStudyStop] = useState<MobileStudyStop>('center');
    const [mobilePanPx, setMobilePanPx] = useState<number>(0);
    const studyStageRef = useRef<HTMLDivElement | null>(null);
    const studySwipeStartX = useRef<number | null>(null);
    const cycleTimerRef = useRef<number | null>(null);
    const [internalLang, setInternalLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const lang = controlledLang ?? internalLang;
    const isEn = lang === 'en';
    const handleChangeLang = (next: LandingLang) => {
        setInternalLang(next);
        onChangeLang?.(next);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('lang', next);
            document.documentElement.lang = next;
        }
    };
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mq = window.matchMedia('(max-width: 1023px)');
        const update = () => {
            setIsMobileStudy(mq.matches);
        };
        update();
        mq.addEventListener('change', update);
        window.addEventListener('resize', update);
        return () => {
            mq.removeEventListener('change', update);
            window.removeEventListener('resize', update);
        };
    }, []);

    const cycleMobileStop = (delta: number) => {
        const idx = MOBILE_STUDY_STOPS.indexOf(mobileStudyStop);
        const nextIdx =
            (idx + delta + MOBILE_STUDY_STOPS.length) % MOBILE_STUDY_STOPS.length;
        const nextStop = MOBILE_STUDY_STOPS[nextIdx];
        setMobileStudyStop(nextStop);
        if (nextStop !== 'center') {
            setFocusedStudyTab(nextStop);
        }
    };

    useEffect(() => {
        if (typeof window === 'undefined' || !isMobileStudy) {
            setMobilePanPx(0);
            return;
        }
        const computePan = () => {
            if (mobileStudyStop === 'center') {
                setMobilePanPx(0);
                return;
            }
            const spot = STUDY_OBJECT_HOTSPOTS.find((s) => s.key === mobileStudyStop);
            if (!spot) {
                setMobilePanPx(0);
                return;
            }
            const stageW =
                studyStageRef.current?.offsetWidth || (window.innerHeight * 16) / 9;
            const vw = window.innerWidth;
            const maxShift = Math.max(0, (stageW - vw) / 2);
            const targetXPct = parseFloat(spot.left) / 100;
            const desired = (0.5 - targetXPct) * stageW;
            setMobilePanPx(Math.max(-maxShift, Math.min(maxShift, desired)));
        };
        computePan();
        window.addEventListener('resize', computePan);
        return () => window.removeEventListener('resize', computePan);
    }, [isMobileStudy, mobileStudyStop, view]);

    // Parallax layer refs from 5-depth outdoor mountain vista to closest desk props
    const vistaLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const wallParallaxRef = useRef<HTMLDivElement | null>(null);
    const windowParallaxRef = useRef<HTMLDivElement | null>(null);
    const sidePropsParallaxRef = useRef<HTMLDivElement | null>(null);
    const deskParallaxRef = useRef<HTMLDivElement | null>(null);
    const deskPropsParallaxRef = useRef<HTMLDivElement | null>(null);

    const [timeMode, toggleTimeMode] = useIndonesiaTimeMode();

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            if (cycleTimerRef.current !== null) window.clearTimeout(cycleTimerRef.current);
        };
    }, []);

    // Trigger staggered prop landing animation (matching TavernTableBackground) whenever Desk view enters
    useEffect(() => {
        const deskActive = view === 'desk' || phase === 'zooming-to-desk';
        if (!deskActive) {
            setDeskPropsSettled(false);
            return;
        }
        if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setDeskPropsSettled(true);
            return;
        }
        let raf2 = 0;
        const raf1 = window.requestAnimationFrame(() => {
            raf2 = window.requestAnimationFrame(() => {
                setDeskPropsSettled(true);
            });
        });
        return () => {
            window.cancelAnimationFrame(raf1);
            if (raf2) window.cancelAnimationFrame(raf2);
        };
    }, [view, phase]);

    // 6-Layer Mouse Parallax across Study View
    useEffect(() => {
        if (view !== 'study' || phase !== 'idle') return;
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(hover: none)').matches) return;

        const layers: Array<{ el: HTMLDivElement | null; factor: number }> = [
            ...WINDOW_VISTA_LAYERS.map((vistaLayer, index) => ({
                el: vistaLayerRefs.current[index] ?? null,
                factor: vistaLayer.factor,
            })),
            { el: wallParallaxRef.current, factor: 0.2 },
            { el: windowParallaxRef.current, factor: 0.3 },
            { el: sidePropsParallaxRef.current, factor: 0.5 },
            { el: deskParallaxRef.current, factor: 0.78 },
            { el: deskPropsParallaxRef.current, factor: 1.0 },
        ];

        const setters = layers
            .filter((item): item is { el: HTMLDivElement; factor: number } => item.el !== null)
            .map((item) => ({
                factor: item.factor,
                xTo: gsap.quickTo(item.el, 'x', { duration: 0.75, ease: 'power3.out' }),
                yTo: gsap.quickTo(item.el, 'y', { duration: 0.75, ease: 'power3.out' }),
            }));

        if (setters.length === 0) return;

        const maxShiftX = 22;
        const maxShiftY = 12;

        const handleMouseMove = (event: MouseEvent) => {
            const normX = event.clientX / window.innerWidth - 0.5;
            const normY = event.clientY / window.innerHeight - 0.5;
            setters.forEach((setter) => {
                setter.xTo(normX * maxShiftX * setter.factor);
                setter.yTo(normY * maxShiftY * setter.factor);
            });
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, [view, phase]);

    const user = auth.user;
    const isNight = timeMode === 'night';

    const navItems = user?.role === 'super_admin' ? SUPER_ADMIN_TABS : SUPER_ADMIN_TABS.slice(0, 1);

    useEffect(() => {
        if (view !== 'study') {
            setHoveredStudyTab(null);
            setCycledHudTab(null);
        }
    }, [view]);

    useEffect(() => {
        const handleWindowMouseOut = () => setHoveredStudyTab(null);
        document.addEventListener('mouseleave', handleWindowMouseOut);
        window.addEventListener('blur', handleWindowMouseOut);
        return () => {
            document.removeEventListener('mouseleave', handleWindowMouseOut);
            window.removeEventListener('blur', handleWindowMouseOut);
        };
    }, []);

    useEffect(() => {
        setFocusedStudyTab(activeKey);
    }, [activeKey]);

    const cycleFocusedStudyTab = (delta: number) => {
        const idx = navItems.findIndex((item) => item.key === focusedStudyTab);
        const currentIdx = idx >= 0 ? idx : 0;
        const nextIdx = (currentIdx + delta + navItems.length) % navItems.length;
        const nextKey = navItems[nextIdx].key;
        setHoveredStudyTab(null);
        setFocusedStudyTab(nextKey);
        setCycledHudTab(nextKey);
        if (cycleTimerRef.current !== null) {
            window.clearTimeout(cycleTimerRef.current);
        }
        cycleTimerRef.current = window.setTimeout(() => {
            setCycledHudTab(null);
            cycleTimerRef.current = null;
        }, 2400);
    };

    const focusedNavItem =
        navItems.find((item) => item.key === focusedStudyTab) ?? navItems[0];

    const resolveTabLabel = (item: DeskNavItem) =>
        isEn
            ? mode === 'rpg'
                ? item.rpgLabelEn
                : item.normalLabelEn
            : mode === 'rpg'
              ? item.rpgLabel
              : item.normalLabel;

    const resolveSpotHint = (spot: StudyHotspotConfig) =>
        isEn
            ? mode === 'rpg'
                ? spot.objectHintRpgEn
                : spot.objectHintNormalEn
            : mode === 'rpg'
              ? spot.objectHintRpg
              : spot.objectHintNormal;

    const handleLogout = () => {
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const navigateToGate = (event?: React.MouseEvent) => {
        event?.preventDefault();
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.visit('/'), 180);
    };

    const toggleTime = () => {
        toggleTimeMode();
    };

    const toggleWindowShutters = () => {
        setIsWindowOpen((prev) => !prev);
    };

    const handleShutterKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleWindowShutters();
        }
    };

    const clearPendingTimer = () => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const resolveTransitionAxis = (key: AdminTabKey): TransitionAxis => {
        if (key === 'dataset') return 'right';
        if (key === 'guilds' || key === 'accounts') return 'left';
        return 'vertical';
    };

    const enterDesk = (key: AdminTabKey) => {
        onSelectTab?.(key);
        setMobileTabsOpen(false);
        setHoveredStudyTab(null);
        setCycledHudTab(null);

        if (view === 'desk' && phase === 'idle') {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            clearPendingTimer();
            setView('desk');
            setPhase('idle');
            return;
        }

        if (phase === 'zooming-to-desk') return;

        clearPendingTimer();
        setTransitionAxis(resolveTransitionAxis(key));
        setPhase('zooming-to-desk');
        timerRef.current = window.setTimeout(() => {
            setView('desk');
            setPhase('idle');
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }, TRANSITION_MS);
    };

    const returnToStudy = () => {
        setMobileTabsOpen(false);
        setHoveredStudyTab(null);
        setCycledHudTab(null);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            clearPendingTimer();
            setView('study');
            setPhase('idle');
            return;
        }

        if (phase === 'zooming-to-study') return;

        clearPendingTimer();
        setTransitionAxis(resolveTransitionAxis(activeKey));
        setPhase('zooming-to-study');
        timerRef.current = window.setTimeout(() => {
            setView('study');
            setPhase('idle');
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }, TRANSITION_MS);
    };

    const renderUtilityButtons = () => (
        <>
            <div
                className="nav-thin-lang h-9 sm:h-10"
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
                    onClick={() => handleChangeLang('id')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--id"
                />
                <button
                    type="button"
                    aria-label="English"
                    aria-pressed={isEn}
                    onClick={() => handleChangeLang('en')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--en"
                />
            </div>

            <button
                type="button"
                onClick={toggleTime}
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
                    {isNight
                        ? isEn
                            ? 'Sunset Mode'
                            : 'Mode Senja'
                        : isEn
                          ? 'Night Mode'
                          : 'Mode Malam'}
                </span>
            </button>

            <button
                type="button"
                onClick={onToggleMode}
                aria-label={
                    mode === 'rpg'
                        ? isEn
                            ? 'Normal Mode'
                            : 'Mode Normal'
                        : isEn
                          ? 'RPG Mode'
                          : 'Mode RPG'
                }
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
                    {mode === 'rpg'
                        ? isEn
                            ? 'Normal Mode'
                            : 'Mode Normal'
                        : isEn
                          ? 'RPG Mode'
                          : 'Mode RPG'}
                </span>
            </button>

            <a
                href="/"
                onClick={navigateToGate}
                aria-label={isEn ? 'Main Gate' : 'Gerbang Utama'}
                className="tavern-frame-btn !min-h-[36px] !px-2.5 !text-[10.5px] gap-1.5 inline-flex items-center"
            >
                <Home className="h-3.5 w-3.5 shrink-0 text-[#F6E3B0]" aria-hidden="true" />
                <span className="hidden xl:inline">{isEn ? 'Gate' : 'Beranda'}</span>
            </a>

            <button
                type="button"
                onClick={handleLogout}
                aria-label={isEn ? 'Sign Out' : 'Keluar'}
                className="tavern-frame-btn !min-h-[36px] !px-2.5 !text-[10.5px] gap-1.5 inline-flex items-center"
            >
                <LogOut className="h-3.5 w-3.5 shrink-0 text-[#F6E3B0]" aria-hidden="true" />
                <span className="hidden xl:inline">{isEn ? 'Sign Out' : 'Keluar'}</span>
            </button>
        </>
    );

    const renderTopNavLinks = (showActiveStar: boolean) =>
        navItems.map((item) => {
            const label = resolveTabLabel(item);
            const isActive = showActiveStar && activeKey === item.key;

            return (
                <button
                    key={item.key}
                    type="button"
                    onClick={() => enterDesk(item.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.75)] ${
                        isActive
                            ? 'text-[#F6E3B0]'
                            : 'text-[#FFF8F1]/82 hover:text-[#F6E3B0]'
                    }`}
                >
                    {label}
                    {isActive && (
                        <img
                            src="/landing/ui/nav-active-star.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="pointer-events-none select-none absolute -bottom-3.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 drop-shadow-[0_0_6px_rgba(246,227,176,0.5)]"
                        />
                    )}
                </button>
            );
        });

    const renderStudyHotspots = (layer: StudyHotspotConfig['layer']) =>
        STUDY_OBJECT_HOTSPOTS.filter((spot) => spot.layer === layer).map((spot) => {
            const item = navItems.find((nav) => nav.key === spot.key);
            if (!item) return null;
            const label = resolveTabLabel(item);
            const activeSpotKey = hoveredStudyTab ?? cycledHudTab;
            const isActiveSpot = activeSpotKey === spot.key;
            const isHighlighted = isActiveSpot || (!activeSpotKey && focusedStudyTab === spot.key);

            return (
                <button
                    key={spot.key}
                    type="button"
                    aria-label={`${isEn ? 'Open' : 'Buka'} ${label}`}
                    onMouseEnter={() => {
                        setCycledHudTab(null);
                        setHoveredStudyTab(item.key);
                        setFocusedStudyTab(item.key);
                    }}
                    onMouseLeave={() =>
                        setHoveredStudyTab((prev) => (prev === item.key ? null : prev))
                    }
                    onFocus={(e) => {
                        if (!e.currentTarget.matches(':focus-visible')) return;
                        setCycledHudTab(null);
                        setHoveredStudyTab(item.key);
                        setFocusedStudyTab(item.key);
                    }}
                    onBlur={() =>
                        setHoveredStudyTab((prev) => (prev === item.key ? null : prev))
                    }
                    onClick={() => enterDesk(item.key)}
                    style={{
                        left: spot.left,
                        top: spot.top,
                        width: spot.width,
                        height: spot.height,
                    }}
                    className="group pointer-events-auto hidden md:flex items-center justify-center absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none"
                >
                    {/* Soft golden diegetic aura that lights up the interactive object */}
                    <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-3 transition-all duration-300 ${
                            isActiveSpot
                                ? 'opacity-100 scale-110'
                                : isHighlighted
                                  ? 'opacity-85 scale-105'
                                  : 'opacity-40 group-hover:opacity-100 group-hover:scale-110'
                        }`}
                        style={{
                            background: isActiveSpot
                                ? 'radial-gradient(closest-side, rgba(255, 228, 148, 0.72) 0%, rgba(235, 168, 72, 0.34) 50%, transparent 100%)'
                                : 'radial-gradient(closest-side, rgba(246, 212, 134, 0.42) 0%, rgba(212, 152, 68, 0.14) 55%, transparent 100%)',
                            mixBlendMode: 'screen',
                        }}
                    />

                    {/* Crisp pulsing arcane diamond glint (like FinalCta door emblem) — no floating box! */}
                    <span className="relative flex items-center justify-center">
                        <span
                            aria-hidden="true"
                            className={`study-hotspot-ring absolute h-8 w-8 rounded-full border transition-all duration-300 ${
                                isActiveSpot
                                    ? 'border-[#FFF0BA]/95 scale-115'
                                    : isHighlighted
                                      ? 'border-[#F6E3B0]/80'
                                      : 'border-[#D4A15A]/55 group-hover:border-[#FFF0BA]/95'
                            }`}
                        />
                        <span
                            aria-hidden="true"
                            className={`study-hotspot-pulse h-2.5 w-2.5 rotate-45 transition-all duration-300 ${
                                isActiveSpot
                                    ? 'bg-[#FFF7DC] shadow-[0_0_16px_rgba(255,226,136,1)] scale-125'
                                    : isHighlighted
                                      ? 'bg-[#FFF3CC] shadow-[0_0_12px_rgba(255,224,140,0.9)] scale-110'
                                      : 'bg-[#F6E3B0]/85 shadow-[0_0_8px_rgba(212,161,90,0.8)] group-hover:scale-125 group-hover:bg-[#FFF7DC]'
                            }`}
                        />
                    </span>
                </button>
            );
        });

    const renderDeskTabs = (showActiveStar: boolean) =>
        navItems.map((item) => {
            const label = resolveTabLabel(item);
            const isActive = activeKey === item.key;

            return (
                <div key={item.key} className="relative inline-flex items-center">
                    <WoodButton
                        variant="compact"
                        aria-pressed={showActiveStar && isActive}
                        onClick={() => enterDesk(item.key)}
                    >
                        {label}
                    </WoodButton>
                    {showActiveStar && isActive && (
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
        });

    const showStudyLayer = view === 'study' || phase !== 'idle';
    const showDeskLayer = view === 'desk' || phase !== 'idle';
    const isBookshelfStage = activeKey === 'dataset';
    const isGmtOverviewStage = activeKey === 'overview' || activeKey === 'tokens';
    const isGuildWallStage = activeKey === 'guilds' || activeKey === 'accounts';

    const studyExitClass =
        transitionAxis === 'right'
            ? 'study-slide-left'
            : transitionAxis === 'left'
              ? 'study-slide-right'
              : 'study-zoom-to-desk';

    const studyEnterClass =
        transitionAxis === 'right'
            ? 'study-slide-from-left'
            : transitionAxis === 'left'
              ? 'study-slide-from-right'
              : 'study-zoom-from-desk';

    const deskEnterClass =
        transitionAxis === 'right'
            ? 'bookshelf-stage-enter'
            : transitionAxis === 'left'
              ? 'guild-stage-enter'
              : 'desk-stage-enter';

    const deskExitClass =
        transitionAxis === 'right'
            ? 'bookshelf-stage-exit'
            : transitionAxis === 'left'
              ? 'guild-stage-exit'
              : 'desk-stage-exit';

    const studyLayerMotionClass =
        phase === 'zooming-to-desk'
            ? `fixed inset-0 z-50 pointer-events-none ${studyExitClass}`
            : phase === 'zooming-to-study'
              ? `fixed inset-0 z-50 pointer-events-none ${studyEnterClass}`
              : 'relative h-[100svh] w-full';

    const deskLayerMotionClass =
        phase === 'zooming-to-desk'
            ? `fixed inset-0 z-40 overflow-hidden ${deskEnterClass}`
            : phase === 'zooming-to-study'
              ? `fixed inset-0 z-40 overflow-hidden ${deskExitClass}`
              : 'relative min-h-screen w-full';

    const shutterLabel = isWindowOpen
        ? isEn
            ? 'Close shutters'
            : 'Tutup daun jendela'
        : isEn
          ? 'Open shutters'
          : 'Buka daun jendela';

    const activeHudTab = hoveredStudyTab ?? cycledHudTab;
    const hoveredHudItem = activeHudTab
        ? navItems.find((nav) => nav.key === activeHudTab) ?? null
        : null;
    const hoveredHudSpot = activeHudTab
        ? STUDY_OBJECT_HOTSPOTS.find((spot) => spot.key === activeHudTab) ?? null
        : null;
    const spotlightSpot = hoveredStudyTab
        ? STUDY_OBJECT_HOTSPOTS.find((spot) => spot.key === hoveredStudyTab) ?? null
        : isMobileStudy && mobileStudyStop !== 'center'
          ? STUDY_OBJECT_HOTSPOTS.find((spot) => spot.key === mobileStudyStop) ?? null
          : null;

    return (
        <div className="min-h-screen w-full overflow-x-clip bg-[#160e0b] text-[#F5EFE6] font-sans">
            <TavernFlashNotice
                success={flash.success}
                error={flash.error}
                mode={mode}
                lang={lang}
            />
            {/* Warm dark exit transition veil — eliminates white flash when leaving Study/Desk */}
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-[70] bg-[#160e0b] transition-opacity duration-[200ms] ${
                    exiting ? 'opacity-100' : 'opacity-0'
                }`}
            />
            {/* ====================================================================
                VIEW 2: WORK DESK (table-clean.webp + Parchment Papers)
               ==================================================================== */}
            {showDeskLayer && (
                <div
                    className={`landing-theme ${isNight ? 'landing-night' : ''} ${deskLayerMotionClass} flex flex-col bg-[#24160F]`}
                >
                    {/* Grounded background stage: Bookshelf + GM Silhouette (Dataset), GMT Table + Candle/Ink/Hourglass (Ringkasan), or Oak Desk */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
                    >
                        <img
                            src={
                                isBookshelfStage
                                    ? '/landing/dashboard/bookshelf-bg.webp'
                                    : isGmtOverviewStage
                                      ? '/landing/dashboard/gmt-table-bg.webp'
                                      : isGuildWallStage
                                        ? '/landing/dashboard/guild-wall-bg.webp'
                                        : '/landing/tavern/table-clean.webp'
                            }
                            alt=""
                            decoding="async"
                            draggable={false}
                            className="tavern-table-plate block h-full w-full object-cover object-center"
                        />
                        <div
                            className={`absolute inset-0 ${
                                isBookshelfStage
                                    ? 'bg-[#120A07]/42'
                                    : isGmtOverviewStage
                                      ? 'bg-[#120A06]/18'
                                      : isGuildWallStage
                                        ? 'bg-[#120A07]/38'
                                        : 'bg-[#120C09]/30'
                            }`}
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    'radial-gradient(ellipse 78% 74% at 50% 50%, transparent 44%, rgba(18, 9, 5, 0.42) 76%, rgba(10, 5, 3, 0.80) 100%)',
                            }}
                        />

                        {isBookshelfStage ? null : isGmtOverviewStage ? (
                            /* GMT Par pixel-aligned props overlay (lit candle + inkwell + quill top-left, hourglass top-right) */
                            <div
                                className={`hidden lg:block fixed inset-0 top-[52px] transition-[transform,opacity] ${
                                    deskPropsSettled
                                        ? 'duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : 'duration-200 ease-out'
                                } motion-reduce:transition-none will-change-transform`}
                                style={{
                                    opacity: deskPropsSettled ? 1 : 0,
                                    transform: deskPropsSettled
                                        ? 'translate3d(0px, 0px, 0px) scale(1)'
                                        : 'translate3d(0px, -18px, 0px) scale(1.03)',
                                    transitionDelay: deskPropsSettled ? '120ms' : '0ms',
                                }}
                            >
                                <img
                                    src="/landing/dashboard/gmt-props-overlay.webp"
                                    alt=""
                                    decoding="async"
                                    draggable={false}
                                    className="tavern-prop-img block h-full w-full object-cover object-top"
                                    style={{ filter: DESK_PROP_DROP_SHADOW }}
                                />
                                {/* Soft warm flickering candle halo on top-left GMT candle (6.82%, 16.30%) */}
                                <div
                                    className="absolute aspect-square w-[28vw] max-w-[380px] -translate-x-1/2 -translate-y-1/2"
                                    style={{ left: '6.82%', top: '16.30%' }}
                                >
                                    <div
                                        className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen"
                                        style={{
                                            opacity: isNight ? 0.82 : 0.56,
                                            background:
                                                'radial-gradient(circle, rgba(255, 218, 138, 0.52) 0%, rgba(226, 148, 66, 0.22) 40%, transparent 72%)',
                                            animationDuration: '3.1s',
                                        }}
                                    />
                                </div>
                            </div>
                        ) : isGuildWallStage ? (
                            /* Flickering amber glows on the 2 lit candles of Guild Wall (guild-wall-bg.webp) */
                            <div className="hidden lg:block fixed inset-0 pointer-events-none">
                                {GUILD_WALL_CANDLES.map((flame) => (
                                    <div
                                        key={flame.x}
                                        className="absolute aspect-square max-w-[340px] -translate-x-1/2 -translate-y-1/2"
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
                                                    ? Math.min(0.92, flame.alpha + 0.2)
                                                    : flame.alpha,
                                                background:
                                                    'radial-gradient(circle, rgba(255, 224, 150, 0.62) 0%, rgba(226, 138, 62, 0.28) 38%, transparent 74%)',
                                                animationDuration: flame.dur,
                                                animationDelay: flame.delay,
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Staggered entrance desk props (scrolls+inkwell, hourglass, leather book) */
                            DESK_STAGE_PROPS.map((prop) => (
                                <div
                                    key={prop.id}
                                    className="hidden lg:block absolute"
                                    style={{
                                        left: prop.left !== undefined ? `${prop.left}%` : undefined,
                                        right: prop.right !== undefined ? `${prop.right}%` : undefined,
                                        top: prop.top !== undefined ? `${prop.top}%` : undefined,
                                        bottom: prop.bottom !== undefined ? `${prop.bottom}%` : undefined,
                                        width: `${prop.width}%`,
                                    }}
                                >
                                    <div className={`w-full scale-[0.78] xl:scale-100 ${prop.originClass}`}>
                                        <div
                                            className={`w-full transition-[transform,opacity] ${
                                                deskPropsSettled
                                                    ? 'duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                                                    : 'duration-200 ease-out'
                                            } motion-reduce:transition-none will-change-transform`}
                                            style={{
                                                opacity: deskPropsSettled ? 1 : 0,
                                                transform: deskPropsSettled
                                                    ? 'translate3d(0px, 0px, 0px) scale(1) rotate(0deg)'
                                                    : `translate3d(${prop.enterX}px, ${prop.enterY}px, 0px) scale(0.86) rotate(${prop.enterRotate}deg)`,
                                                transitionDelay: deskPropsSettled ? `${prop.delayMs}ms` : '0ms',
                                            }}
                                        >
                                            <img
                                                src={prop.src}
                                                alt=""
                                                decoding="async"
                                                draggable={false}
                                                className="tavern-prop-img block h-auto w-full"
                                                style={{ filter: DESK_PROP_DROP_SHADOW }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}

                        {/* Game Master Silhouette present across ALL feature views (subtle shadowed observer at bottom-left) */}
                        <div
                            className={`hidden xl:block fixed left-0 bottom-0 z-[5] w-[20vw] max-w-[300px] min-w-[200px] transition-[transform,opacity] ${
                                deskPropsSettled
                                    ? 'duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                                    : 'duration-200 ease-out'
                            } motion-reduce:transition-none will-change-transform`}
                            style={{
                                opacity: deskPropsSettled ? 1 : 0,
                                transform: deskPropsSettled
                                    ? 'translate3d(-14%, 6%, 0px) scale(1)'
                                    : 'translate3d(-36%, 16%, 0px) scale(0.94)',
                                transitionDelay: deskPropsSettled ? '120ms' : '0ms',
                            }}
                        >
                            <img
                                src="/landing/dashboard/game-master-silhouette.webp"
                                alt=""
                                decoding="async"
                                draggable={false}
                                className="block h-auto w-full"
                                style={{
                                    filter: 'brightness(0.58) contrast(1.12) saturate(0.82) drop-shadow(0 14px 26px rgba(0, 0, 0, 0.92))',
                                }}
                            />
                        </div>
                    </div>

                    {/* Single clean wooden desk navigation header aligned with Landing Navbar */}
                    <div className="sticky top-0 z-40 h-[64px] sm:h-[72px] border-b border-[#462918]/85 bg-[#1B100B]/90 backdrop-blur-[2px] shadow-[0_6px_18px_rgba(8,4,2,0.72)]">
                        <div className="h-full px-3 sm:px-8 md:px-12 flex items-center justify-between gap-2 sm:gap-3">
                            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                                <WoodButton
                                    variant="icon"
                                    icon="prev"
                                    iconSize="sm"
                                    aria-label="Kembali ke Ruang Studi"
                                    onClick={returnToStudy}
                                />
                                <a
                                    href="/"
                                    onClick={navigateToGate}
                                    aria-label="CyberTavern"
                                    className="hidden sm:inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                                >
                                    <BrandLogo variant="rpg" />
                                </a>
                                <div className="lg:hidden">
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

                            <div className="flex items-center gap-3 md:gap-6 lg:gap-8 shrink-0">
                                <nav
                                    aria-label="Navigasi Meja Dashboard"
                                    className="hidden lg:flex items-center lg:gap-6 xl:gap-8"
                                >
                                    {renderTopNavLinks(true)}
                                </nav>

                                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                    {renderUtilityButtons()}
                                </div>
                            </div>
                        </div>

                        {mobileTabsOpen && (
                            <nav
                                aria-label="Menu Mobile Meja Kerja"
                                className="lg:hidden border-t border-[#3E2416] bg-[#190F0A]/95 px-4 py-3 flex flex-wrap gap-2"
                            >
                                {renderDeskTabs(true)}
                            </nav>
                        )}
                    </div>

                    <main className="relative z-10 mx-auto w-full min-w-0 max-w-7xl px-3 sm:px-8 py-3 sm:py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4 flex-1">
                        {children}
                    </main>
                </div>
            )}

            {/* ====================================================================
                VIEW 1: FULL-SCREEN 100svh STUDY ROOM (6-Layer Parallax + Shutters)
               ==================================================================== */}
            {showStudyLayer && (
                <header
                    className={`landing-theme ${studyLayerMotionClass} min-h-[560px] w-full overflow-hidden bg-[#190F0A] ${
                        isNight ? 'landing-night' : ''
                    }`}
                    onTouchStart={(e) => {
                        if (!isMobileStudy) return;
                        studySwipeStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                        if (!isMobileStudy || studySwipeStartX.current === null) return;
                        const delta =
                            (e.changedTouches[0]?.clientX ?? 0) - studySwipeStartX.current;
                        studySwipeStartX.current = null;
                        if (Math.abs(delta) < 40) return;
                        cycleMobileStop(delta < 0 ? 1 : -1);
                    }}
                >
                    {/* 16:9 Stage with smooth horizontal camera pan on mobile toward the active object */}
                    <div
                        ref={studyStageRef}
                        style={{
                            transform: isMobileStudy
                                ? `translate3d(calc(-50% + ${mobilePanPx.toFixed(1)}px), -50%, 0) scale(1.055)`
                                : undefined,
                        }}
                        className={`absolute left-1/2 top-1/2 aspect-video min-h-full min-w-full overflow-hidden select-none will-change-transform ${
                            isMobileStudy
                                ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
                                : '-translate-x-1/2 -translate-y-1/2 scale-[1.055]'
                        }`}
                    >
                        {/* LAYER 0: 5-Depth Outdoor Mountain Valley Vista (Window Par) inside arched window */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                        >
                            <div
                                className="absolute overflow-hidden"
                                style={{
                                    left: '34.2%',
                                    top: '18.2%',
                                    width: '31.6%',
                                    height: '53%',
                                }}
                            >
                                {WINDOW_VISTA_LAYERS.map((layer, index) => (
                                    <div
                                        key={layer.key}
                                        ref={(el) => {
                                            vistaLayerRefs.current[index] = el;
                                        }}
                                        className="absolute inset-0 scale-[1.15] will-change-transform"
                                    >
                                        <img
                                            src={layer.src}
                                            alt=""
                                            loading="eager"
                                            decoding="sync"
                                            draggable={false}
                                            className={`block h-full w-full object-cover object-center ${layer.filterClass}`}
                                        />
                                    </div>
                                ))}

                                {/* Deep midnight indigo wash + twinkling stars + crescent moon in open sky */}
                                <div
                                    className={`absolute inset-0 transition-opacity duration-700 ${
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
                                    {NIGHT_STARS.slice(0, 16).map((star, idx) => (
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
                                        className="absolute left-[46%] top-[15%] h-6 w-6 rounded-full"
                                        style={{
                                            boxShadow: 'inset -6px -2px 0 0 #F9EAC3',
                                            filter: 'drop-shadow(0 0 10px rgba(246,227,176,0.65))',
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* LAYER 1: Stone Brick Wall with arched window cutout */}
                        <div
                            ref={wallParallaxRef}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-[10] will-change-transform"
                        >
                            <img
                                src="/landing/dashboard/study-wall.webp"
                                alt=""
                                loading="eager"
                                decoding="sync"
                                draggable={false}
                                className={`h-full w-full object-cover ${
                                    isNight ? 'study-room-night' : 'study-room-day'
                                }`}
                            />
                        </div>

                        {/* LAYER 2: Interactive 3D Window Shutters + Static Wooden Frame & Sill */}
                        <div
                            ref={windowParallaxRef}
                            className="absolute inset-0 z-[15] will-change-transform"
                        >
                            {/* Clipped Shutter Stage: open outside hinges, neatly tucked inside arch when closed */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    perspective: '1400px',
                                    ...SHUTTER_STAGE_MASK_STYLE,
                                }}
                            >
                                {/* Left Shutter Leaf */}
                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={!isWindowOpen}
                                    aria-label={shutterLabel}
                                    onClick={toggleWindowShutters}
                                    onKeyDown={handleShutterKeyDown}
                                    className="group absolute cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A85A]"
                                    style={{
                                        left: '24.485%',
                                        top: '16.732%',
                                        width: '10.478%',
                                        height: '56.144%',
                                        perspective: '1200px',
                                    }}
                                >
                                    <img
                                        src="/landing/dashboard/shutter-left.webp"
                                        alt=""
                                        loading="eager"
                                        decoding="sync"
                                        draggable={false}
                                        className="block h-full w-full select-none transition-all duration-[820ms] ease-[cubic-bezier(0.32,0.08,0.24,1)] motion-reduce:transition-none group-hover:brightness-110"
                                        style={{
                                            transformOrigin: 'right center',
                                            transform: isWindowOpen
                                                ? 'rotateY(0deg) scaleX(1)'
                                                : 'rotateY(180deg) scaleX(1.48)',
                                            filter: isWindowOpen
                                                ? isNight
                                                    ? 'brightness(0.76)'
                                                    : 'brightness(1)'
                                                : 'brightness(0.84)',
                                        }}
                                    />
                                </div>

                                {/* Right Shutter Leaf */}
                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={!isWindowOpen}
                                    aria-label={shutterLabel}
                                    onClick={toggleWindowShutters}
                                    onKeyDown={handleShutterKeyDown}
                                    className="group absolute cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A85A]"
                                    style={{
                                        left: '65.037%',
                                        top: '16.732%',
                                        width: '10.441%',
                                        height: '55.752%',
                                        perspective: '1200px',
                                    }}
                                >
                                    <img
                                        src="/landing/dashboard/shutter-right.webp"
                                        alt=""
                                        loading="eager"
                                        decoding="sync"
                                        draggable={false}
                                        className="block h-full w-full select-none transition-all duration-[820ms] ease-[cubic-bezier(0.32,0.08,0.24,1)] motion-reduce:transition-none group-hover:brightness-110"
                                        style={{
                                            transformOrigin: 'left center',
                                            transform: isWindowOpen
                                                ? 'rotateY(0deg) scaleX(1)'
                                                : 'rotateY(-180deg) scaleX(1.48)',
                                            filter: isWindowOpen
                                                ? isNight
                                                    ? 'brightness(0.76)'
                                                    : 'brightness(1)'
                                                : 'brightness(0.84)',
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Window Arch Frame & Sill in front of shutters */}
                            <img
                                src="/landing/dashboard/study-window-frame.webp"
                                alt=""
                                aria-hidden="true"
                                loading="eager"
                                decoding="sync"
                                draggable={false}
                                className={`pointer-events-none absolute inset-0 h-full w-full object-cover select-none ${
                                    isNight ? 'study-room-night' : 'study-room-day'
                                }`}
                            />
                        </div>

                        {/* LAYER 3: Shields, Candles + Flickering Glows, Scrolls & Bookshelf + Diegetic Hotspots */}
                        <div
                            ref={sidePropsParallaxRef}
                            className="pointer-events-none absolute inset-0 z-[20] will-change-transform"
                        >
                            <img
                                src="/landing/dashboard/study-side-props.webp"
                                alt=""
                                aria-hidden="true"
                                loading="eager"
                                decoding="sync"
                                draggable={false}
                                className={`h-full w-full object-cover ${
                                    isNight ? 'study-room-night' : 'study-room-day'
                                }`}
                            />

                            {STUDY_CANDLE_FLAMES.map((flame) => (
                                <div
                                    key={flame.x}
                                    aria-hidden="true"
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
                                            opacity:
                                                isNight || !isWindowOpen
                                                    ? Math.min(0.95, flame.alpha + 0.28)
                                                    : flame.alpha,
                                            background:
                                                'radial-gradient(circle, rgba(255, 224, 150, 0.72) 0%, rgba(226, 138, 62, 0.34) 36%, rgba(212, 148, 72, 0.1) 60%, transparent 76%)',
                                            animationDuration: flame.dur,
                                            animationDelay: flame.delay,
                                        }}
                                    />
                                </div>
                            ))}

                            {renderStudyHotspots('sideProps')}
                        </div>

                        {/* LAYER 4: Foreground Oak Game Master Desk */}
                        <div
                            ref={deskParallaxRef}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-[24] will-change-transform"
                        >
                            <img
                                src="/landing/dashboard/study-desk.webp"
                                alt=""
                                loading="eager"
                                decoding="sync"
                                draggable={false}
                                className={`h-full w-full object-cover ${
                                    isNight ? 'study-room-night' : 'study-room-day'
                                }`}
                            />
                        </div>

                        {/* LAYER 5: Closest Foreground Desk Props (Quill, Inkwell, Hourglass, Book) + Diegetic Hotspots */}
                        <div
                            ref={deskPropsParallaxRef}
                            className="pointer-events-none absolute inset-0 z-[26] will-change-transform"
                        >
                            <img
                                src="/landing/dashboard/study-desk-props.webp"
                                alt=""
                                aria-hidden="true"
                                loading="eager"
                                decoding="sync"
                                draggable={false}
                                className={`h-full w-full object-cover ${
                                    isNight ? 'study-room-night' : 'study-room-day'
                                }`}
                            />

                            {renderStudyHotspots('deskProps')}
                        </div>

                        {/* Hall-style Dynamic Spotlight Overlay — ONLY dims room while actively hovering an object */}
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute inset-0 z-[27] transition-opacity duration-300 ${
                                spotlightSpot ? 'opacity-100' : 'opacity-0'
                            }`}
                            style={
                                spotlightSpot
                                    ? {
                                          background: `radial-gradient(ellipse 21% 32% at ${spotlightSpot.left} ${spotlightSpot.top}, rgba(255, 224, 148, 0.14) 0%, rgba(16, 9, 5, 0.22) 48%, rgba(8, 4, 3, 0.46) 88%)`,
                                      }
                                    : undefined
                            }
                        />
                    </div>

                    {/* Cozy warm interior dim when window shutters are closed */}
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 z-[27] transition-opacity duration-700 ${
                            isWindowOpen ? 'opacity-0' : 'opacity-100'
                        }`}
                        style={{
                            background:
                                'radial-gradient(circle at 12% 45%, rgba(24, 13, 8, 0.08) 0%, rgba(12, 7, 5, 0.32) 72%)',
                        }}
                    />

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
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-[28] h-20"
                        style={{
                            background:
                                'linear-gradient(to top, rgba(18, 10, 6, 0.52) 0%, rgba(18, 10, 6, 0.2) 55%, transparent 100%)',
                        }}
                    />

                    {/* Top Floating Bar aligned with Landing & Scene Navbar */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-1.5 sm:gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.82)] to-transparent">
                        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 min-w-0">
                            <a
                                href="/"
                                onClick={navigateToGate}
                                aria-label="CyberTavern"
                                className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                            >
                                <BrandLogo variant="rpg" />
                            </a>
                        </div>

                        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 md:gap-6 lg:gap-8 shrink-0">
                            <nav
                                aria-label={
                                    isEn
                                        ? 'Choose Study Room Tome'
                                        : 'Pilih Gulungan Ruang Studi'
                                }
                                className="hidden lg:flex items-center lg:gap-6 xl:gap-8"
                            >
                                {renderTopNavLinks(false)}
                            </nav>

                            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                                {renderUtilityButtons()}
                            </div>
                        </div>
                    </div>

                    {/* Unboxed, bold RPG Hover Title right below CYBERTAVERN logo (desktop only; mobile uses bottom dock) */}
                    <div
                        aria-live="polite"
                        className={`hidden lg:block pointer-events-none fixed top-[74px] left-4 sm:left-6 md:left-12 z-30 transition-all duration-200 ${
                            hoveredHudItem && hoveredHudSpot
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 -translate-y-1'
                        }`}
                    >
                        {hoveredHudItem && hoveredHudSpot && (
                            <div>
                                <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                    {resolveSpotHint(hoveredHudSpot)}
                                </p>
                                <p className="mt-0.5 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.98)]">
                                    {resolveTabLabel(hoveredHudItem)}
                                </p>
                                <p className="mt-1 font-sans text-xs sm:text-[13px] font-medium text-[#F5EFE6]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                    {isEn
                                        ? 'Click object to open'
                                        : 'Klik objek untuk membuka'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Deep warm bottom vignette on mobile so controls read cleanly over any object */}
                    <div
                        aria-hidden="true"
                        className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 z-[28] h-[44%] bg-gradient-to-t from-[#0E0704] via-[#120A07]/72 to-transparent"
                    />

                    {/* Accessible heading + Bottom Navigation Selector */}
                    <h1 className="sr-only">{title}</h1>
                    <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-7 z-30 flex flex-col items-center justify-center gap-3 px-4 pb-[env(safe-area-inset-bottom)]">
                        {/* Mobile: sleek Aula-style spotlight label + slide arrows + open/shutter button + 6 dots */}
                        <div className="lg:hidden pointer-events-auto flex w-full max-w-[380px] flex-col items-center text-center gap-2.5">
                            {(() => {
                                const isCenter = mobileStudyStop === 'center';
                                const activeSpot = isCenter
                                    ? null
                                    : STUDY_OBJECT_HOTSPOTS.find(
                                          (s) => s.key === mobileStudyStop,
                                      ) ?? null;
                                const activeItem = isCenter
                                    ? null
                                    : navItems.find((n) => n.key === mobileStudyStop) ??
                                      focusedNavItem;
                                return (
                                    <div key={mobileStudyStop} className="scene-fade-in space-y-0.5">
                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                            {isCenter
                                                ? isEn
                                                    ? 'Study Window'
                                                    : 'Jendela Ruang Studi'
                                                : activeSpot
                                                  ? resolveSpotHint(activeSpot)
                                                  : ''}
                                        </p>
                                        <p className="font-cinzel text-[22px] font-bold uppercase tracking-[0.08em] leading-tight text-[#FFF8F1] drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]">
                                            {isCenter
                                                ? isEn
                                                    ? 'Center Hall'
                                                    : 'Tengah Ruangan'
                                                : activeItem
                                                  ? resolveTabLabel(activeItem)
                                                  : ''}
                                        </p>
                                    </div>
                                );
                            })()}

                            <div className="flex items-center gap-2.5">
                                <WoodButton
                                    variant="icon"
                                    icon="prev"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Previous view' : 'Geser ke kiri'}
                                    onClick={() => cycleMobileStop(-1)}
                                />

                                <WoodButton
                                    variant="primary"
                                    pulse
                                    onClick={() => {
                                        if (mobileStudyStop === 'center') {
                                            toggleWindowShutters();
                                        } else {
                                            enterDesk(mobileStudyStop);
                                        }
                                    }}
                                >
                                    {mobileStudyStop === 'center'
                                        ? isWindowOpen
                                            ? isEn
                                                ? 'Close Window'
                                                : 'Tutup Jendela'
                                            : isEn
                                              ? 'Open Window'
                                              : 'Buka Jendela'
                                        : isEn
                                          ? 'Open'
                                          : 'Buka'}
                                </WoodButton>

                                <WoodButton
                                    variant="icon"
                                    icon="next"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Next view' : 'Geser ke kanan'}
                                    onClick={() => cycleMobileStop(1)}
                                />
                            </div>

                            <div
                                role="tablist"
                                aria-label={isEn ? 'Study Room views' : 'Posisi Ruang Studi'}
                                className="flex items-center justify-center gap-2 pt-0.5"
                            >
                                {MOBILE_STUDY_STOPS.map((stop) => {
                                    const isFocused = stop === mobileStudyStop;
                                    const stopLabel =
                                        stop === 'center'
                                            ? isEn
                                                ? 'Center Hall'
                                                : 'Tengah Ruangan'
                                            : (() => {
                                                  const found = navItems.find(
                                                      (i) => i.key === stop,
                                                  );
                                                  return found ? resolveTabLabel(found) : stop;
                                              })();
                                    return (
                                        <button
                                            key={stop}
                                            type="button"
                                            role="tab"
                                            aria-selected={isFocused}
                                            aria-label={stopLabel}
                                            onClick={() => {
                                                setMobileStudyStop(stop);
                                                if (stop !== 'center') {
                                                    setFocusedStudyTab(stop);
                                                }
                                            }}
                                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                                                isFocused
                                                    ? 'w-6 bg-[#F0BE6E] shadow-[0_0_8px_rgba(240,190,110,0.75)]'
                                                    : stop === 'center'
                                                      ? 'w-2.5 bg-[#FFE8B0]/65 hover:bg-[#FFE8B0]'
                                                      : 'w-2 bg-[#F3E3C3]/40 hover:bg-[#F3E3C3]/70'
                                            }`}
                                        />
                                    );
                                })}
                            </div>
                        </div>

                        {/* Desktop: iconic oak desk prev / active / next selector */}
                        <div className="hidden lg:flex pointer-events-auto items-center gap-2.5 sm:gap-4">
                            <WoodButton
                                variant="icon"
                                icon="prev"
                                iconSize="sm"
                                aria-label={isEn ? 'Previous feature' : 'Pilih fitur sebelumnya'}
                                onClick={() => cycleFocusedStudyTab(-1)}
                            />

                            <WoodButton
                                variant="primary"
                                pulse
                                onClick={() => enterDesk(focusedNavItem.key)}
                            >
                                {resolveTabLabel(focusedNavItem)}
                            </WoodButton>

                            <WoodButton
                                variant="icon"
                                icon="next"
                                iconSize="sm"
                                aria-label={isEn ? 'Next feature' : 'Pilih fitur berikutnya'}
                                onClick={() => cycleFocusedStudyTab(1)}
                            />
                        </div>
                    </div>
                </header>
            )}
        </div>
    );
}
