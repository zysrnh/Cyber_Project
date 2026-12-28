import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Compass,
    GitBranch,
    LayoutGrid,
    LogIn,
    LogOut,
    Menu,
    Moon,
    Rocket,
    Sun,
    Swords,
    X,
} from 'lucide-react';
import {
    CodeSquareLinear,
    CpuBoltLinear,
    LayersMinimalisticLinear,
    MedalRibbonStarLinear,
} from '@icons-d2/react';
import {
    landingContent,
    pickText,
    type LandingLang,
    type DualText,
} from '@/Pages/Landing/landingContent';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { NormalBentoCta } from '@/Components/Landing/NormalBentoCta';
import { NormalProgressJourney } from '@/Components/Landing/NormalProgressJourney';
import type { SharedPageProps } from '@/types/auth';

import { useLandingParallax } from '@/hooks/useLandingParallax';
import './NormalLandingView.css';

export interface NormalLandingViewProps {
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onRequestModeSwitch: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    activeSlide: number;
    setActiveSlide: React.Dispatch<React.SetStateAction<number>>;
    dark: boolean;
    onToggleTheme: React.MouseEventHandler<HTMLButtonElement>;
    carousel: React.ReactNode;
}

export function NormalLandingView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
    activeSlide,
    setActiveSlide,
    dark,
    onToggleTheme,
    carousel,
}: NormalLandingViewProps) {
    const parallaxRef = useLandingParallax();
    const { auth } = usePage<SharedPageProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const wheelLockRef = useRef(-Infinity);
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    const isEn = lang === 'en';
    const mode = 'normal' as const;
    const totalSlides = landingContent.nav.links.length;

    const navLinks = landingContent.nav.links;
    const journeyTotal = landingContent.features.questBoard.items.length;
    const [journeyStage, setJourneyStage] = useState(0);
    const prevSlideRef = useRef(activeSlide);

    useEffect(() => {
        const prev = prevSlideRef.current;
        prevSlideRef.current = activeSlide;
        if (activeSlide === 1 && prev === 0) {
            setJourneyStage(0);
        } else if (activeSlide === 1 && prev > 1) {
            setJourneyStage(journeyTotal - 1);
        }
    }, [activeSlide, journeyTotal]);

    const goToSlide = useCallback(
        (index: number) => {
            setActiveSlide(Math.max(0, Math.min(totalSlides - 1, index)));
            setMobileOpen(false);
        },
        [totalSlides, setActiveSlide],
    );

    const stepSlide = useCallback(
        (delta: number) => {
            const isDesktopJourney =
                typeof window !== 'undefined' &&
                window.innerWidth >= 768 &&
                !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            if (activeSlide === 1 && isDesktopJourney) {
                if (delta > 0 && journeyStage < journeyTotal - 1) {
                    setJourneyStage((prev) => Math.min(journeyTotal - 1, prev + 1));
                    return true;
                }
                if (delta < 0 && journeyStage > 0) {
                    setJourneyStage((prev) => Math.max(0, prev - 1));
                    return true;
                }
            }

            setActiveSlide((prev) =>
                Math.max(0, Math.min(totalSlides - 1, prev + delta)),
            );
            return false;
        },
        [activeSlide, journeyStage, journeyTotal, totalSlides, setActiveSlide],
    );

    // Wheel & keyboard navigation across slides (no vertical page scroll)
    useEffect(() => {
        const onWheel = (event: WheelEvent) => {
            if (mobileOpen || event.ctrlKey || event.metaKey) return;
            const targetEl = event.target as HTMLElement | null;
            if (targetEl?.closest('[data-slide-scroll="true"]')) {
                const scroller = targetEl.closest(
                    '[data-slide-scroll="true"]',
                ) as HTMLElement;
                const canScrollVertically =
                    scroller.scrollHeight > scroller.clientHeight + 2;
                if (canScrollVertically) {
                    const atTop = scroller.scrollTop <= 1;
                    const atBottom =
                        scroller.scrollTop + scroller.clientHeight >=
                        scroller.scrollHeight - 1;
                    if (
                        (event.deltaY < 0 && !atTop) ||
                        (event.deltaY > 0 && !atBottom)
                    ) {
                        return;
                    }
                }
            }

            event.preventDefault();
            const now = performance.now();
            const cooldown = activeSlide === 1 && window.innerWidth >= 768 ? 480 : 850;
            if (now - wheelLockRef.current < cooldown) return;

            const dominantDelta =
                Math.abs(event.deltaY) >= Math.abs(event.deltaX)
                    ? event.deltaY
                    : event.deltaX;
            if (Math.abs(dominantDelta) < 10) return;

            wheelLockRef.current = now;
            stepSlide(dominantDelta > 0 ? 1 : -1);
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (navLinks[activeSlide].id === 'classes' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            if (mobileOpen || event.metaKey || event.ctrlKey || event.altKey) return;
            const tag = (event.target as HTMLElement | null)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (
                event.key === 'ArrowRight' ||
                event.key === 'ArrowDown' ||
                event.key === 'PageDown'
            ) {
                event.preventDefault();
                stepSlide(1);
            } else if (
                event.key === 'ArrowLeft' ||
                event.key === 'ArrowUp' ||
                event.key === 'PageUp'
            ) {
                event.preventDefault();
                stepSlide(-1);
            }
        };

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [stepSlide, mobileOpen, activeSlide, navLinks]);

    const hasBootedRef = useRef(false);
    const [digitValue, setDigitValue] = useState(0);
    const heroSolidPathRef = useRef<SVGPathElement>(null);
    const heroSolidLenRef = useRef(0);

    useEffect(() => {
        const target = activeSlide + 1;
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            hasBootedRef.current = true;
            setDigitValue(target);
            return;
        }

        if (hasBootedRef.current) {
            setDigitValue(target);
            return;
        }

        let timer: number | null = null;
        let safetyTimer: number | null = null;

        const scheduleRoll = (delayMs: number) => {
            if (timer !== null) window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                hasBootedRef.current = true;
                setDigitValue(target);
            }, delayMs);
        };

        const loaderVisible = (
            window as Window & { __tavernLoaderVisible?: boolean }
        ).__tavernLoaderVisible;

        const onLoaderState = (event: Event) => {
            const detail = (event as CustomEvent<{ visible?: boolean }>).detail;
            if (detail && !detail.visible) {
                window.removeEventListener('tavern:loader-state', onLoaderState);
                if (safetyTimer !== null) window.clearTimeout(safetyTimer);
                scheduleRoll(220);
            }
        };

        if (loaderVisible) {
            window.addEventListener('tavern:loader-state', onLoaderState);
            safetyTimer = window.setTimeout(() => {
                window.removeEventListener('tavern:loader-state', onLoaderState);
                scheduleRoll(0);
            }, 1800);
        } else {
            scheduleRoll(240);
        }

        return () => {
            window.removeEventListener('tavern:loader-state', onLoaderState);
            if (timer !== null) window.clearTimeout(timer);
            if (safetyTimer !== null) window.clearTimeout(safetyTimer);
        };
    }, [activeSlide]);

    // Animate solid blue journey line sweeping across Slide 01 right after loader opens
    useEffect(() => {
        const path = heroSolidPathRef.current;
        if (!path) return;
        const len = heroSolidLenRef.current || path.getTotalLength();
        heroSolidLenRef.current = len;
        if (!path.style.strokeDasharray) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${len}`;
        }

        if (digitValue === 0) return;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        gsap.killTweensOf(path);
        if (prefersReduced) {
            path.style.strokeDashoffset = '0';
            return;
        }

        const tween = gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.15,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });

        return () => {
            tween.kill();
        };
    }, [digitValue > 0]);

    const reelShiftPct = (digitValue * 100) / (totalSlides + 1);

    const copy = (value: DualText) => pickText(value, mode, lang);
    const { hero, nav } = landingContent;
    const themeLabel = dark
        ? (isEn ? 'Light mode' : 'Mode terang')
        : (isEn ? 'Dark mode' : 'Mode gelap');
    const switchModeButton = (
        <button type="button" className="folio-icon folio-mode-btn" onClick={onRequestModeSwitch}
            title={copy(nav.modeToggle)} aria-label={copy(nav.modeToggle)}>
            <Swords size={19} />
        </button>
    );
    const destination = auth?.user ? '/dashboard' : '/login';
    const slideProps = (index: number) => ({
        id: navLinks[index].id,
        'data-slide-scroll': 'true',
        'data-position': index < activeSlide ? 'before' : index > activeSlide ? 'after' : 'current',
        'aria-label': copy(navLinks[index].label),
        inert: activeSlide !== index,
    });

    return (
        <div ref={parallaxRef} className="folio" data-theme={dark ? 'dark' : 'light'} onKeyDown={(event) => {
            if (event.key === 'Escape') setMobileOpen(false);
        }}>
            <header>
                <button
                    className={`folio-brand ${activeSlide === 0 ? 'is-hidden-on-hero' : ''}`}
                    aria-hidden={activeSlide === 0}
                    tabIndex={activeSlide === 0 ? -1 : 0}
                    onClick={() => goToSlide(0)}
                    aria-label={hero.title}
                >
                    <BrandLogo
                        variant="normal"
                        theme={dark ? 'dark' : 'light'}
                    />
                </button>
                <div className="folio-menu" data-open={mobileOpen}>
                    <nav aria-label={copy(nav.ariaLabel)}>
                        {navLinks.map((item, index) => (
                            <button key={item.id} aria-current={activeSlide === index ? 'page' : undefined}
                                onClick={() => goToSlide(index)}>{copy(item.label)}</button>
                        ))}
                    </nav>
                    <div className="folio-language" role="group" aria-label={copy(nav.langGroupLabel)}>
                        {(['id', 'en'] as const).map(code => (
                            <button key={code} aria-pressed={lang === code} onClick={() => onChangeLang(code)}>{code}</button>
                        ))}
                    </div>
                    <button className="folio-icon folio-theme" type="button" title={themeLabel} aria-label={themeLabel}
                        onClick={onToggleTheme}>
                        {dark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>
                    {switchModeButton}
                    <Link
                        className="folio-icon folio-login"
                        href={destination}
                        title={auth?.user ? 'Dashboard' : copy(nav.login)}
                        aria-label={auth?.user ? 'Dashboard' : copy(nav.login)}
                    >
                        <LogIn size={19} />
                    </Link>
                    {auth?.user && (
                        <button onClick={() => router.post('/logout')} aria-label={isEn ? 'Logout' : 'Keluar'}>
                            <LogOut size={16} />
                        </button>
                    )}
                    <button className="folio-toggle" aria-expanded={mobileOpen}
                        aria-label={mobileOpen ? (isEn ? 'Close menu' : 'Tutup menu') : (isEn ? 'Open menu' : 'Buka menu')}
                        onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </header>
            <main
                onTouchStart={event => {
                    const { clientX, clientY } = event.touches[0];
                    touchStart.current = { x: clientX, y: clientY };
                }}
                onTouchEnd={event => {
                    const start = touchStart.current;
                    touchStart.current = null;
                    if (!start || mobileOpen) return;
                    const { clientX, clientY } = event.changedTouches[0];
                    const dx = start.x - clientX;
                    if (Math.abs(dx) > Math.max(48, Math.abs(start.y - clientY))) stepSlide(dx > 0 ? 1 : -1);
                }}
                onClick={() => setMobileOpen(false)}
            >
                <div className="folio-track" style={{ transform: `translate3d(${-100 * activeSlide}%,0,0)` }}>
                    <section
                        {...slideProps(0)}
                        className="folio-cover"
                    >
                        <button type="button" className="folio-seal" onClick={onToggleTheme}
                            aria-label={themeLabel} title={themeLabel}>
                            <span className="folio-seal-core" aria-hidden="true">
                                {dark ? <Moon size={36} strokeWidth={1.75} fill="currentColor" />
                                    : <Sun size={36} strokeWidth={1.75} />}
                            </span>
                            <span className="sr-only">{themeLabel}</span>
                        </button>
                        <div className="folio-details" aria-hidden="true">
                            <svg className="folio-signals" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
                                <path
                                    className="folio-signal-path"
                                    d="M -20 198 Q 45 178, 110 160 Q 340 98, 560 170 T 1060 155 T 1460 250"
                                    stroke="currentColor"
                                    strokeWidth="1"
                                />
                                <path
                                    ref={heroSolidPathRef}
                                    d="M -20 198 Q 45 178, 110 160 Q 340 98, 560 170 T 1060 155 T 1460 250"
                                    stroke="currentColor"
                                    strokeWidth="2.1"
                                    strokeLinecap="round"
                                />
                                <path
                                    className="folio-signal-path folio-signal-path--slow"
                                    d="M -20 740 Q 65 752, 150 762 Q 430 812, 720 715 T 1460 768"
                                    stroke="currentColor"
                                    strokeWidth="1"
                                />
                                <circle cx="340" cy="134" r="3" fill="currentColor" className="folio-signal-dot" />
                                <circle cx="1060" cy="155" r="3" fill="currentColor" className="folio-signal-dot folio-signal-dot--2" />
                                <circle cx="720" cy="715" r="3" fill="currentColor" className="folio-signal-dot folio-signal-dot--3" />
                            </svg>
                            <div className="folio-reticle folio-reticle--tl" />
                            <div className="folio-code-chip">
                                <span className="folio-pulse-dot" />
                                <span>&lt;/&gt;</span>
                                <i />
                            </div>
                            <svg className="folio-radar" viewBox="0 0 72 72" fill="none">
                                <circle cx="36" cy="36" r="28" stroke="currentColor" strokeDasharray="3 6" />
                                <circle cx="36" cy="36" r="16" stroke="currentColor" strokeOpacity="0.45" />
                                <path d="M36 4v8M36 60v8M4 36h8M60 36h8" stroke="currentColor" />
                            </svg>
                            <div className="folio-node folio-node--1"><CodeSquareLinear size={18} /></div>
                            <div className="folio-node folio-node--2"><CpuBoltLinear size={18} /></div>
                            <div className="folio-node folio-node--3"><LayersMinimalisticLinear size={18} /></div>
                            <div className="folio-node folio-node--4"><MedalRibbonStarLinear size={18} /></div>
                            <div className="folio-dotfield" />
                            <svg className="folio-satellite" viewBox="0 0 140 140" fill="none">
                                <circle cx="70" cy="70" r="31" stroke="currentColor" />
                                <ellipse cx="70" cy="70" rx="61" ry="22" stroke="currentColor" transform="rotate(-35 70 70)" />
                                <circle cx="117" cy="41" r="6" fill="currentColor" />
                                <path d="M70 59v22M59 70h22" stroke="currentColor" />
                            </svg>
                            <div className="folio-cross">+</div>
                            <div className="folio-ruler">{Array.from({ length: 17 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.14}s` }} />)}</div>
                        </div>
                        <div className="folio-title">
                            <div className="folio-wordmark-stage">
                                <div className="folio-art" aria-hidden="true">
                                    <svg viewBox="0 0 640 640" fill="none">
                                        <circle
                                            className="folio-orbit-ring"
                                            cx="320"
                                            cy="320"
                                            r="242"
                                            stroke="currentColor"
                                            strokeWidth="1.25"
                                        />
                                        <g className="folio-orbits" stroke="currentColor" strokeWidth="1.05">
                                            {Array.from({ length: 14 }, (_, i) => (
                                                <ellipse
                                                    key={i}
                                                    cx="320"
                                                    cy="320"
                                                    rx="295"
                                                    ry="114"
                                                    transform={`rotate(${-45 + i * 2.1} 320 320)`}
                                                />
                                            ))}
                                        </g>
                                        <path
                                            className="folio-spark folio-spark--top"
                                            fill="currentColor"
                                            d="M452 46Q456 118 520 121Q456 125 452 197Q448 125 384 121Q448 118 452 46"
                                        />
                                        <path
                                            className="folio-spark folio-spark--bottom"
                                            fill="currentColor"
                                            d="M174 446Q177 492 216 495Q177 498 174 544Q171 498 132 495Q171 492 174 446"
                                        />
                                    </svg>
                                </div>
                                <div className="folio-hero-brand">
                                    <BrandLogo
                                        variant="normal"
                                        theme={dark ? 'dark' : 'light'}
                                        className="folio-hero-emblem"
                                    />
                                    <h1>{hero.title}</h1>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section {...slideProps(1)} className="folio-journey-slide">
                        <NormalProgressJourney
                            lang={lang}
                            activeStage={journeyStage}
                            onSelectStage={setJourneyStage}
                            completed={activeSlide > 1}
                        />
                    </section>
                    <section {...slideProps(2)} className="folio-classes landing-theme">
                        {carousel}
                    </section>
                    <section {...slideProps(3)} className="folio-bento-slide">
                        <NormalBentoCta
                            lang={lang}
                            isAuthenticated={Boolean(auth?.user)}
                            isActiveSlide={activeSlide === 3}
                        />
                    </section>
                </div>
            </main>
            <div className="folio-bottom-bar" role="navigation" aria-label={copy(nav.ariaLabel)}>
                {navLinks.map((item, index) => {
                    const Icon = [Compass, GitBranch, LayoutGrid, Rocket][index] ?? Compass;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={activeSlide === index ? 'page' : undefined}
                            onClick={() => goToSlide(index)}
                        >
                            <Icon size={16} strokeWidth={2} aria-hidden="true" />
                            <span>{copy(item.label)}</span>
                        </button>
                    );
                })}
            </div>
            <div className="folio-controls" aria-live="polite">
                <span className="sr-only">
                    {String(activeSlide + 1).padStart(2, '0')}
                </span>
                <span className="folio-odometer" aria-hidden="true">
                    <span className="folio-odometer-tens">0</span>
                    <span className="folio-odometer-ones">
                        <span
                            className="folio-odometer-reel"
                            style={{ transform: `translate3d(0, -${reelShiftPct}%, 0)` }}
                        >
                            {Array.from({ length: totalSlides + 1 }, (_, i) => (
                                <b key={i}>{i}</b>
                            ))}
                        </span>
                    </span>
                </span>
            </div>
            <div className="folio-progress" style={{ transform: `scaleX(${(activeSlide + 1) / totalSlides})` }} />
        </div>
    );
}
