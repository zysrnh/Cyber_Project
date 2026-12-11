import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { LogIn, Repeat } from 'lucide-react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface NavbarProps {
    mode: LandingMode;
    onToggleMode: () => void;
    activeSection: string;
    onNavigate: (sectionId: string) => void;
}

type LangCode = 'id' | 'en';

export function Navbar({ mode, onToggleMode, activeSection, onNavigate }: NavbarProps) {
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
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.52)] to-transparent">
            <button
                type="button"
                onClick={() => onNavigate('hero')}
                className="font-cinzel text-[14px] sm:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-white cursor-pointer shrink-0"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-2 sm:gap-3.5 md:gap-8">
                <nav className="hidden md:flex items-center md:gap-6 lg:gap-10" aria-label="Navigasi halaman">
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

                <div
                    className="inline-flex items-center rounded-[4px] border border-white/25 overflow-hidden shrink-0"
                    role="group"
                    aria-label="Pilih bahasa"
                >
                    {(['id', 'en'] as const).map((code, idx) => {
                        const isSelected = lang === code;
                        return (
                            <button
                                key={code}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setLang(code)}
                                className={`min-h-[34px] px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                                    idx > 0 ? 'border-l border-white/20' : ''
                                } ${
                                    isSelected
                                        ? 'bg-white/15 text-white'
                                        : 'text-white/60 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {code.toUpperCase()}
                            </button>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={onToggleMode}
                    title={modeLabel}
                    aria-label={modeLabel}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap min-h-[34px] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/85 hover:text-white hover:bg-white/10 border border-white/25 rounded-[4px] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                    <Repeat className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{modeLabel}</span>
                </button>

                <Link
                    href="/login"
                    aria-label={loginLabel}
                    className="inline-flex items-center gap-1.5 sm:gap-2 border border-white/85 rounded-[4px] min-h-[34px] px-2.5 sm:px-4 py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                    <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{loginLabel}</span>
                </Link>
            </div>
        </header>
    );
}
