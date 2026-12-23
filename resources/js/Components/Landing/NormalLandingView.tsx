import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Menu,
    RotateCcw,
    Sparkles,
    X,
} from 'lucide-react';
import {
    landingContent,
    pickText,
    type LandingLang,
} from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';

export interface NormalLandingViewProps {
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onRequestModeSwitch: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onNavigate?: (sectionId: string) => void;
}

const SLIDE_IDS = ['hero', 'features', 'classes', 'cta'] as const;
const CARDS_PER_PAGE = 3;

export function NormalLandingView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
}: NormalLandingViewProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [activeSlide, setActiveSlide] = useState(0);
    const [classPage, setClassPage] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);
    const wheelLockRef = useRef<number>(0);
    const touchStartXRef = useRef<number | null>(null);

    const isEn = lang === 'en';
    const mode = 'normal' as const;
    const totalSlides = SLIDE_IDS.length;

    const navLinks = landingContent.nav.links;
    const featureItems = landingContent.features.questBoard.items;
    const classItems = landingContent.classes.items;
    const totalClassPages = Math.max(1, Math.ceil(classItems.length / CARDS_PER_PAGE));
    const safeClassPage = Math.min(classPage, totalClassPages - 1);
    const visibleClassItems = classItems.slice(
        safeClassPage * CARDS_PER_PAGE,
        safeClassPage * CARDS_PER_PAGE + CARDS_PER_PAGE,
    );

    const goToSlide = useCallback(
        (index: number) => {
            setActiveSlide(Math.max(0, Math.min(totalSlides - 1, index)));
            setMobileOpen(false);
        },
        [totalSlides],
    );

    const stepSlide = useCallback(
        (delta: number) => {
            setActiveSlide((prev) =>
                Math.max(0, Math.min(totalSlides - 1, prev + delta)),
            );
        },
        [totalSlides],
    );

    // Wheel & keyboard navigation across slides (no vertical page scroll)
    useEffect(() => {
        const onWheel = (event: WheelEvent) => {
            if (event.ctrlKey || event.metaKey) return;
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
            if (now - wheelLockRef.current < 560) return;

            const dominantDelta =
                Math.abs(event.deltaY) >= Math.abs(event.deltaX)
                    ? event.deltaY
                    : event.deltaX;
            if (Math.abs(dominantDelta) < 10) return;

            wheelLockRef.current = now;
            stepSlide(dominantDelta > 0 ? 1 : -1);
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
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
    }, [stepSlide]);

    const formattedSlideNum = `*0${activeSlide + 1}`;
    const progressPercent = ((activeSlide + 1) / totalSlides) * 100;

    return (
        <div
            className="relative h-dvh w-full overflow-hidden bg-[#F6F4EF] text-[#1C1917] font-sans antialiased flex flex-col select-none"
            onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
                if (touchStartXRef.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                const diff = touchStartXRef.current - endX;
                touchStartXRef.current = null;
                if (Math.abs(diff) > 48) {
                    stepSlide(diff > 0 ? 1 : -1);
                }
            }}
        >
            {/* Minimal Editorial Top Navbar mirroring landingContent.nav */}
            <header className="relative z-30 shrink-0 border-b border-[#DED8CC] bg-[#FFFFFF]">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
                    <button
                        type="button"
                        onClick={() => goToSlide(0)}
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#1C1917] text-[11px] font-bold tracking-wider text-white">
                            CT
                        </span>
                        <span className="font-cinzel text-base font-bold tracking-[0.08em] text-[#1C1917]">
                            {landingContent.hero.title}
                        </span>
                        <span className="hidden sm:inline-block rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#57534E]">
                            {isEn ? 'Normal Mode' : 'Mode Normal'}
                        </span>
                    </button>

                    <nav
                        aria-label={pickText(landingContent.nav.ariaLabel, mode, lang)}
                        className="hidden md:flex items-center gap-6"
                    >
                        {navLinks.map((item, idx) => {
                            const isActive = activeSlide === idx;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => goToSlide(idx)}
                                    className={`relative py-1 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                                        isActive
                                            ? 'text-[#1C1917]'
                                            : 'text-[#78716C] hover:text-[#1C1917]'
                                    }`}
                                >
                                    <span>{pickText(item.label, mode, lang)}</span>
                                    {isActive && (
                                        <span className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-[#7A351E]" />
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="hidden md:flex items-center gap-2.5">
                        <div
                            role="group"
                            aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                            className="inline-flex rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-0.5"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`px-2.5 py-1 text-[11px] font-bold uppercase rounded-[2px] cursor-pointer transition-colors ${
                                        lang === code
                                            ? 'bg-[#1C1917] text-white'
                                            : 'text-[#57534E] hover:text-[#1C1917]'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={onRequestModeSwitch}
                            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#7A351E] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#7A351E] hover:bg-[#7A351E] hover:text-white cursor-pointer transition-colors"
                        >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                        </button>

                        {auth?.user ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1C1917] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3A3430] transition-colors"
                                >
                                    <span>Dashboard</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    aria-label={isEn ? 'Logout' : 'Keluar'}
                                    className="inline-flex items-center justify-center rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] p-1.5 text-[#57534E] hover:text-[#9E1B1B] cursor-pointer transition-colors"
                                >
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#7A351E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#5E2715] transition-colors"
                            >
                                <span>{pickText(landingContent.nav.login, mode, lang)}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        className="md:hidden inline-flex items-center justify-center rounded-[2px] border border-[#DED8CC] p-2 text-[#1C1917]"
                    >
                        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-[#DED8CC] bg-[#FFFFFF] px-4 py-3 space-y-3">
                        <div className="flex flex-wrap gap-2">
                            {navLinks.map((item, idx) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => goToSlide(idx)}
                                    className={`px-3 py-1.5 text-xs font-semibold uppercase rounded-[2px] border ${
                                        activeSlide === idx
                                            ? 'border-[#1C1917] bg-[#1C1917] text-white'
                                            : 'border-[#DED8CC] bg-[#F6F4EF] text-[#1C1917]'
                                    }`}
                                >
                                    {pickText(item.label, mode, lang)}
                                </button>
                            ))}
                        </div>
                        <div className="pt-2 border-t border-[#EAE5DA] flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-0.5">
                                {(['id', 'en'] as const).map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => onChangeLang(code)}
                                        className={`px-2.5 py-1 text-xs font-bold uppercase rounded-[2px] ${
                                            lang === code
                                                ? 'bg-[#1C1917] text-white'
                                                : 'text-[#57534E]'
                                        }`}
                                    >
                                        {code}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={(e) => {
                                    setMobileOpen(false);
                                    onRequestModeSwitch(e);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#7A351E] px-3 py-1.5 text-xs font-semibold text-[#7A351E]"
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                            </button>
                            <Link
                                href={auth?.user ? '/dashboard' : '/login'}
                                className="ml-auto inline-flex items-center gap-1.5 rounded-[2px] bg-[#7A351E] px-3.5 py-1.5 text-xs font-semibold text-white"
                            >
                                <span>
                                    {auth?.user
                                        ? 'Dashboard'
                                        : pickText(landingContent.nav.login, mode, lang)}
                                </span>
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Horizontal Slide Deck Viewport (4 Slides mirroring RPG Landing sections) */}
            <main className="relative flex-1 min-h-0 overflow-hidden">
                <div
                    className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    style={{
                        width: `${totalSlides * 100}%`,
                        transform: `translate3d(-${(activeSlide * 100) / totalSlides}%, 0, 0)`,
                    }}
                >
                    {/* SLIDE 01: HERO (mirrors Hero.tsx) */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center justify-center"
                    >
                        <div className="mx-auto w-full max-w-3xl text-center space-y-4 pb-12 lg:pb-0">
                            <h1
                                className="font-cinzel font-bold uppercase text-[#1C1917] tracking-[0.08em] sm:tracking-[0.14em] leading-none"
                                style={{ fontSize: 'clamp(26px, 6.6vw, 84px)' }}
                            >
                                {landingContent.hero.title}
                            </h1>

                            <p className="font-sans text-sm sm:text-base font-medium uppercase tracking-[0.2em] text-[#7A351E]">
                                {pickText(landingContent.hero.subtitle, mode, lang)}
                            </p>

                            <div className="pt-3 flex flex-col items-center gap-2.5">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/login'}
                                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#5E2715] transition-colors"
                                >
                                    <span>
                                        {auth?.user
                                            ? 'Dashboard'
                                            : pickText(landingContent.hero.cta, mode, lang)}
                                    </span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <p className="text-xs text-[#78716C]">
                                    {pickText(landingContent.hero.caption, mode, lang)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 02: FEATURES (mirrors Features.tsx) */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center bg-[#FFFFFF]"
                    >
                        <div className="mx-auto w-full max-w-6xl space-y-6 pb-14 lg:pb-0">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                                <div className="lg:col-span-7 space-y-1.5">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        {pickText(landingContent.features.eyebrow, mode, lang)}
                                    </p>
                                    <h2 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-[0.04em] text-[#1C1917] leading-tight">
                                        {pickText(landingContent.features.heading, mode, lang)}
                                    </h2>
                                </div>
                                <p className="lg:col-span-5 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                    {pickText(landingContent.features.body, mode, lang)}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {featureItems.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-5 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                                                {pickText(item.tag, mode, lang)}
                                            </span>
                                            <span className="rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A351E]">
                                                {pickText(item.stamp, mode, lang)}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-[#1C1917]">
                                            {pickText(item.title, mode, lang)}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                            {pickText(item.summary, mode, lang)}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 03: CLASSES / TIERS (mirrors CardCarousel.tsx) */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center"
                    >
                        <div className="mx-auto w-full max-w-6xl space-y-6 pb-14 lg:pb-0">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                <div className="space-y-1.5">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        {pickText(landingContent.classes.eyebrow, mode, lang)}
                                    </p>
                                    <h2 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-[0.04em] text-[#1C1917]">
                                        {pickText(landingContent.classes.heading, mode, lang)}
                                    </h2>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={safeClassPage === 0}
                                        onClick={() => setClassPage((p) => Math.max(0, p - 1))}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1C1917] hover:border-[#7A351E] disabled:opacity-35 cursor-pointer transition-colors"
                                    >
                                        {pickText(landingContent.classes.prev, mode, lang)}
                                    </button>
                                    <span className="text-xs font-mono text-[#78716C] px-1">
                                        {safeClassPage + 1}/{totalClassPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={safeClassPage >= totalClassPages - 1}
                                        onClick={() =>
                                            setClassPage((p) =>
                                                Math.min(totalClassPages - 1, p + 1),
                                            )
                                        }
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1C1917] hover:border-[#7A351E] disabled:opacity-35 cursor-pointer transition-colors"
                                    >
                                        {pickText(landingContent.classes.next, mode, lang)}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {visibleClassItems.map((card) => (
                                    <article
                                        key={card.id}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="h-24 w-18 shrink-0 overflow-hidden rounded-[2px] border border-[#DED8CC] bg-[#1C1917]">
                                                <img
                                                    src={card.imageFront}
                                                    alt={pickText(card.name, mode, lang)}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="min-w-0 space-y-1">
                                                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7A351E]">
                                                    {pickText(card.tier, mode, lang)}
                                                </p>
                                                <h3 className="font-cinzel text-base font-bold text-[#1C1917] leading-snug">
                                                    {pickText(card.name, mode, lang)}
                                                </h3>
                                            </div>
                                        </div>
                                        <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                            {pickText(card.summary, mode, lang)}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 04: FINAL CTA + FOOTER (mirrors FinalCta.tsx & Footer.tsx) */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto grid grid-cols-1 lg:grid-cols-12"
                    >
                        <div className="lg:col-span-7 px-4 sm:px-8 lg:px-14 py-12 flex flex-col justify-center space-y-5 bg-[#FFFFFF]">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                {pickText(landingContent.cta.eyebrow, mode, lang)}
                            </p>
                            <h2 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-[0.04em] text-[#1C1917] leading-tight">
                                {pickText(landingContent.cta.heading, mode, lang)}
                            </h2>
                            <p className="max-w-xl text-sm sm:text-base text-[#57534E] leading-relaxed">
                                {pickText(landingContent.cta.body, mode, lang)}
                            </p>
                            <div className="pt-2 flex flex-wrap items-center gap-3">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/login'}
                                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#5E2715] transition-colors"
                                >
                                    <span>
                                        {auth?.user
                                            ? 'Dashboard'
                                            : pickText(landingContent.cta.button, mode, lang)}
                                    </span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-5 bg-[#EAE5DA] border-t lg:border-t-0 lg:border-l border-[#DED8CC] px-6 sm:px-10 py-12 pb-20 lg:pb-12 flex flex-col justify-between gap-8">
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => goToSlide(0)}
                                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#1C1917] hover:text-[#7A351E] cursor-pointer transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>REWIND</span>
                                    <RotateCcw className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <div className="space-y-3">
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                    {landingContent.hero.title}
                                </p>
                                <p className="text-sm text-[#44403C] leading-relaxed">
                                    {pickText(landingContent.hero.subtitle, mode, lang)} —{' '}
                                    {pickText(landingContent.hero.caption, mode, lang)}
                                </p>
                            </div>

                            <div className="border-t border-[#D2CBB9] pt-4 text-xs text-[#57534E] flex items-center justify-between gap-2">
                                <span>{landingContent.footer.copyright}</span>
                                <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            {/* Bottom-Right Editorial Slide Controls (< > *01) + Thin Progress Bar */}
            <div className="pointer-events-none fixed bottom-4 right-4 sm:bottom-6 sm:right-8 z-30 flex items-center gap-4">
                <div className="pointer-events-auto flex items-center gap-1 rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-1.5 py-1">
                    <button
                        type="button"
                        disabled={activeSlide === 0}
                        onClick={() => stepSlide(-1)}
                        aria-label={isEn ? 'Previous slide' : 'Slide sebelumnya'}
                        className="p-1.5 text-[#1C1917] hover:text-[#7A351E] disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        disabled={activeSlide === totalSlides - 1}
                        onClick={() => stepSlide(1)}
                        aria-label={isEn ? 'Next slide' : 'Slide berikutnya'}
                        className="p-1.5 text-[#1C1917] hover:text-[#7A351E] disabled:opacity-30 cursor-pointer disabled:cursor-default transition-colors"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex items-baseline gap-1.5 rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-3 py-1">
                    <span className="font-cinzel text-2xl sm:text-3xl font-bold leading-none text-[#1C1917]">
                        {formattedSlideNum}
                    </span>
                    <span className="text-[11px] font-mono text-[#78716C]">
                        / 0{totalSlides}
                    </span>
                </div>
            </div>

            <div className="relative z-30 h-[3px] w-full bg-[#DED8CC] shrink-0">
                <div
                    className="h-full bg-[#7A351E] transition-all duration-500 ease-out"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>
        </div>
    );
}
