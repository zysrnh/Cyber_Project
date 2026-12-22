import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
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

const SLIDE_KEYS = ['hero', 'workflow', 'features', 'classes', 'cta'] as const;

export function NormalLandingView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
}: NormalLandingViewProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [activeSlide, setActiveSlide] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);
    const wheelLockRef = useRef<number>(0);
    const touchStartXRef = useRef<number | null>(null);

    const isEn = lang === 'en';
    const mode = 'normal' as const;
    const totalSlides = SLIDE_KEYS.length;

    const featureItems = landingContent.features.questBoard.items;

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

    const navTabs = [
        { slide: 0, label: isEn ? 'Overview' : 'Beranda' },
        { slide: 1, label: isEn ? 'Workflow' : 'Alur' },
        { slide: 2, label: isEn ? 'Features' : 'Fitur' },
        { slide: 3, label: isEn ? 'Tracks' : 'Divisi' },
        { slide: 4, label: isEn ? 'Start' : 'Mulai' },
    ];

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
            {/* Minimal Editorial Top Navbar */}
            <header className="relative z-30 shrink-0 border-b border-[#DED8CC] bg-[#FFFFFF]">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
                    <button
                        type="button"
                        onClick={() => goToSlide(0)}
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#1C1917] text-[11px] font-bold tracking-wider text-white">
                            CL
                        </span>
                        <span className="font-cinzel text-base font-bold tracking-[0.08em] text-[#1C1917]">
                            CYBERLABS
                        </span>
                        <span className="hidden sm:inline-block rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#57534E]">
                            {isEn ? 'Normal Mode' : 'Mode Normal'}
                        </span>
                    </button>

                    <nav
                        aria-label={pickText(landingContent.nav.ariaLabel, mode, lang)}
                        className="hidden md:flex items-center gap-6"
                    >
                        {navTabs.map((tab) => {
                            const isActive = activeSlide === tab.slide;
                            return (
                                <button
                                    key={tab.slide}
                                    type="button"
                                    onClick={() => goToSlide(tab.slide)}
                                    className={`relative py-1 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                                        isActive
                                            ? 'text-[#1C1917]'
                                            : 'text-[#78716C] hover:text-[#1C1917]'
                                    }`}
                                >
                                    <span>{tab.label}</span>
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
                                href="/enter"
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
                            {navTabs.map((tab) => (
                                <button
                                    key={tab.slide}
                                    type="button"
                                    onClick={() => goToSlide(tab.slide)}
                                    className={`px-3 py-1.5 text-xs font-semibold uppercase rounded-[2px] border ${
                                        activeSlide === tab.slide
                                            ? 'border-[#1C1917] bg-[#1C1917] text-white'
                                            : 'border-[#DED8CC] bg-[#F6F4EF] text-[#1C1917]'
                                    }`}
                                >
                                    {tab.label}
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
                                href={auth?.user ? '/dashboard' : '/enter'}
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

            {/* Horizontal Slide Deck Viewport */}
            <main className="relative flex-1 min-h-0 overflow-hidden">
                <div
                    className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                    style={{
                        width: `${totalSlides * 100}%`,
                        transform: `translate3d(-${(activeSlide * 100) / totalSlides}%, 0, 0)`,
                    }}
                >
                    {/* SLIDE 01: CYBERLABS COVER */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center"
                    >
                        <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-14 lg:pb-0">
                            <div className="lg:col-span-5 order-2 lg:order-1">
                                <div className="rounded-[2px] border border-[#1C1917] bg-[#1C1917] p-6 sm:p-8 text-[#F6F4EF] space-y-6">
                                    <div className="flex items-center justify-between border-b border-[#3A3430] pb-3">
                                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E6B85C]">
                                            {isEn
                                                ? 'Internship Platform'
                                                : 'Sistem Manajemen PKL'}
                                        </span>
                                        <span className="text-xs font-mono text-[#A8A29E]">
                                            2026
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="border-l-2 border-[#7A351E] pl-3">
                                            <p className="text-3xl font-bold">3</p>
                                            <p className="text-xs text-[#D6D0C4]">
                                                {isEn
                                                    ? 'Project Tiers (Basic–Expert)'
                                                    : 'Level Proyek (Basic–Expert)'}
                                            </p>
                                        </div>
                                        <div className="border-l-2 border-[#7A351E] pl-3">
                                            <p className="text-3xl font-bold">20+</p>
                                            <p className="text-xs text-[#D6D0C4]">
                                                {isEn
                                                    ? 'Unique Basic Themes'
                                                    : 'Tema Proyek Dasar Unik'}
                                            </p>
                                        </div>
                                        <div className="border-l-2 border-[#7A351E] pl-3">
                                            <p className="text-3xl font-bold">14</p>
                                            <p className="text-xs text-[#D6D0C4]">
                                                {isEn
                                                    ? 'Competency Tracks'
                                                    : 'Jalur Kompetensi'}
                                            </p>
                                        </div>
                                        <div className="border-l-2 border-[#7A351E] pl-3">
                                            <p className="text-3xl font-bold">6</p>
                                            <p className="text-xs text-[#D6D0C4]">
                                                {isEn
                                                    ? 'Integrated Roles'
                                                    : 'Peran Terintegrasi'}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="text-xs leading-relaxed text-[#A8A29E] pt-1 border-t border-[#3A3430]">
                                        {isEn
                                            ? 'Built for Cyberlabs internship programs — replacing scattered WhatsApp reporting with structured tracking.'
                                            : 'Dirancang untuk program PKL Cyberlabs — menggantikan pelaporan via WhatsApp dengan pemantauan terstruktur.'}
                                    </p>
                                </div>
                            </div>

                            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
                                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#7A351E]">
                                    {pickText(landingContent.hero.subtitle, mode, lang)}
                                </p>

                                <h1 className="font-cinzel text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.06em] text-[#1C1917] leading-[0.98]">
                                    CYBERLABS
                                </h1>

                                <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
                                    {pickText(landingContent.features.body, mode, lang)}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <Link
                                        href={auth?.user ? '/dashboard' : '/enter'}
                                        className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#5E2715] transition-colors"
                                    >
                                        <span>
                                            {auth?.user
                                                ? isEn
                                                    ? 'Open Dashboard'
                                                    : 'Buka Dashboard'
                                                : pickText(landingContent.hero.cta, mode, lang)}
                                        </span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => stepSlide(1)}
                                        className="inline-flex items-center gap-2 rounded-[2px] border border-[#1C1917] bg-[#FFFFFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#1C1917] hover:bg-[#EAE5DA] cursor-pointer transition-colors"
                                    >
                                        <span>
                                            {isEn ? 'Next Slide' : 'Lanjut Alur'}
                                        </span>
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 02: WORKFLOW */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center bg-[#FFFFFF]"
                    >
                        <div className="mx-auto w-full max-w-6xl space-y-8 pb-14 lg:pb-0">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                                <div className="lg:col-span-7 space-y-2">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        {pickText(landingContent.features.eyebrow, mode, lang)}
                                    </p>
                                    <h2 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-[0.04em] text-[#1C1917] leading-tight">
                                        {isEn
                                            ? 'ONE STRUCTURED INTERNSHIP FLOW'
                                            : 'ALUR PKL TERPUSAT & TERUKUR'}
                                    </h2>
                                </div>
                                <p className="lg:col-span-5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                                    {isEn
                                        ? 'Every student moves through four clear stages monitored directly by school advisors and industry mentors.'
                                        : 'Setiap siswa menjalani empat tahapan yang jelas dan dipantau langsung oleh pembina sekolah serta mentor industri.'}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {[
                                    {
                                        num: '01',
                                        title: isEn ? 'Token & Track' : 'Token & Jalur',
                                        desc: isEn
                                            ? 'Join via school invite token and select your specialization track.'
                                            : 'Masuk memakai token undangan sekolah dan pilih jalur keahlian.',
                                    },
                                    {
                                        num: '02',
                                        title: isEn ? 'Survey Calibration' : 'Kalibrasi Proyek',
                                        desc: isEn
                                            ? '6-step survey assigns a unique Basic web project per school.'
                                            : 'Kuesioner 6 langkah menentukan tema proyek Basic unik per sekolah.',
                                    },
                                    {
                                        num: '03',
                                        title: isEn ? 'Daily Log & Proof' : 'Jurnal & Bukti',
                                        desc: isEn
                                            ? 'Submit daily check-ins, progress screenshots, and commit proof.'
                                            : 'Setor presensi, tangkapan layar proyek, dan jurnal harian terpusat.',
                                    },
                                    {
                                        num: '04',
                                        title: isEn ? 'Final Evaluation' : 'Evaluasi Akhir',
                                        desc: isEn
                                            ? 'Mentor review milestones up to 100% and final project assessment.'
                                            : 'Verifikasi milestone oleh mentor hingga sidang evaluasi akhir.',
                                    },
                                ].map((step) => (
                                    <article
                                        key={step.num}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-5 flex flex-col justify-between gap-6"
                                    >
                                        <span className="font-cinzel text-3xl font-bold text-[#7A351E]">
                                            {step.num}
                                        </span>
                                        <div className="space-y-1.5">
                                            <h3 className="text-base font-bold text-[#1C1917]">
                                                {step.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                                {step.desc}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 03: FEATURES */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center"
                    >
                        <div className="mx-auto w-full max-w-6xl space-y-6 pb-14 lg:pb-0">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                <div className="space-y-1.5">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        {pickText(
                                            landingContent.features.questBoard.boardTitle,
                                            mode,
                                            lang,
                                        )}
                                    </p>
                                    <h2 className="font-cinzel text-2xl sm:text-4xl font-bold tracking-[0.04em] text-[#1C1917]">
                                        {pickText(landingContent.features.heading, mode, lang)}
                                    </h2>
                                </div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                                    {featureItems.length}{' '}
                                    {isEn ? 'Core Modules' : 'Modul Utama'}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {featureItems.map((item) => (
                                    <article
                                        key={item.id}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] p-5 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                                                {pickText(item.tag, mode, lang)}
                                            </span>
                                            <span className="rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A351E]">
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

                    {/* SLIDE 04: DIVISIONS & PROJECT TIERS */}
                    <section
                        data-slide-scroll="true"
                        style={{ width: `${100 / totalSlides}%` }}
                        className="h-full overflow-y-auto px-4 sm:px-8 lg:px-12 py-8 flex items-center bg-[#FFFFFF]"
                    >
                        <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-14 lg:pb-0">
                            <div className="lg:col-span-5 space-y-4">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                    {pickText(landingContent.classes.eyebrow, mode, lang)}
                                </p>
                                <h2 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-[0.04em] text-[#1C1917] leading-tight">
                                    {pickText(landingContent.classes.heading, mode, lang)}
                                </h2>
                                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                                    {isEn
                                        ? 'Every participant starts at the Basic tier to master fundamentals, then progresses to Advance and Expert levels based on evaluation.'
                                        : 'Setiap peserta memulai dari tingkat Basic untuk menguasai fondasi, lalu berlanjut ke Advance dan Expert sesuai hasil evaluasi.'}
                                </p>

                                <div className="space-y-2 pt-2">
                                    {[
                                        {
                                            tier: '01 · BASIC',
                                            desc: isEn
                                                ? 'Core web & CRUD fundamentals (mandatory pass baseline)'
                                                : 'Fondasi web & CRUD sederhana (batas minimal kelulusan PKL)',
                                        },
                                        {
                                            tier: '02 · ADVANCE',
                                            desc: isEn
                                                ? 'Multi-role workflows, transactions & structured modules'
                                                : 'Alur multi-peran, transaksi & modul terstruktur',
                                        },
                                        {
                                            tier: '03 · EXPERT',
                                            desc: isEn
                                                ? 'Full architecture & Golden Ticket recruitment evaluation'
                                                : 'Arsitektur lanjut & penentuan Golden Ticket Cyberlabs',
                                        },
                                    ].map((t) => (
                                        <div
                                            key={t.tier}
                                            className="flex items-start gap-2.5 border-l-2 border-[#7A351E] pl-3 py-1"
                                        >
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                                                    {t.tier}
                                                </p>
                                                <p className="text-xs text-[#57534E]">{t.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    {
                                        div: 'PROGRAMMER',
                                        tracks: ['Warrior · Fullstack', 'Swordsman · Frontend', 'Squire · Backend', 'Guard · DevOps', 'Thief · Security', 'Lancer · Real-Time'],
                                    },
                                    {
                                        div: 'DKV / DESIGN',
                                        tracks: ['Apprentice · AI Creative', 'Scholar · Brand Visual', 'Acolyte · UI/UX', 'Conjurer · Motion Web'],
                                    },
                                    {
                                        div: 'DIGITAL MARKETER',
                                        tracks: ['Archer · Perf. Ads', 'Scout · SEO & Trend', 'Rogue · Funnel & CRM', 'Brawler · E-Commerce'],
                                    },
                                ].map((group) => (
                                    <div
                                        key={group.div}
                                        className="rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-5 space-y-3"
                                    >
                                        <h3 className="font-cinzel text-sm font-bold tracking-[0.1em] text-[#7A351E] border-b border-[#DED8CC] pb-2">
                                            {group.div}
                                        </h3>
                                        <ul className="space-y-2 text-xs text-[#1C1917]">
                                            {group.tracks.map((track) => (
                                                <li key={track} className="flex items-center gap-2">
                                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#7A351E]" />
                                                    <span>{track}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SLIDE 05: FINAL CTA + REWIND (2-column split like reference end slide) */}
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
                                    href={auth?.user ? '/dashboard' : '/enter'}
                                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#5E2715] transition-colors"
                                >
                                    <span>
                                        {auth?.user
                                            ? isEn
                                                ? 'Open Dashboard'
                                                : 'Buka Dashboard'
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
                                    CYBERLABS PKL PORTAL
                                </p>
                                <h3 className="font-cinzel text-2xl font-bold text-[#1C1917]">
                                    {isEn
                                        ? 'Ready to Register With Your School Token?'
                                        : 'Siap Masuk dengan Token Sekolahmu?'}
                                </h3>
                                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                    {isEn
                                        ? 'Use the invite link provided by your school advisor or sign in directly if you already have an account.'
                                        : 'Gunakan tautan undangan dari pembina sekolah atau langsung masuk jika sudah memiliki akun aktif.'}
                                </p>
                            </div>

                            <div className="border-t border-[#D2CBB9] pt-4 text-xs text-[#57534E] flex items-center justify-between gap-2">
                                <span>© 2026 Cyberlabs</span>
                                <span>{isEn ? 'All rights reserved.' : 'Manajemen PKL Terpadu'}</span>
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
