import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import gsap from 'gsap';
import { Menu, X } from 'lucide-react';
import {
    LandingLang,
    LandingMode,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

export interface SceneLayoutProps {
    mode: LandingMode;
    lang?: LandingLang;
    onChangeLang?: (lang: LandingLang) => void;
    onToggleMode: () => void;
    exiting?: boolean;
    /** When true (used by /enter & custom full-stage scenes), main fills the full interactive stage */
    fullStage?: boolean;
    /** Optional dedicated single-scene background image (e.g. Tavern Keeper bar close-up on /register) */
    backgroundSrc?: string;
    /** Optional parallax layer keys to illuminate with a diegetic golden outline glow on hover/focus */
    highlightedLayerKeys?: string[];
    /** Hide Login/Register nav links for authenticated flows like Traveler Onboarding */
    hideGuestLinks?: boolean;
    /** Optional sign-out handler shown in top-right nav when authenticated */
    onLogout?: () => void;
    children: React.ReactNode;
}

interface IntavernLayerConfig {
    key: string;
    src: string;
    factor: number;
    zClass: string;
}

const INTAVERN_PARALLAX_LAYERS: IntavernLayerConfig[] = [
    {
        key: 'room',
        src: '/landing/login/newtar/01-room.webp',
        factor: 0.14,
        zClass: 'z-[1]',
    },
    {
        key: 'balcony-table',
        src: '/landing/login/newtar/02-balcony-table.webp',
        factor: 0.26,
        zClass: 'z-[2]',
    },
    {
        key: 'kirito',
        src: '/landing/login/newtar/03-kirito.webp',
        factor: 0.26,
        zClass: 'z-[3]',
    },
    {
        key: 'balcony-rail',
        src: '/landing/login/newtar/04-balcony-rail.webp',
        factor: 0.26,
        zClass: 'z-[4]',
    },
    {
        key: 'eugeo',
        src: '/landing/login/newtar/05-eugeo.webp',
        factor: 0.26,
        zClass: 'z-[5]',
    },
    {
        key: 'barrels-backtable',
        src: '/landing/login/newtar/06-barrels-backtable.webp',
        factor: 0.42,
        zClass: 'z-[6]',
    },
    {
        key: 'tavern-keeper',
        src: '/landing/login/newtar/07-tavern-keeper.webp',
        factor: 0.64,
        zClass: 'z-[7]',
    },
    {
        key: 'bar-counter',
        src: '/landing/login/newtar/08-bar-counter.webp',
        factor: 0.64,
        zClass: 'z-[8]',
    },
    {
        key: 'gen',
        src: '/landing/login/newtar/09-gen.webp',
        factor: 0.64,
        zClass: 'z-[9]',
    },
    {
        key: 'frieren-table',
        src: '/landing/login/newtar/10-frieren-table.webp',
        factor: 0.9,
        zClass: 'z-[10]',
    },
    {
        key: 'lanterns',
        src: '/landing/login/newtar/11-lanterns.webp',
        factor: 1.06,
        zClass: 'z-[11]',
    },
];

export function SceneLayout({
    mode,
    lang = 'id',
    onChangeLang,
    onToggleMode,
    exiting = false,
    fullStage = false,
    backgroundSrc,
    highlightedLayerKeys = [],
    hideGuestLinks = false,
    onLogout,
    children,
}: SceneLayoutProps) {
    const { url } = usePage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const singleBgRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(hover: none)').matches) return;

        if (backgroundSrc) {
            const el = singleBgRef.current;
            if (!el) return;
            const xTo = gsap.quickTo(el, 'x', { duration: 0.85, ease: 'power3.out' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.85, ease: 'power3.out' });
            const onMouseMove = (event: MouseEvent) => {
                const normX = event.clientX / window.innerWidth - 0.5;
                const normY = event.clientY / window.innerHeight - 0.5;
                xTo(normX * 14);
                yTo(normY * 7);
            };
            window.addEventListener('mousemove', onMouseMove, { passive: true });
            return () => window.removeEventListener('mousemove', onMouseMove);
        }

        const setters = INTAVERN_PARALLAX_LAYERS.map((layer, index) => {
            const el = layerRefs.current[index];
            if (!el) return null;
            return {
                factor: layer.factor,
                xTo: gsap.quickTo(el, 'x', { duration: 0.75, ease: 'power3.out' }),
                yTo: gsap.quickTo(el, 'y', { duration: 0.75, ease: 'power3.out' }),
            };
        }).filter((item): item is NonNullable<typeof item> => item !== null);

        if (setters.length === 0) return;

        const maxShiftX = 20;
        const maxShiftY = 10;

        const onMouseMove = (event: MouseEvent) => {
            const normX = event.clientX / window.innerWidth - 0.5;
            const normY = event.clientY / window.innerHeight - 0.5;
            setters.forEach((s) => {
                s.xTo(normX * maxShiftX * s.factor);
                s.yTo(normY * maxShiftY * s.factor);
            });
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMouseMove);
    }, [backgroundSrc]);

    const isLogin = url.startsWith('/login');
    const isRegister = url.startsWith('/register');
    const isEnter = url.startsWith('/enter');

    const isEn = lang === 'en';

    const navLinks = [
        {
            href: '/',
            label: isEn
                ? mode === 'rpg'
                    ? 'Gate'
                    : 'Home'
                : mode === 'rpg'
                  ? 'Gerbang'
                  : 'Beranda',
            active: false,
        },
        {
            href: '/enter',
            label: isEn
                ? mode === 'rpg'
                    ? 'Tavern Hall'
                    : 'Choose Access'
                : mode === 'rpg'
                  ? 'Aula Tavern'
                  : 'Pilih Akses',
            active: isEnter,
        },
        { href: '/login', label: isEn ? 'Login' : 'Masuk', active: isLogin },
        { href: '/register', label: isEn ? 'Register' : 'Daftar', active: isRegister },
    ];

    const modeTooltip = pickText(landingContent.nav.modeToggle, mode, lang);

    return (
        <div className="landing-theme relative min-h-[100dvh] w-full overflow-x-clip font-sans flex flex-col bg-[#160e0b]">
            {/* Warm dark transition veil — prevents white body flashbang on page exit */}
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-[60] bg-[#160e0b] transition-opacity duration-[220ms] ${
                    exiting ? 'opacity-100' : 'opacity-0'
                }`}
            />

            {/* Tavern Interior Parallax Stage OR Dedicated Scene Background */}
            <div
                aria-hidden="true"
                className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden scene-fade-in"
            >
                {backgroundSrc ? (
                    <div
                        ref={singleBgRef}
                        className="absolute inset-0 scale-[1.05] will-change-transform"
                    >
                        <img
                            src={backgroundSrc}
                            alt=""
                            loading="eager"
                            decoding="sync"
                            draggable={false}
                            className="block h-full w-full object-cover object-center"
                        />
                    </div>
                ) : (
                    INTAVERN_PARALLAX_LAYERS.map((layer, index) => {
                        const isHighlighted = highlightedLayerKeys.includes(layer.key);
                        return (
                            <div
                                key={layer.key}
                                ref={(el) => {
                                    layerRefs.current[index] = el;
                                }}
                                className={`absolute inset-0 scale-[1.06] will-change-transform ${layer.zClass}`}
                            >
                                <img
                                    src={layer.src}
                                    alt=""
                                    loading="eager"
                                    decoding="sync"
                                    draggable={false}
                                    className="block h-full w-full object-cover object-center transition-[filter] duration-300"
                                    style={{
                                        filter: isHighlighted
                                            ? 'drop-shadow(0 0 10px rgba(255, 226, 132, 0.96)) drop-shadow(0 0 26px rgba(242, 168, 58, 0.68)) brightness(1.16) saturate(1.1)'
                                            : undefined,
                                    }}
                                />
                            </div>
                        );
                    })
                )}
            </div>

            {/* Warm ambient lighting & subtle contrast vignette */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-10"
                style={{
                    background: fullStage
                        ? 'radial-gradient(ellipse 75% 75% at 50% 48%, rgba(255, 195, 110, 0.06) 0%, rgba(16, 10, 8, 0.14) 68%, rgba(10, 6, 4, 0.42) 100%)'
                        : 'radial-gradient(ellipse 75% 75% at 36% 48%, rgba(255, 195, 110, 0.08) 0%, transparent 55%), linear-gradient(90deg, rgba(16, 10, 8, 0.14) 0%, rgba(16, 10, 8, 0.34) 55%, rgba(14, 9, 8, 0.58) 100%)',
                }}
            />

            {/* Unified Navbar aligned with Landing & Dashboard */}
            <header className="fixed top-0 inset-x-0 z-50 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.86)] via-[rgba(22,13,9,0.52)] to-transparent">
                <Link
                    href="/"
                    className="font-cinzel text-[13.5px] sm:text-[20px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.75)]"
                >
                    {landingContent.brand}
                </Link>

                <div className="flex items-center gap-1.5 sm:gap-5 md:gap-8 shrink-0">
                    {!hideGuestLinks && (
                        <nav
                            aria-label="Navigasi Gerbang CyberTavern"
                            className="hidden sm:flex items-center gap-5 md:gap-7"
                        >
                            {navLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.8)] ${
                                        item.active
                                            ? 'text-[#F6E3B0]'
                                            : 'text-[#FFF8F1]/80 hover:text-[#F6E3B0]'
                                    }`}
                                >
                                    {item.label}
                                    {item.active && (
                                        <img
                                            src="/landing/ui/nav-active-star.webp"
                                            alt=""
                                            aria-hidden="true"
                                            draggable={false}
                                            className="pointer-events-none select-none absolute -bottom-3.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 drop-shadow-[0_0_6px_rgba(246,227,176,0.5)]"
                                        />
                                    )}
                                </Link>
                            ))}
                        </nav>
                    )}

                    {onChangeLang && (
                        <div
                            className="nav-thin-lang h-8 sm:h-10"
                            role="group"
                            aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                        >
                            <img
                                src={
                                    lang === 'en'
                                        ? '/landing/ui/nav-lang-en.webp'
                                        : '/landing/ui/nav-lang-id.webp'
                                }
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <button
                                type="button"
                                aria-label="Bahasa Indonesia"
                                aria-pressed={lang === 'id'}
                                onClick={() => onChangeLang('id')}
                                className="nav-thin-lang__btn nav-thin-lang__btn--id"
                            />
                            <button
                                type="button"
                                aria-label="English"
                                aria-pressed={lang === 'en'}
                                onClick={() => onChangeLang('en')}
                                className="nav-thin-lang__btn nav-thin-lang__btn--en"
                            />
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={onToggleMode}
                        aria-label={modeTooltip}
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
                        <span role="tooltip" className="wood-tooltip hidden sm:block">
                            {modeTooltip}
                        </span>
                    </button>

                    {onLogout && (
                        <button
                            type="button"
                            onClick={onLogout}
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
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                {isEn ? 'Sign Out' : 'Keluar'}
                            </span>
                        </button>
                    )}

                    {!hideGuestLinks && (
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label={mobileMenuOpen ? (isEn ? 'Close menu' : 'Tutup menu') : (isEn ? 'Open menu' : 'Buka menu')}
                            aria-expanded={mobileMenuOpen}
                            className="sm:hidden tavern-frame-icon h-8 w-8"
                        >
                            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                        </button>
                    )}
                </div>
            </header>

            {/* Mobile Guest Navigation Drawer */}
            {!hideGuestLinks && mobileMenuOpen && (
                <nav
                    aria-label={isEn ? 'Mobile Gate Navigation' : 'Navigasi Mobile Gerbang'}
                    className="sm:hidden fixed top-[64px] inset-x-0 z-50 border-b border-[#C59B5F]/40 bg-[#190F0A]/96 backdrop-blur-md px-4 py-3 shadow-[0_14px_30px_rgba(0,0,0,0.85)]"
                >
                    <div className="grid grid-cols-2 gap-2">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`tavern-frame-btn !min-h-[38px] !px-3 !text-[10.5px] justify-center ${
                                    item.active ? '!text-[#FFE8B0] brightness-115' : ''
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </nav>
            )}

            {fullStage ? (
                <main className="relative z-30 flex-1 w-full min-h-[100dvh]">{children}</main>
            ) : (
                <main className="relative z-30 flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-12 pt-[76px] sm:pt-[88px] pb-8 pb-[max(2rem,env(safe-area-inset-bottom))] flex items-center justify-center md:justify-end">
                    {children}
                </main>
            )}
        </div>
    );
}
