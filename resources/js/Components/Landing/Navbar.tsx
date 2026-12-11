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

const CLEAR_TOOLTIP_CLASS =
    'pointer-events-none absolute top-[calc(100%+8px)] left-1/2 z-50 -translate-x-1/2 translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150 font-cinzel text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap rounded-[4px] border border-white/30 bg-[rgba(24,18,22,0.88)] px-2.5 py-1 text-white shadow-md hidden sm:block';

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
                className="font-cinzel text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-white cursor-pointer shrink-0"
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
                                className={`font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-opacity duration-200 cursor-pointer whitespace-nowrap ${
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
                                className={`h-9 px-2.5 font-cinzel text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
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
                    aria-label={modeLabel}
                    className="group relative inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/30 text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                    <Repeat className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span role="tooltip" className={CLEAR_TOOLTIP_CLASS}>
                        {modeLabel}
                    </span>
                </button>

                <Link
                    href="/login"
                    aria-label={loginLabel}
                    className="group relative inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/80 text-white hover:bg-white/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                    <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span role="tooltip" className={CLEAR_TOOLTIP_CLASS}>
                        {loginLabel}
                    </span>
                </Link>
            </div>
        </header>
    );
}
