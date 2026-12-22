import type React from 'react';
import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { LandingLang, LandingMode, LandingTime, landingContent, pickText } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';

export interface NavbarProps {
    mode: LandingMode;
    lang?: LandingLang;
    timeMode?: LandingTime;
    onChangeLang?: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onToggleTime?: () => void;
    activeSection: string;
    onNavigate: (sectionId: string) => void;
}

export function Navbar({
    mode,
    lang = 'id',
    timeMode = 'sunset',
    onChangeLang,
    onToggleMode,
    onToggleTime,
    activeSection,
    onNavigate,
}: NavbarProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const isNight = timeMode === 'night';
    const modeLabel = pickText(landingContent.nav.modeToggle, mode, lang);
    const timeLabel = pickText(isNight ? landingContent.nav.toSunset : landingContent.nav.toNight, mode, lang);
    const loginLabel = pickText(landingContent.nav.login, mode, lang);
    const logoutLabel = lang === 'en' ? 'Sign Out' : 'Keluar';

    useEffect(() => {
        if (!mobileMenuOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setMobileMenuOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileMenuOpen]);

    return (
        <>
        <header className="fixed top-0 inset-x-0 z-50 h-[64px] sm:h-[72px] px-4 sm:px-6 md:px-7 lg:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.78)] via-[rgba(36,27,28,0.46)] to-transparent">
            <button
                type="button"
                onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('hero');
                }}
                className="font-cinzel text-[15px] sm:text-[18px] lg:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] lg:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors cursor-pointer shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.65)]"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-2 sm:gap-2.5 md:gap-4 lg:gap-7">
                <nav
                    className="hidden md:flex items-center md:gap-4 lg:gap-9"
                    aria-label={pickText(landingContent.nav.ariaLabel, mode, lang)}
                >
                    {landingContent.nav.links.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.75)] ${
                                    isActive
                                        ? 'text-[#F6E3B0]'
                                        : 'text-[#FFF8F1]/80 hover:text-[#F6E3B0]'
                                }`}
                            >
                                {pickText(item.label, mode, lang)}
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
                    })}
                </nav>

                <div
                    className="hidden sm:inline-flex nav-thin-lang h-9 sm:h-10"
                    role="group"
                    aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                >
                    <img
                        src={lang === 'en' ? '/landing/ui/nav-lang-en.webp' : '/landing/ui/nav-lang-id.webp'}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-full w-full object-contain pointer-events-none select-none"
                    />
                    <button
                        type="button"
                        aria-label="Bahasa Indonesia"
                        aria-pressed={lang === 'id'}
                        onClick={() => onChangeLang?.('id')}
                        className="nav-thin-lang__btn nav-thin-lang__btn--id"
                    />
                    <button
                        type="button"
                        aria-label="English"
                        aria-pressed={lang === 'en'}
                        onClick={() => onChangeLang?.('en')}
                        className="nav-thin-lang__btn nav-thin-lang__btn--en"
                    />
                </div>

                {onToggleTime && (
                    <button
                        type="button"
                        onClick={onToggleTime}
                        aria-label={timeLabel}
                        aria-pressed={isNight}
                        className={`hidden sm:inline-flex nav-thin-btn h-9 w-9 sm:h-10 sm:w-10 ${isNight ? 'drop-shadow-[0_0_12px_rgba(180,205,255,0.45)]' : ''}`}
                    >
                        <img
                            src={isNight ? '/landing/ui/nav-time-sun.webp' : '/landing/ui/nav-time-moon.webp'}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-full w-full object-contain pointer-events-none select-none"
                        />
                        <span role="tooltip" className="wood-tooltip hidden sm:block">
                            {timeLabel}
                        </span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={onToggleMode}
                    aria-label={modeLabel}
                    aria-pressed={mode === 'rpg'}
                    className="hidden sm:inline-flex nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                >
                    <img
                        src={mode === 'rpg' ? '/landing/ui/nav-mode-rpg.webp' : '/landing/ui/nav-mode-normal.webp'}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-full w-full object-contain pointer-events-none select-none"
                    />
                    <span role="tooltip" className="wood-tooltip hidden sm:block">
                        {modeLabel}
                    </span>
                </button>

                {auth?.user ? (
                    <>
                        <Link
                            href="/dashboard"
                            aria-label="Dashboard"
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
                                Dashboard
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            aria-label={logoutLabel}
                            className="hidden sm:inline-flex nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src="/landing/ui/nav-logout.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip hidden sm:block">
                                {logoutLabel}
                            </span>
                        </button>
                    </>
                ) : (
                    <Link
                        href="/login"
                        aria-label={loginLabel}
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
                            {loginLabel}
                        </span>
                    </Link>
                )}

                <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-label={mobileMenuOpen ? (lang === 'en' ? 'Close menu' : 'Tutup menu') : (lang === 'en' ? 'Open menu' : 'Buka menu')}
                    aria-expanded={mobileMenuOpen}
                    className="md:hidden tavern-frame-icon !h-9 !w-9"
                >
                    {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>
            </div>
        </header>

        <div
            aria-hidden={!mobileMenuOpen}
            onClick={() => setMobileMenuOpen(false)}
            className={`md:hidden fixed inset-0 top-[64px] sm:top-[72px] z-40 bg-black/55 backdrop-blur-[2px] transition-opacity duration-200 ${
                mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
        />
        <nav
            aria-label={pickText(landingContent.nav.ariaLabel, mode, lang)}
            aria-hidden={!mobileMenuOpen}
            className={`md:hidden fixed top-[64px] sm:top-[72px] inset-x-0 z-50 border-b border-[#C59B5F]/40 bg-[#1A100B]/96 backdrop-blur-md px-4 py-4 shadow-[0_16px_36px_rgba(0,0,0,0.88)] space-y-3.5 transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                mobileMenuOpen
                    ? 'translate-y-0 opacity-100 pointer-events-auto'
                    : '-translate-y-3 opacity-0 pointer-events-none'
            }`}
        >
            <div className="grid grid-cols-2 gap-2.5">
                {landingContent.nav.links.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            tabIndex={mobileMenuOpen ? 0 : -1}
                            onClick={() => {
                                setMobileMenuOpen(false);
                                onNavigate(item.id);
                            }}
                            className={`tavern-frame-btn !min-h-[42px] !px-3 !text-[11px] justify-center ${
                                isActive ? '!text-[#FFE8B0] brightness-115' : ''
                            }`}
                        >
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shrink-0 shadow-[0_0_6px_rgba(246,227,176,0.8)]"
                                />
                            )}
                            <span>{pickText(item.label, mode, lang)}</span>
                        </button>
                    );
                })}
            </div>

            <div className="sm:hidden pt-3 border-t border-[#C59B5F]/25 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                    <span className="font-cinzel text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F3E3C3]/80">
                        {lang === 'en' ? 'Language' : 'Bahasa'}
                    </span>
                    <div
                        className="nav-thin-lang h-9"
                        role="group"
                        aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                    >
                        <img
                            src={lang === 'en' ? '/landing/ui/nav-lang-en.webp' : '/landing/ui/nav-lang-id.webp'}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-full w-full object-contain pointer-events-none select-none"
                        />
                        <button
                            type="button"
                            tabIndex={mobileMenuOpen ? 0 : -1}
                            aria-label="Bahasa Indonesia"
                            aria-pressed={lang === 'id'}
                            onClick={() => onChangeLang?.('id')}
                            className="nav-thin-lang__btn nav-thin-lang__btn--id"
                        />
                        <button
                            type="button"
                            tabIndex={mobileMenuOpen ? 0 : -1}
                            aria-label="English"
                            aria-pressed={lang === 'en'}
                            onClick={() => onChangeLang?.('en')}
                            className="nav-thin-lang__btn nav-thin-lang__btn--en"
                        />
                    </div>
                </div>

                <div className={`grid gap-2 ${onToggleTime ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {onToggleTime && (
                        <button
                            type="button"
                            tabIndex={mobileMenuOpen ? 0 : -1}
                            onClick={onToggleTime}
                            aria-pressed={isNight}
                            className="tavern-frame-btn !min-h-[42px] !px-2.5 !text-[10px] justify-center"
                        >
                            <img
                                src={isNight ? '/landing/ui/nav-time-sun.webp' : '/landing/ui/nav-time-moon.webp'}
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-5 w-5 object-contain shrink-0 pointer-events-none select-none"
                            />
                            <span className="truncate">{timeLabel}</span>
                        </button>
                    )}
                    <button
                        type="button"
                        tabIndex={mobileMenuOpen ? 0 : -1}
                        onClick={(e) => {
                            setMobileMenuOpen(false);
                            onToggleMode(e);
                        }}
                        aria-pressed={mode === 'rpg'}
                        className="tavern-frame-btn !min-h-[42px] !px-2.5 !text-[10px] justify-center"
                    >
                        <img
                            src={mode === 'rpg' ? '/landing/ui/nav-mode-rpg.webp' : '/landing/ui/nav-mode-normal.webp'}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-5 w-5 object-contain shrink-0 pointer-events-none select-none"
                        />
                        <span className="truncate">{modeLabel}</span>
                    </button>
                </div>

                {auth?.user && (
                    <button
                        type="button"
                        tabIndex={mobileMenuOpen ? 0 : -1}
                        onClick={() => {
                            setMobileMenuOpen(false);
                            router.post('/logout');
                        }}
                        className="tavern-frame-btn w-full !min-h-[42px] !text-[10.5px] justify-center"
                    >
                        <img
                            src="/landing/ui/nav-logout.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-5 w-5 object-contain shrink-0 pointer-events-none select-none"
                        />
                        <span>{logoutLabel}</span>
                    </button>
                )}
            </div>
        </nav>
        </>
    );
}
