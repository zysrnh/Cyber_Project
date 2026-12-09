import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Repeat } from 'lucide-react';
import { useParallax } from '@/hooks/useParallax';
import { ParallaxLayer } from '@/Components/Landing/ParallaxLayer';
import { Petals } from '@/Components/Landing/Petals';
import { HERO_LAYERS, HeroLayerSvgFallback } from '@/Components/Landing/Hero';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface SceneLayoutProps {
    mode: LandingMode;
    onToggleMode: () => void;
    exiting?: boolean;
    children: React.ReactNode;
}

const MOBILE_LAYER_KEYS = new Set(['sky', 'mountains', 'temple', 'foreground']);

export function SceneLayout({
    mode,
    onToggleMode,
    exiting = false,
    children,
}: SceneLayoutProps) {
    const parallax = useParallax();
    const [missingLayers, setMissingLayers] = useState<Record<string, boolean>>({});
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 767px)');
        const update = () => setIsMobile(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const visibleLayers = isMobile
        ? HERO_LAYERS.filter((layer) => MOBILE_LAYER_KEYS.has(layer.key))
        : HERO_LAYERS;

    const petalCount = isMobile ? 5 : 10;

    return (
        <div
            className={`landing-theme relative min-h-screen w-full overflow-hidden font-sans flex flex-col transition-opacity duration-[250ms] ${
                exiting ? 'opacity-0' : 'scene-fade-in'
            }`}
            style={{
                background:
                    'linear-gradient(180deg, var(--l-sky-top) 0%, var(--l-sky-mid) 48%, var(--l-sky-low) 100%)',
            }}
        >
            {/* Diagonal sunlight from top-left */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 35%, transparent 62%)',
                }}
            />

            {/* Thin horizontal clouds near navbar */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 inset-x-0 h-20 opacity-45"
                style={{
                    background:
                        'radial-gradient(ellipse 40% 45% at 22% 50%, rgba(255,255,255,0.55), transparent 70%), radial-gradient(ellipse 48% 40% at 72% 40%, rgba(255,255,255,0.45), transparent 72%)',
                }}
            />

            {/* Parallax Illustration Layers (mouse-parallax capped at ~10px) */}
            {visibleLayers.map((layer) => (
                <ParallaxLayer
                    key={layer.key}
                    parallax={parallax}
                    scrollFactor={layer.scrollFactor}
                    mouseFactor={layer.mouseFactor * (10 / 14)}
                    className="absolute inset-0"
                >
                    {!missingLayers[layer.key] ? (
                        <picture>
                            <img
                                src={layer.src}
                                alt={layer.alt}
                                loading={layer.eager ? 'eager' : 'lazy'}
                                fetchPriority={layer.highPriority ? 'high' : undefined}
                                onError={() =>
                                    setMissingLayers((prev) => ({ ...prev, [layer.key]: true }))
                                }
                                className="h-full w-full object-cover object-bottom select-none"
                            />
                        </picture>
                    ) : (
                        <HeroLayerSvgFallback layerKey={layer.key} />
                    )}
                </ParallaxLayer>
            ))}

            {/* Drifting sakura petals: 10 desktop, 5 mobile */}
            <Petals count={petalCount} />

            {/* Subtle dark gradient overlay on the right for form contrast */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                    background:
                        'linear-gradient(90deg, rgba(27,20,48,0.08) 0%, rgba(27,20,48,0.25) 100%)',
                }}
            />

            {/* Compact Navbar */}
            <header className="relative z-40 h-[72px] px-6 md:px-12 flex items-center justify-between bg-gradient-to-b from-[rgba(27,20,48,0.42)] to-transparent">
                <Link
                    href="/"
                    className="font-cinzel text-[20px] font-bold uppercase tracking-[0.14em] text-white"
                >
                    {landingContent.brand}
                </Link>

                <div className="flex items-center gap-4 md:gap-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{pickText(landingContent.login.backHome, mode)}</span>
                    </Link>

                    <button
                        type="button"
                        onClick={onToggleMode}
                        title={pickText(landingContent.nav.modeToggle, mode)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/80 hover:text-white border border-white/25 rounded-[4px] transition-colors cursor-pointer"
                    >
                        <Repeat className="h-3 w-3" aria-hidden="true" />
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
