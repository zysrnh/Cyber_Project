import { Link } from '@inertiajs/react';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface NavbarProps {
    mode: LandingMode;
    lang?: LandingLang;
    onChangeLang?: (lang: LandingLang) => void;
    onToggleMode: () => void;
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
            {/* Outer diamond rune frame */}
            <polygon
                points="12,2 22,12 12,22 2,12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeOpacity="0.9"
            />
            {/* Inner four-point star sigil */}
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
 * Arched Tavern Portal Gate SVG echoing the CyberTavern doorway.
 */
function RpgPortalLoginIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
            {/* Arched stone/timber portal frame */}
            <path
                d="M6.5 20V10.5C6.5 6.9 9 4.5 12 4.5s5.5 2.4 5.5 6V20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <path d="M4.5 20H19.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            {/* Small arch keystone diamond */}
            <polygon points="12,2.5 13.4,4.5 12,6.5 10.6,4.5" fill="currentColor" />
            {/* Keyhole / entry arrow into portal */}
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
    onChangeLang,
    onToggleMode,
    activeSection,
    onNavigate,
}: NavbarProps) {
    const modeLabel = pickText(landingContent.nav.modeToggle, mode, lang);
    const loginLabel = pickText(landingContent.nav.login, mode, lang);

    return (
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.58)] to-transparent">
            <button
                type="button"
                onClick={() => onNavigate('hero')}
                className="font-cinzel text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors cursor-pointer shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.65)]"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-2 sm:gap-3.5 md:gap-8">
                <nav
                    className="hidden md:flex items-center md:gap-6 lg:gap-9"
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
