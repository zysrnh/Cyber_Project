import { useEffect, useId, useState } from 'react';
import { Repeat } from 'lucide-react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';
import { WoodButton } from './WoodButton';

export interface NavbarProps {
    mode: LandingMode;
    onToggleMode: () => void;
    activeSection: string;
    onNavigate: (sectionId: string) => void;
}

type LangCode = 'id' | 'en';

export function Navbar({ mode, onToggleMode, activeSection, onNavigate }: NavbarProps) {
    const goldGradientId = useId();
    const [lang, setLang] = useState<LangCode>(() => {
        if (typeof window === 'undefined') return 'id';
        const stored = window.localStorage.getItem('lang');
        return stored === 'en' ? 'en' : 'id';
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    const modeLabel = pickText(landingContent.nav.modeToggle, mode);
    const loginLabel = pickText(landingContent.nav.login, mode);

    return (
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-3 sm:px-6 md:px-10 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.52)] to-transparent">
            <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
                <defs>
                    <linearGradient id={goldGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#F6E3B0" />
                        <stop offset="52%" stopColor="#D9A85A" />
                        <stop offset="100%" stopColor="#A56F30" />
                    </linearGradient>
                </defs>
            </svg>

            <button
                type="button"
                onClick={() => onNavigate('hero')}
                className="font-cinzel text-[13px] sm:text-[18px] lg:text-[20px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-white cursor-pointer shrink-0"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-6">
                <nav className="hidden md:flex items-center md:gap-5 lg:gap-8" aria-label="Navigasi halaman">
                    {landingContent.nav.links.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className={`font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity duration-200 cursor-pointer whitespace-nowrap ${
                                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                                }`}
                            >
                                {pickText(item.label, mode)}
                            </button>
                        );
                    })}
                </nav>

                <div className="inline-flex items-center gap-1 sm:gap-1.5" role="group" aria-label="Pilih bahasa">
                    <WoodButton
                        variant="compact"
                        aria-pressed={lang === 'id'}
                        entranceDelayMs={0}
                        onClick={() => setLang('id')}
                    >
                        ID
                    </WoodButton>
                    <WoodButton
                        variant="compact"
                        aria-pressed={lang === 'en'}
                        entranceDelayMs={60}
                        onClick={() => setLang('en')}
                    >
                        EN
                    </WoodButton>
                </div>

                <WoodButton
                    variant="secondary"
                    onClick={onToggleMode}
                    title={modeLabel}
                    aria-label={modeLabel}
                    entranceDelayMs={120}
                    className="wood-btn--icon-mobile"
                >
                    <Repeat
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ stroke: `url(#${goldGradientId})` }}
                        aria-hidden="true"
                    />
                    <span className="hidden sm:inline">{modeLabel}</span>
                </WoodButton>

                <WoodButton
                    variant="icon"
                    icon="login"
                    iconSize="sm"
                    href="/login"
                    aria-label={loginLabel}
                    entranceDelayMs={180}
                />
            </div>
        </header>
    );
}
