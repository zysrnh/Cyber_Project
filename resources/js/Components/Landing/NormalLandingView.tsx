import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Asterisk,
    ChevronLeft,
    ChevronRight,
    LogIn,
    LogOut,
    Menu,
    Moon,
    RotateCcw,
    Sun,
    Swords,
    X,
} from 'lucide-react';
import {
    landingContent,
    pickText,
    type LandingLang,
    type DualText,
} from '@/Pages/Landing/landingContent';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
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
    const { auth } = usePage<SharedPageProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const wheelLockRef = useRef(-Infinity);
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    const isEn = lang === 'en';
    const mode = 'normal' as const;
    const totalSlides = landingContent.nav.links.length;

    const navLinks = landingContent.nav.links;
    const featureItems = landingContent.features.questBoard.items;

    const goToSlide = useCallback(
        (index: number) => {
            setActiveSlide(Math.max(0, Math.min(totalSlides - 1, index)));
            setMobileOpen(false);
        },
        [totalSlides, setActiveSlide],
    );

    const stepSlide = useCallback(
        (delta: number) => {
            setActiveSlide((prev) =>
                Math.max(0, Math.min(totalSlides - 1, prev + delta)),
            );
        },
        [totalSlides, setActiveSlide],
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
            if (now - wheelLockRef.current < 850) return;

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

    const copy = (value: DualText) => pickText(value, mode, lang);
    const { hero, features, cta, footer, nav } = landingContent;
    const themeLabel = dark
        ? (isEn ? 'Light mode' : 'Mode terang')
        : (isEn ? 'Dark mode' : 'Mode gelap');
    const switchModeButton = (
        <button type="button" className="folio-icon" onClick={onRequestModeSwitch}
            title={copy(nav.modeToggle)} aria-label={copy(nav.modeToggle)}>
            <Swords size={19} />
        </button>
    );
    const modeLabel = isEn ? 'Normal Mode' : 'Mode Normal';
    const destination = auth?.user ? '/dashboard' : '/login';
    const slideProps = (index: number) => ({
        id: navLinks[index].id,
        'data-slide-scroll': 'true',
        'data-position': index < activeSlide ? 'before' : index > activeSlide ? 'after' : 'current',
        'aria-label': copy(navLinks[index].label),
        inert: activeSlide !== index,
    });

    return (
        <div className="folio" data-theme={dark ? 'dark' : 'light'} onKeyDown={(event) => {
            if (event.key === 'Escape') setMobileOpen(false);
        }}>
            <header>
                <button className="folio-brand" onClick={() => goToSlide(0)} aria-label={hero.title}>
                    <BrandLogo
                        variant="normal"
                        theme={dark ? 'dark' : 'light'}
                        className="h-7 sm:h-9 w-auto"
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
                        onMouseMove={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
                            const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
                            event.currentTarget.style.setProperty('--nx', nx.toFixed(3));
                            event.currentTarget.style.setProperty('--ny', ny.toFixed(3));
                        }}
                        onMouseLeave={(event) => {
                            event.currentTarget.style.setProperty('--nx', '0');
                            event.currentTarget.style.setProperty('--ny', '0');
                        }}
                    >
                        <button type="button" className="folio-seal" onClick={onToggleTheme}
                            aria-label={themeLabel} title={themeLabel}>
                            <svg viewBox="0 0 120 120" aria-hidden="true">
                                <defs><path id="folio-ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0"/></defs>
                                <text><textPath href="#folio-ring" textLength="286">{hero.title} • {modeLabel} • </textPath></text>
                            </svg>
                            <span className="folio-seal-core" aria-hidden="true">
                                {dark ? <Moon size={40} strokeWidth={1.7} fill="currentColor" />
                                    : <Sun size={40} strokeWidth={1.7} />}
                            </span>
                            <span className="sr-only">{modeLabel}</span>
                        </button>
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
                                <h1>{hero.title}</h1>
                            </div>
                            <Link className="folio-action" href={destination}>
                                {auth?.user ? 'Dashboard' : copy(hero.cta)}<ArrowRight />
                            </Link>
                        </div>
                        <p className="folio-caption">{copy(hero.caption)}</p>
                    </section>
                    <section {...slideProps(1)}>
                        <div className="folio-page folio-features">
                            <div className="folio-intro">
                                <p className="folio-kicker">{copy(features.eyebrow)}</p>
                                <h2>{copy(features.heading)}</h2>
                                <p>{copy(features.body)}</p>
                            </div>
                            <div className="folio-list">
                                {featureItems.map((item, index) => (
                                    <article key={item.id}>
                                        <small>0{index + 1} / {copy(item.tag)} · {copy(item.stamp)}</small>
                                        <h3>{copy(item.title)}</h3>
                                        <p>{copy(item.summary)}</p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                    <section {...slideProps(2)} className="folio-classes landing-theme">
                        {carousel}
                    </section>
                    <section {...slideProps(3)}>
                        <div className="folio-page folio-end">
                            <div className="folio-intro">
                                <p className="folio-kicker">{copy(cta.eyebrow)}</p>
                                <h2>{copy(cta.heading)}</h2>
                                <p>{copy(cta.body)}</p>
                                <Link className="folio-action" href={destination}>
                                    {auth?.user ? 'Dashboard' : copy(cta.button)}<ArrowRight />
                                </Link>
                            </div>
                            <footer>
                                <button onClick={() => goToSlide(0)}><RotateCcw size={15} /> REWIND</button>
                                <strong>{hero.title}</strong>
                                <p>{copy(hero.subtitle)} — {copy(hero.caption)}</p>
                                <span>{footer.copyright}</span>
                                {switchModeButton}
                            </footer>
                        </div>
                    </section>
                </div>
            </main>
            <div className="folio-controls">
                <button disabled={!activeSlide} onClick={() => stepSlide(-1)} aria-label={isEn ? 'Previous slide' : 'Slide sebelumnya'}><ChevronLeft /></button>
                <button disabled={activeSlide === totalSlides - 1} onClick={() => stepSlide(1)} aria-label={isEn ? 'Next slide' : 'Slide berikutnya'}><ChevronRight /></button>
                <Asterisk strokeWidth={3.4} />
                <span aria-live="polite"><b key={activeSlide}>0{activeSlide + 1}</b><small>/ 0{totalSlides}</small></span>
            </div>
            <div className="folio-progress" style={{ transform: `scaleX(${(activeSlide + 1) / totalSlides})` }} />
        </div>
    );
}
