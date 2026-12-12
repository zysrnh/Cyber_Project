import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Repeat } from 'lucide-react';
import { useParallax } from '@/hooks/useParallax';
import { ParallaxLayer } from '@/Components/Landing/ParallaxLayer';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface SceneLayoutProps {
    mode: LandingMode;
    onToggleMode: () => void;
    exiting?: boolean;
    children: React.ReactNode;
}

export function SceneLayout({
    mode,
    onToggleMode,
    exiting = false,
    children,
}: SceneLayoutProps) {
    const parallax = useParallax();

    return (
        <div
            className={`landing-theme relative min-h-screen w-full overflow-hidden font-sans flex flex-col bg-[#160e0b] transition-opacity duration-[250ms] ${
                exiting ? 'opacity-0' : 'scene-fade-in'
            }`}
        >
            {/* Tavern Interior Background (Gambar 2) with slight overscan so parallax never exposes borders */}
            <ParallaxLayer
                parallax={parallax}
                scrollFactor={0}
                mouseFactor={0.35}
                className="pointer-events-none absolute -inset-[2%]"
            >
                <img
                    src="/landing/login/tavern-interior.webp"
                    alt="Interior kedai CyberTavern"
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                    className="h-full w-full object-cover object-center select-none"
                />
            </ParallaxLayer>

            {/* Warm lantern glow near ceiling/bar + subtle right-side contrast vignette behind the login card */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                    background:
                        'radial-gradient(ellipse 75% 75% at 36% 48%, rgba(255, 195, 110, 0.08) 0%, transparent 55%), linear-gradient(90deg, rgba(16, 10, 8, 0.14) 0%, rgba(16, 10, 8, 0.34) 55%, rgba(14, 9, 8, 0.56) 100%)',
                }}
            />

            {/* Compact Navbar */}
            <header className="relative z-40 h-[72px] px-4 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(18,11,9,0.72)] to-transparent">
                <Link
                    href="/"
                    className="font-cinzel text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.75)]"
                >
                    {landingContent.brand}
                </Link>

                <div className="flex items-center gap-2.5 sm:gap-5 md:gap-8 shrink-0">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 font-cinzel text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#FFF8F1]/85 hover:text-[#F6E3B0] transition-colors whitespace-nowrap"
                    >
                        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{pickText(landingContent.login.backHome, mode)}</span>
                    </Link>

                    <button
                        type="button"
                        onClick={onToggleMode}
                        title={pickText(landingContent.nav.modeToggle, mode)}
                        className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#F6E3B0]/90 hover:text-white border border-[#D9A85A]/45 rounded-[4px] bg-[#180F0B]/40 transition-colors cursor-pointer whitespace-nowrap"
                    >
                        <Repeat className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{pickText(landingContent.nav.modeToggle, mode)}</span>
                    </button>
                </div>
            </header>

            {/* Right-center slot on desktop, centered with 16px margin on mobile */}
            <main className="relative z-30 flex-1 w-full max-w-7xl mx-auto px-4 md:px-12 py-8 flex items-center justify-center md:justify-end">
                {children}
            </main>
        </div>
    );
}
