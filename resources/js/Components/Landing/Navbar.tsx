import { Link } from '@inertiajs/react';
import { LogIn, Repeat } from 'lucide-react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface NavbarProps {
    mode: LandingMode;
    onToggleMode: () => void;
    activeSection: string;
    onNavigate: (sectionId: string) => void;
}

export function Navbar({ mode, onToggleMode, activeSection, onNavigate }: NavbarProps) {
    return (
        <header className="fixed top-0 inset-x-0 z-50 h-[72px] px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(36,27,28,0.52)] to-transparent">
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

                <button
                    type="button"
                    onClick={onToggleMode}
                    title={pickText(landingContent.nav.modeToggle, mode)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/85 hover:text-white border border-white/25 rounded-[4px] transition-colors cursor-pointer"
                >
                    <Repeat className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="sm:hidden">{mode === 'rpg' ? 'Normal' : 'RPG'}</span>
                    <span className="hidden sm:inline">{pickText(landingContent.nav.modeToggle, mode)}</span>
                </button>

                <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 sm:gap-2 border border-white rounded-[4px] px-2.5 sm:px-4 py-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                    <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{pickText(landingContent.nav.login, mode)}</span>
                </Link>
            </div>
        </header>
    );
}
