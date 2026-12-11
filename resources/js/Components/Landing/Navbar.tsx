import { useId } from 'react';
import { LogIn, Repeat } from 'lucide-react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';
import { WoodButton } from './WoodButton';

export interface NavbarProps {
    mode: LandingMode;
    onToggleMode: () => void;
    activeSection: string;
    onNavigate: (sectionId: string) => void;
}

export function Navbar({ mode, onToggleMode, activeSection, onNavigate }: NavbarProps) {
    const goldGradientId = useId();
    const modeLabel = pickText(landingContent.nav.modeToggle, mode);
    const loginLabel = pickText(landingContent.nav.login, mode);

    return (
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.52)] to-transparent">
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
                className="font-cinzel text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-white cursor-pointer shrink-0"
            >
                {landingContent.brand}
            </button>

            <div className="flex items-center gap-2 sm:gap-4 md:gap-10">
                <nav className="hidden md:flex items-center gap-10" aria-label="Navigasi halaman">
                    {landingContent.nav.links.map((item) => {
                        const isActive = activeSection === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className={`font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity duration-200 cursor-pointer ${
                                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                                }`}
                            >
                                {pickText(item.label, mode)}
                            </button>
                        );
                    })}
                </nav>

                <WoodButton
                    variant="secondary"
                    onClick={onToggleMode}
                    title={modeLabel}
                    aria-label={modeLabel}
                    className="wood-btn--icon-mobile"
                >
                    <Repeat
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ stroke: `url(#${goldGradientId})` }}
                        aria-hidden="true"
                    />
                    <span className="hidden sm:inline">{modeLabel}</span>
                </WoodButton>

                <WoodButton variant="secondary" href="/login" className="hidden sm:inline-flex shrink-0">
                    <LogIn
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ stroke: `url(#${goldGradientId})` }}
                        aria-hidden="true"
                    />
                    <span>{loginLabel}</span>
                </WoodButton>

                <WoodButton
                    variant="icon"
                    icon="login"
                    href="/login"
                    aria-label={loginLabel}
                    className="inline-flex sm:hidden"
                />
            </div>
        </header>
    );
}
