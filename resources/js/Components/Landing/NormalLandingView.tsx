import type React from 'react';
import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Layers, LogOut, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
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
    onNavigate: (sectionId: string) => void;
}

export function NormalLandingView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
    onNavigate,
}: NormalLandingViewProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const isEn = lang === 'en';
    const mode = 'normal' as const;

    const navLinks = landingContent.nav.links;
    const featureNotices = landingContent.features.questBoard.items;
    const classCards = landingContent.classes.items;

    const handleNavClick = (id: string) => {
        setMobileOpen(false);
        onNavigate(id);
    };

    return (
        <div className="min-h-screen w-full bg-[#F5F3EE] text-[#1C1917] font-sans antialiased">
            {/* Solid Clean Top Navbar */}
            <header className="sticky top-0 z-40 border-b border-[#D8D2C5] bg-[#FFFFFF]">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <a
                        href="#hero"
                        onClick={(e) => {
                            e.preventDefault();
                            handleNavClick('hero');
                        }}
                        className="flex items-center gap-2.5 font-semibold tracking-tight text-[#1C1917]"
                    >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#7A351E] text-xs font-bold text-white">
                            CT
                        </span>
                        <span className="text-base font-bold tracking-tight">CyberTavern</span>
                        <span className="hidden sm:inline-block rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] px-2 py-0.5 text-[11px] font-medium text-[#57534E]">
                            {isEn ? 'Standard Mode' : 'Mode Normal'}
                        </span>
                    </a>

                    <nav
                        aria-label={pickText(landingContent.nav.ariaLabel, mode, lang)}
                        className="hidden md:flex items-center gap-6"
                    >
                        {navLinks.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleNavClick(item.id);
                                }}
                                className="text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors"
                            >
                                {pickText(item.label, mode, lang)}
                            </a>
                        ))}
                    </nav>

                    <div className="hidden md:flex items-center gap-2.5">
                        {/* Language Switcher */}
                        <div
                            role="group"
                            aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                            className="inline-flex rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] p-0.5"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`px-2.5 py-1 text-xs font-semibold uppercase rounded-[2px] cursor-pointer transition-colors ${
                                        lang === code
                                            ? 'bg-[#1C1917] text-white'
                                            : 'text-[#57534E] hover:text-[#1C1917]'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        {/* Switch Back to RPG Mode (with confirmation) */}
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
                                    className="inline-flex items-center justify-center rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-1.5 text-[#57534E] hover:text-[#9E1B1B] cursor-pointer transition-colors"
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
                        className="md:hidden inline-flex items-center justify-center rounded-[2px] border border-[#D8D2C5] p-2 text-[#1C1917]"
                    >
                        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                    </button>
                </div>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="md:hidden border-t border-[#D8D2C5] bg-[#FFFFFF] px-4 py-4 space-y-3">
                        <div className="flex flex-col gap-2">
                            {navLinks.map((item) => (
                                <a
                                    key={item.id}
                                    href={`#${item.id}`}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleNavClick(item.id);
                                    }}
                                    className="py-1.5 text-sm font-medium text-[#1C1917]"
                                >
                                    {pickText(item.label, mode, lang)}
                                </a>
                            ))}
                        </div>
                        <div className="pt-2 border-t border-[#E6E1D6] flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] p-0.5">
                                {(['id', 'en'] as const).map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => onChangeLang(code)}
                                        className={`px-2.5 py-1 text-xs font-semibold uppercase rounded-[2px] ${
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

            <main>
                {/* Hero Section */}
                <section id="hero" className="border-b border-[#D8D2C5] bg-[#FFFFFF] py-14 sm:py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        <div className="lg:col-span-7 space-y-5">
                            <span className="inline-flex items-center gap-2 rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#7A351E]">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>{pickText(landingContent.hero.subtitle, mode, lang)}</span>
                            </span>

                            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] leading-[1.12]">
                                {isEn
                                    ? 'Structured Internship Management & Real-Time Progress Tracking'
                                    : 'Sistem Informasi Manajemen PKL Terstruktur & Pemantauan Real-Time'}
                            </h1>

                            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-2xl">
                                {pickText(landingContent.features.body, mode, lang)}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/enter'}
                                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E2715] transition-colors"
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
                                    onClick={() => handleNavClick('features')}
                                    className="inline-flex items-center gap-2 rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] px-5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#EAE5DA] cursor-pointer transition-colors"
                                >
                                    <span>
                                        {isEn ? 'Explore Workflow' : 'Lihat Alur Sistem'}
                                    </span>
                                </button>
                            </div>

                            <p className="text-xs font-medium text-[#78716C]">
                                {pickText(landingContent.hero.caption, mode, lang)}
                            </p>
                        </div>

                        {/* Clean Summary Metrics Card */}
                        <div className="lg:col-span-5">
                            <div className="rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] p-6 space-y-4">
                                <div className="flex items-center justify-between border-b border-[#D8D2C5] pb-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#7A351E]">
                                        {isEn ? 'System Architecture' : 'Ringkasan Platform'}
                                    </span>
                                    <Layers className="h-4 w-4 text-[#7A351E]" />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-3.5">
                                        <p className="text-2xl font-bold text-[#1C1917]">3</p>
                                        <p className="mt-0.5 text-xs text-[#57534E]">
                                            {isEn ? 'Project Tiers (Basic–Expert)' : 'Tingkatan Proyek (Basic–Expert)'}
                                        </p>
                                    </div>
                                    <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-3.5">
                                        <p className="text-2xl font-bold text-[#1C1917]">14</p>
                                        <p className="mt-0.5 text-xs text-[#57534E]">
                                            {isEn ? 'Specialized Skill Tracks' : 'Jalur Kompetensi Keahlian'}
                                        </p>
                                    </div>
                                    <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-3.5">
                                        <p className="text-2xl font-bold text-[#1C1917]">6</p>
                                        <p className="mt-0.5 text-xs text-[#57534E]">
                                            {isEn ? 'Role Dashboards' : 'Peran Pengelola & Siswa'}
                                        </p>
                                    </div>
                                    <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-3.5">
                                        <p className="text-2xl font-bold text-[#1C1917]">20+</p>
                                        <p className="mt-0.5 text-xs text-[#57534E]">
                                            {isEn ? 'Unique Basic Themes' : 'Tema Proyek Dasar Unik'}
                                        </p>
                                    </div>
                                </div>

                                <ul className="space-y-2 pt-1 text-xs text-[#44403C]">
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7A351E]" />
                                        <span>
                                            {isEn
                                                ? 'Centralized daily logbook & proof submission (replaces WhatsApp)'
                                                : 'Logbook harian & unggah bukti terpusat (pengganti lapor via WhatsApp)'}
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7A351E]" />
                                        <span>
                                            {isEn
                                                ? 'Real-time monitoring for School Advisors, Mentors & Evaluators'
                                                : 'Pemantauan real-time untuk Pembina Sekolah, Mentor & Penilai'}
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="border-b border-[#D8D2C5] py-14 sm:py-16">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#7A351E]">
                                {pickText(landingContent.features.eyebrow, mode, lang)}
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                                {pickText(landingContent.features.heading, mode, lang)}
                            </h2>
                            <p className="text-sm sm:text-base text-[#57534E]">
                                {pickText(landingContent.features.body, mode, lang)}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {featureNotices.map((item) => (
                                <article
                                    key={item.id}
                                    className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                                                {pickText(item.tag, mode, lang)}
                                            </span>
                                            <span className="rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A351E]">
                                                {pickText(item.stamp, mode, lang)}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-[#1C1917]">
                                            {pickText(item.title, mode, lang)}
                                        </h3>
                                        <p className="text-sm text-[#57534E] leading-relaxed">
                                            {pickText(item.summary, mode, lang)}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Skill Tracks / Classes Section */}
                <section id="classes" className="border-b border-[#D8D2C5] bg-[#FFFFFF] py-14 sm:py-16">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#7A351E]">
                                {pickText(landingContent.classes.eyebrow, mode, lang)}
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                                {pickText(landingContent.classes.heading, mode, lang)}
                            </h2>
                            <p className="text-sm sm:text-base text-[#57534E]">
                                {isEn
                                    ? 'Internship skill tracks structured by specialization, progressing from Basic to Expert.'
                                    : 'Jalur kompetensi PKL berdasarkan divisi keahlian, berjenjang dari tingkat Basic hingga Expert.'}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {classCards.slice(0, 9).map((card) => (
                                <article
                                    key={card.id}
                                    className="rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] p-4 flex items-start gap-3.5"
                                >
                                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-[2px] border border-[#D8D2C5] bg-[#1C1917]">
                                        <img
                                            src={card.imageFront}
                                            alt={pickText(card.name, mode, lang)}
                                            loading="lazy"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A351E]">
                                            {pickText(card.tier, mode, lang)}
                                        </p>
                                        <h3 className="text-sm font-bold text-[#1C1917] truncate">
                                            {pickText(card.name, mode, lang)}
                                        </h3>
                                        <p className="text-xs text-[#57534E] leading-relaxed line-clamp-2">
                                            {pickText(card.summary, mode, lang)}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Final CTA */}
                <section id="cta" className="py-14 sm:py-16">
                    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                        <div className="rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-8 sm:p-10 text-center space-y-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#7A351E]">
                                {pickText(landingContent.cta.eyebrow, mode, lang)}
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
                                {pickText(landingContent.cta.heading, mode, lang)}
                            </h2>
                            <p className="mx-auto max-w-xl text-sm sm:text-base text-[#57534E] leading-relaxed">
                                {pickText(landingContent.cta.body, mode, lang)}
                            </p>
                            <div className="pt-2">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/enter'}
                                    className="inline-flex items-center gap-2 rounded-[2px] bg-[#7A351E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5E2715] transition-colors"
                                >
                                    <span>
                                        {auth?.user
                                            ? isEn
                                                ? 'Go to Dashboard'
                                                : 'Buka Dashboard'
                                            : pickText(landingContent.cta.button, mode, lang)}
                                    </span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-[#D8D2C5] bg-[#FFFFFF] py-6">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#78716C]">
                    <span>{landingContent.footer.copyright} · Cyberlabs Internship Platform</span>
                    <div className="flex items-center gap-4">
                        {navLinks.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleNavClick(item.id);
                                }}
                                className="hover:text-[#1C1917] transition-colors"
                            >
                                {pickText(item.label, mode, lang)}
                            </a>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}
