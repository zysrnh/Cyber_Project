import { Link, router, usePage } from '@inertiajs/react';
import { LandingLang, LandingMode, LandingTime, landingContent, pickText } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';

export interface NavbarProps {
    mode: LandingMode;
    lang?: LandingLang;
    timeMode?: LandingTime;
    onChangeLang?: (lang: LandingLang) => void;
    onToggleMode: () => void;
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
    const isNight = timeMode === 'night';
    const modeLabel = pickText(landingContent.nav.modeToggle, mode, lang);
    const timeLabel = pickText(isNight ? landingContent.nav.toSunset : landingContent.nav.toNight, mode, lang);
    const loginLabel = pickText(landingContent.nav.login, mode, lang);
    const logoutLabel = lang === 'en' ? 'Sign Out' : 'Keluar';

    return (
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.58)] to-transparent">
            <button
                type="button"
                onClick={() => onNavigate('hero')}
                className="font-cinzel text-[14px] sm:text-[20px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors cursor-pointer shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.65)]"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-3 md:gap-6 lg:gap-8">
                <nav
                    className="hidden md:flex items-center md:gap-5 lg:gap-9"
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
                    className="nav-thin-lang h-9 sm:h-10"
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
                        className={`nav-thin-btn h-9 w-9 sm:h-10 sm:w-10 ${isNight ? 'drop-shadow-[0_0_12px_rgba(180,205,255,0.45)]' : ''}`}
                    >
                        <img
                            src={isNight ? '/landing/ui/nav-time-sun.webp' : '/landing/ui/nav-time-moon.webp'}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-full w-full object-contain pointer-events-none select-none"
                        />
                        <span role="tooltip" className="wood-tooltip">
                            {timeLabel}
                        </span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={onToggleMode}
                    aria-label={modeLabel}
                    aria-pressed={mode === 'rpg'}
                    className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                >
                    <img
                        src={mode === 'rpg' ? '/landing/ui/nav-mode-rpg.webp' : '/landing/ui/nav-mode-normal.webp'}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-full w-full object-contain pointer-events-none select-none"
                    />
                    <span role="tooltip" className="wood-tooltip">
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
                            <span role="tooltip" className="wood-tooltip">
                                Dashboard
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            aria-label={logoutLabel}
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src="/landing/ui/nav-logout.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <span role="tooltip" className="wood-tooltip">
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
                        <span role="tooltip" className="wood-tooltip">
                            {loginLabel}
                        </span>
                    </Link>
                )}
            </div>
        </header>
    );
}
