import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useActiveSection } from '@/hooks/useActiveSection';
import { useLandingParallax } from '@/hooks/useLandingParallax';
import type { SharedPageProps } from '@/types/auth';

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
    const [isScrolled, setIsScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [journeyInView, setJourneyInView] = useState(false);
    const [bentoInView, setBentoInView] = useState(false);
    const [journeyStage, setJourneyStage] = useState(0);
    const hasAutoScrolledRef = useRef(false);

    const heroSolidPathRef = useRef<SVGPathElement>(null);
    const heroSolidLenRef = useRef(0);
    const journeySectionRef = useRef<HTMLElement>(null);
    const bentoSectionRef = useRef<HTMLElement>(null);

    const isEn = lang === 'en';
    const mode = 'normal' as const;
    const navLinks = landingContent.nav.links;
    const sectionIds = useMemo<string[]>(() => navLinks.map((item) => item.id), [navLinks]);
    const activeSectionId = useActiveSection(sectionIds, true);
    const activeIndex = Math.max(0, sectionIds.indexOf(activeSectionId));

    // Sync activeSlide state for parent (Landing.tsx) when switching RPG <-> Normal
    useEffect(() => {
        setActiveSlide(activeIndex);
    }, [activeIndex, setActiveSlide]);

    // When entering Normal mode from a specific RPG section, jump to that section once
    useEffect(() => {
        if (hasAutoScrolledRef.current) return;
        hasAutoScrolledRef.current = true;
        if (activeSlide > 0 && sectionIds[activeSlide]) {
            const target = document.getElementById(sectionIds[activeSlide]);
            target?.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Track window vertical scroll progress & sticky header surface
    useEffect(() => {
        const update = () => {
            const scrollY = window.scrollY;
            setIsScrolled(scrollY > 40);
            const maxScroll = Math.max(
                1,
                document.documentElement.scrollHeight - window.innerHeight,
            );
            setScrollProgress(Math.max(0, Math.min(1, scrollY / maxScroll)));
        };

        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update, { passive: true });
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, []);

    // Observe Journey & Bento sections for scroll-triggered entrances
    useEffect(() => {
        const journeyEl = journeySectionRef.current;
        const bentoEl = bentoSectionRef.current;
        if (!journeyEl && !bentoEl) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.target === journeyEl && entry.isIntersecting) {
                        setJourneyInView(true);
                    }
                    if (entry.target === bentoEl && entry.isIntersecting) {
                        setBentoInView(true);
                    }
                });
            },
            { threshold: 0.18 },
        );

        if (journeyEl) observer.observe(journeyEl);
        if (bentoEl) observer.observe(bentoEl);

        return () => observer.disconnect();
    }, []);

    // Animate solid blue journey line sweeping across Hero right after load
    useEffect(() => {
        const path = heroSolidPathRef.current;
        if (!path) return;
        const len = heroSolidLenRef.current || path.getTotalLength();
        heroSolidLenRef.current = len;
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;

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
            delay: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });

        return () => {
            tween.kill();
        };
    }, []);

    const scrollToSection = useCallback(
        (sectionId: string) => {
            const target = document.getElementById(sectionId);
            setMobileOpen(false);
            if (!target) return;
            const prefersReduced =
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({
                behavior: prefersReduced ? 'auto' : 'smooth',
                block: 'start',
            });
        },
        [],
    );

    const copy = (value: DualText) => pickText(value, mode, lang);
    const { hero, nav } = landingContent;
    const themeLabel = dark
        ? isEn
            ? 'Light mode'
            : 'Mode terang'
        : isEn
          ? 'Dark mode'
          : 'Mode gelap';
    const switchModeButton = (
        <button
            type="button"
            className="folio-icon folio-mode-btn"
            onClick={onRequestModeSwitch}
            title={copy(nav.modeToggle)}
            aria-label={copy(nav.modeToggle)}
        >
            <Swords size={19} />
        </button>
    );
    const destination = auth?.user ? '/dashboard' : '/login';
    const hideBrandOnHero = !isScrolled && activeIndex === 0;

    return (
        <div
            ref={parallaxRef}
            className="folio folio--scroll"
            data-theme={dark ? 'dark' : 'light'}
            onKeyDown={(event) => {
                if (event.key === 'Escape') setMobileOpen(false);
            }}
        >
            <div
                className="folio-progress"
                aria-hidden="true"
                style={{ transform: `scaleX(${scrollProgress})` }}
            />

            <header className={isScrolled ? 'is-scrolled' : ''}>
                <button
                    className={`folio-brand ${hideBrandOnHero ? 'is-hidden-on-hero' : ''}`}
                    aria-hidden={hideBrandOnHero}
                    tabIndex={hideBrandOnHero ? -1 : 0}
                    onClick={() => scrollToSection(sectionIds[0])}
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
                            <button
                                key={item.id}
                                type="button"
                                aria-current={activeIndex === index ? 'page' : undefined}
                                onClick={() => scrollToSection(item.id)}
                            >
                                {copy(item.label)}
                            </button>
                        ))}
                    </nav>
                    <div
                        className="folio-language"
                        role="group"
                        aria-label={copy(nav.langGroupLabel)}
                    >
                        {(['id', 'en'] as const).map((code) => (
                            <button
                                key={code}
                                type="button"
                                aria-pressed={lang === code}
                                onClick={() => onChangeLang(code)}
                            >
                                {code}
                            </button>
                        ))}
                    </div>
                    <button
                        className="folio-icon folio-theme"
                        type="button"
                        title={themeLabel}
                        aria-label={themeLabel}
                        onClick={onToggleTheme}
                    >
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
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            aria-label={isEn ? 'Logout' : 'Keluar'}
                        >
                            <LogOut size={16} />
                        </button>
                    )}
                    <button
                        type="button"
                        className="folio-toggle"
                        aria-expanded={mobileOpen}
                        aria-label={
                            mobileOpen
                                ? isEn
                                    ? 'Close menu'
                                    : 'Tutup menu'
                                : isEn
                                  ? 'Open menu'
                                  : 'Buka menu'
                        }
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </header>

            <main onClick={() => setMobileOpen(false)}>
                <div className="folio-track">
                    {/* Section 1: Hero */}
                    <section
                        id={navLinks[0].id}
                        aria-label={copy(navLinks[0].label)}
                        className="folio-cover"
                        data-in-view="true"
                    >
                        <button
                            type="button"
                            className="folio-seal"
                            onClick={onToggleTheme}
                            aria-label={themeLabel}
                            title={themeLabel}
                        >
                            <span className="folio-seal-core" aria-hidden="true">
                                {dark ? (
                                    <Moon size={36} strokeWidth={1.75} fill="currentColor" />
                                ) : (
                                    <Sun size={36} strokeWidth={1.75} />
                                )}
                            </span>
                            <span className="sr-only">{themeLabel}</span>
                        </button>
                        <div className="folio-details" aria-hidden="true">
                            <svg
                                className="folio-signals"
                                viewBox="0 0 1440 900"
                                preserveAspectRatio="none"
                                fill="none"
                            >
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
                                <circle
                                    cx="340"
                                    cy="134"
                                    r="3"
                                    fill="currentColor"
                                    className="folio-signal-dot"
                                />
                                <circle
                                    cx="1060"
                                    cy="155"
                                    r="3"
                                    fill="currentColor"
                                    className="folio-signal-dot folio-signal-dot--2"
                                />
                                <circle
                                    cx="720"
                                    cy="715"
                                    r="3"
                                    fill="currentColor"
                                    className="folio-signal-dot folio-signal-dot--3"
                                />
                            </svg>
                            <div className="folio-reticle folio-reticle--tl" />
                            <div className="folio-code-chip">
                                <span className="folio-pulse-dot" />
                                <span>&lt;/&gt;</span>
                                <i />
                            </div>
                            <svg className="folio-radar" viewBox="0 0 72 72" fill="none">
                                <circle
                                    cx="36"
                                    cy="36"
                                    r="28"
                                    stroke="currentColor"
                                    strokeDasharray="3 6"
                                />
                                <circle
                                    cx="36"
                                    cy="36"
                                    r="16"
                                    stroke="currentColor"
                                    strokeOpacity="0.45"
                                />
                                <path
                                    d="M36 4v8M36 60v8M4 36h8M60 36h8"
                                    stroke="currentColor"
                                />
                            </svg>
                            <div className="folio-node folio-node--1">
                                <CodeSquareLinear size={18} />
                            </div>
                            <div className="folio-node folio-node--2">
                                <CpuBoltLinear size={18} />
                            </div>
                            <div className="folio-node folio-node--3">
                                <LayersMinimalisticLinear size={18} />
                            </div>
                            <div className="folio-node folio-node--4">
                                <MedalRibbonStarLinear size={18} />
                            </div>
                            <div className="folio-dotfield" />
                            <svg className="folio-satellite" viewBox="0 0 140 140" fill="none">
                                <circle cx="70" cy="70" r="31" stroke="currentColor" />
                                <ellipse
                                    cx="70"
                                    cy="70"
                                    rx="61"
                                    ry="22"
                                    stroke="currentColor"
                                    transform="rotate(-35 70 70)"
                                />
                                <circle cx="117" cy="41" r="6" fill="currentColor" />
                                <path d="M70 59v22M59 70h22" stroke="currentColor" />
                            </svg>
                            <div className="folio-cross">+</div>
                            <div className="folio-ruler">
                                {Array.from({ length: 17 }, (_, i) => (
                                    <i key={i} style={{ animationDelay: `${i * 0.14}s` }} />
                                ))}
                            </div>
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
                                        <g
                                            className="folio-orbits"
                                            stroke="currentColor"
                                            strokeWidth="1.05"
                                        >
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
                        <button
                            type="button"
                            className="folio-scroll-cue"
                            onClick={() => scrollToSection(navLinks[1].id)}
                            aria-label={isEn ? 'Scroll down' : 'Gulir ke bawah'}
                        >
                            <span>{isEn ? 'Scroll' : 'Gulir'}</span>
                            <i aria-hidden="true" />
                        </button>
                    </section>

                    {/* Section 2: Progress Journey */}
                    <section
                        ref={journeySectionRef}
                        id={navLinks[1].id}
                        aria-label={copy(navLinks[1].label)}
                        className="folio-journey-slide"
                    >
                        <NormalProgressJourney
                            lang={lang}
                            activeStage={journeyStage}
                            onSelectStage={setJourneyStage}
                            completed={journeyInView && activeIndex > 1}
                        />
                    </section>

                    {/* Section 3: Class Cards Carousel */}
                    <section
                        id={navLinks[2].id}
                        aria-label={copy(navLinks[2].label)}
                        className="folio-classes landing-theme"
                    >
                        {carousel}
                    </section>

                    {/* Section 4: Bento CTA + Footer */}
                    <section
                        ref={bentoSectionRef}
                        id={navLinks[3].id}
                        aria-label={copy(navLinks[3].label)}
                        className="folio-bento-slide"
                    >
                        <NormalBentoCta
                            lang={lang}
                            isAuthenticated={Boolean(auth?.user)}
                            isActiveSlide={bentoInView}
                        />
                    </section>
                </div>
            </main>

            <footer className="folio-footer">
                <div className="folio-footer-inner">
                    <div className="folio-footer-brand">
                        <BrandLogo
                            variant="normal"
                            theme={dark ? 'dark' : 'light'}
                            className="folio-footer-logo"
                        />
                        <p>{landingContent.footer.copyright}</p>
                    </div>
                    <nav aria-label={copy(landingContent.footer.navLabel)}>
                        {navLinks.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => scrollToSection(item.id)}
                            >
                                {copy(item.label)}
                            </button>
                        ))}
                    </nav>
                </div>
            </footer>

            <div
                className="folio-bottom-bar"
                role="navigation"
                aria-label={copy(nav.ariaLabel)}
            >
                {navLinks.map((item, index) => {
                    const Icon = [Compass, GitBranch, LayoutGrid, Rocket][index] ?? Compass;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={activeIndex === index ? 'page' : undefined}
                            onClick={() => scrollToSection(item.id)}
                        >
                            <Icon size={16} strokeWidth={2} aria-hidden="true" />
                            <span>{copy(item.label)}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
