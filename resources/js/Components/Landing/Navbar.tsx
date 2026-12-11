import { Link } from '@inertiajs/react';
import { LandingLang, LandingMode, LandingTime, landingContent, pickText } from '@/Pages/Landing/landingContent';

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

/**
 * Ornate RPG compass-seal crest for toggling RPG / Normal mode.
 */
function RpgSealModeIcon({ isRpg }: { isRpg: boolean }) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`h-[19px] w-[19px] transition-transform duration-300 ${isRpg ? 'rotate-0' : 'rotate-45'}`}
        >
            <polygon
                points="12,2 22,12 12,22 2,12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeOpacity="0.9"
            />
            <polygon
                points="12,5.5 14,10 18.5,12 14,14 12,18.5 10,14 5.5,12 10,10"
                fill="currentColor"
                fillOpacity={isRpg ? '0.92' : '0.35'}
            />
            <circle cx="12" cy="12" r="1.6" fill="#180F0B" stroke="currentColor" strokeWidth="1" />
        </svg>
    );
}

/**
 * Crescent Moon + Starlight (Sunset -> Night) or Radiant Emblem (Night -> Sunset).
 */
function RpgTimeIcon({ isNight }: { isNight: boolean }) {
    if (isNight) {
        return (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
                <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.92" />
                <path
                    d="M12 2.5V5.2M12 18.8V21.5M2.5 12H5.2M18.8 12H21.5M5.3 5.3L7.2 7.2M16.8 16.8L18.7 18.7M18.7 5.3L16.8 7.2M7.2 16.8L5.3 18.7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
            <path
                d="M15.8 14.6A6.6 6.6 0 0 1 9.4 4.2a7.5 7.5 0 1 0 9.4 9.4 6.6 6.6 0 0 1-3 1Z"
                fill="currentColor"
                fillOpacity="0.9"
            />
            <polygon points="17.5,4.2 18.3,6 20.1,6.8 18.3,7.6 17.5,9.4 16.7,7.6 14.9,6.8 16.7,6" fill="currentColor" />
        </svg>
    );
}

/**
 * Arched Tavern Portal Gate SVG echoing the CyberTavern doorway.
 */
function RpgPortalLoginIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
            <path
                d="M6.5 20V10.5C6.5 6.9 9 4.5 12 4.5s5.5 2.4 5.5 6V20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <path d="M4.5 20H19.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <polygon points="12,2.5 13.4,4.5 12,6.5 10.6,4.5" fill="currentColor" />
            <path
                d="M9.5 13.5H14.5M12.6 11.4L14.8 13.5L12.6 15.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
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
    const isNight = timeMode === 'night';
    const modeLabel = pickText(landingContent.nav.modeToggle, mode, lang);
    const timeLabel = pickText(isNight ? landingContent.nav.toSunset : landingContent.nav.toNight, mode, lang);
    const loginLabel = pickText(landingContent.nav.login, mode, lang);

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
                                    <span
                                        aria-hidden="true"
                                        className="absolute -bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-[#D9A85A]"
                                    />
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div
                    className="rpg-clear-group overflow-hidden shrink-0"
                    role="group"
                    aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                >
                    <button
                        type="button"
                        aria-pressed={lang === 'id'}
                        onClick={() => onChangeLang?.('id')}
                        className="rpg-clear-seg"
                    >
                        ID
                    </button>
                    <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rotate-45 bg-[#D9A85A]/65 shrink-0"
                    />
                    <button
                        type="button"
                        aria-pressed={lang === 'en'}
                        onClick={() => onChangeLang?.('en')}
                        className="rpg-clear-seg"
                    >
                        EN
                    </button>
                </div>

                {onToggleTime && (
                    <button
                        type="button"
                        onClick={onToggleTime}
                        aria-label={timeLabel}
                        aria-pressed={isNight}
                        className={`rpg-clear-icon-btn ${isNight ? 'border-[#F6E3B0]/85 bg-[rgba(34,42,74,0.58)] shadow-[0_0_12px_rgba(180,205,255,0.28)]' : ''}`}
                    >
                        <RpgTimeIcon isNight={isNight} />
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
                    className="rpg-clear-icon-btn"
                >
                    <RpgSealModeIcon isRpg={mode === 'rpg'} />
                    <span role="tooltip" className="wood-tooltip">
                        {modeLabel}
                    </span>
                </button>

                <Link
                    href="/login"
                    aria-label={loginLabel}
                    className="rpg-clear-icon-btn rpg-clear-icon-btn--portal"
                >
                    <RpgPortalLoginIcon />
                    <span role="tooltip" className="wood-tooltip">
                        {loginLabel}
                    </span>
                </Link>
            </div>
        </header>
    );
}
