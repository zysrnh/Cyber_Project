import { useState } from 'react';
import { Link } from '@inertiajs/react';
import type { ParallaxState } from '@/hooks/useParallax';
import { ParallaxLayer } from './ParallaxLayer';
import { Petals } from './Petals';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface HeroProps {
    mode: LandingMode;
    parallax: ParallaxState;
}

interface LayerAssetConfig {
    key: string;
    src: string;
    alt: string;
    scrollFactor: number;
    mouseFactor: number;
    eager?: boolean;
    highPriority?: boolean;
}

const HERO_LAYERS: LayerAssetConfig[] = [
    {
        key: 'sky',
        src: '/landing/hero-sky.png',
        alt: 'Langit senja',
        scrollFactor: 0.05,
        mouseFactor: 0.15,
        eager: true,
        highPriority: true,
    },
    {
        key: 'mountains',
        src: '/landing/hero-mountains.png',
        alt: 'Pegunungan salju',
        scrollFactor: 0.1,
        mouseFactor: 0.25,
        eager: true,
    },
    {
        key: 'forest',
        src: '/landing/hero-forest.png',
        alt: 'Hutan cemara berkabut',
        scrollFactor: 0.16,
        mouseFactor: 0.4,
        eager: true,
    },
    {
        key: 'temple',
        src: '/landing/hero-temple.png',
        alt: 'Kuil pagoda di bukit',
        scrollFactor: 0.21,
        mouseFactor: 0.55,
        eager: true,
    },
    {
        key: 'bridge',
        src: '/landing/hero-bridge.png',
        alt: 'Jembatan lengkung kayu',
        scrollFactor: 0.26,
        mouseFactor: 0.7,
        eager: true,
    },
    {
        key: 'cranes',
        src: '/landing/hero-cranes.png',
        alt: 'Dua bangau putih di kolam',
        scrollFactor: 0.3,
        mouseFactor: 0.85,
        eager: true,
    },
    {
        key: 'foreground',
        src: '/landing/hero-foreground.png',
        alt: 'Batu dan lentera depan',
        scrollFactor: 0.35,
        mouseFactor: 1,
        eager: true,
    },
];

export function Hero({ mode, parallax }: HeroProps) {
    const [missingLayers, setMissingLayers] = useState<Record<string, boolean>>({});

    const scrollProgress = parallax.reducedMotion
        ? 0
        : Math.min(1, Math.max(0, parallax.scrollY / 680));

    const textTranslateY = parallax.reducedMotion ? 0 : Math.min(90, parallax.scrollY * 0.28);
    const textOpacity = Math.max(0, 1 - scrollProgress * 1.25);

    return (
        <section
            id="hero"
            className="relative min-h-screen w-full overflow-hidden snap-start flex items-center"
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

            {/* 7 Parallax Illustration Layers */}
            {HERO_LAYERS.map((layer) => (
                <ParallaxLayer
                    key={layer.key}
                    parallax={parallax}
                    scrollFactor={layer.scrollFactor}
                    mouseFactor={layer.mouseFactor}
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

            {/* 14 drifting sakura petals */}
            <Petals />

            {/* Darkening veil when scrolling out toward --l-night */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-150"
                style={{
                    backgroundColor: 'var(--l-night)',
                    opacity: scrollProgress * 0.65,
                }}
            />

            {/* Hero Text Column (right-center ~38% on desktop) */}
            <div className="relative z-30 w-full max-w-7xl mx-auto px-6 md:px-12 pt-16 flex justify-center md:justify-end">
                <div
                    className="w-full md:w-[38%] text-center flex flex-col items-center"
                    style={{
                        transform: `translate3d(0, ${-textTranslateY}px, 0)`,
                        opacity: textOpacity,
                    }}
                >
                    <div className="relative inline-flex items-center justify-center px-6 py-3">
                        {/* Irregular tilted red stamp SVG */}
                        <svg
                            viewBox="0 0 260 120"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 w-full h-full -rotate-6 opacity-[0.55]"
                        >
                            <polygon
                                points="12,14 248,6 254,108 6,114"
                                fill="var(--l-stamp)"
                            />
                        </svg>
                        <h1
                            className="relative font-cinzel font-bold uppercase text-white tracking-[0.12em] leading-none"
                            style={{
                                fontSize: 'clamp(56px, 9vw, 120px)',
                                textShadow: '0 4px 24px rgba(27, 20, 48, 0.35)',
                            }}
                        >
                            {landingContent.hero.title}
                        </h1>
                    </div>

                    <p className="mt-3 font-cormorant italic text-[18px] tracking-[0.2em] text-white/95">
                        {pickText(landingContent.hero.subtitle, mode)}
                    </p>

                    <Link
                        href="/login"
                        className="mt-7 inline-flex items-center justify-center bg-white text-[var(--l-night)] font-sans text-[11px] font-semibold uppercase tracking-[0.16em] rounded-[8px] px-7 py-3.5 shadow-[0_8px_24px_rgba(27,20,48,0.28)] hover:bg-white/90 transition-colors"
                    >
                        {pickText(landingContent.hero.cta, mode)}
                    </Link>

                    <p className="mt-3 text-[10px] tracking-[0.08em] text-white/60">
                        {pickText(landingContent.hero.caption, mode)}
                    </p>
                </div>
            </div>
        </section>
    );
}

function HeroLayerSvgFallback({ layerKey }: { layerKey: string }) {
    switch (layerKey) {
        case 'sky':
            return null;
        case 'mountains':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <polygon points="180,900 620,460 1040,900" fill="#B59BC2" fillOpacity="0.55" />
                    <polygon points="620,460 720,565 610,550 560,590" fill="#FAFDFE" fillOpacity="0.45" />
                    <polygon points="740,920 1240,390 1740,920" fill="#9E8BB8" fillOpacity="0.6" />
                    <polygon points="1240,390 1350,505 1235,485 1170,530" fill="#FAFDFE" fillOpacity="0.5" />
                </svg>
            );
        case 'forest':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <path
                        d="M0,1080 L0,760 L120,700 L240,770 L360,690 L480,760 L640,730 L820,780 L1020,740 L1200,775 L1400,710 L1580,765 L1760,705 L1920,750 L1920,1080 Z"
                        fill="#51395B"
                        fillOpacity="0.52"
                    />
                </svg>
            );
        case 'temple':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    {/* Left hill + pagoda silhouette */}
                    <path d="M0,1080 L0,690 Q240,650 470,830 L640,1080 Z" fill="#3A2A55" fillOpacity="0.88" />
                    <rect x="210" y="540" width="90" height="145" fill="#2A1F45" />
                    <polygon points="180,545 255,500 330,545" fill="#477495" />
                    <polygon points="195,505 255,465 315,505" fill="#477495" />
                    <rect x="242" y="610" width="26" height="45" fill="#E8B65A" fillOpacity="0.85" />
                    <circle cx="335" cy="575" r="7" fill="#E8B65A" fillOpacity="0.9" />
                </svg>
            );
        case 'bridge':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    {/* Pond + wooden arch bridge */}
                    <ellipse cx="980" cy="960" rx="520" ry="70" fill="#477495" fillOpacity="0.35" />
                    <path
                        d="M680,910 Q960,835 1240,910 L1240,930 Q960,858 680,930 Z"
                        fill="#51395B"
                        fillOpacity="0.9"
                    />
                </svg>
            );
        case 'cranes':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <ellipse cx="860" cy="952" rx="14" ry="8" fill="#FFFFFF" fillOpacity="0.85" />
                    <path d="M866,948 L874,926 L882,928" stroke="#FFFFFF" strokeWidth="3" fill="none" />
                    <ellipse cx="920" cy="962" rx="12" ry="7" fill="#FFFFFF" fillOpacity="0.8" />
                    <path d="M914,958 L906,938 L899,940" stroke="#FFFFFF" strokeWidth="2.5" fill="none" />
                </svg>
            );
        case 'foreground':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <path d="M0,1080 L0,900 Q180,870 360,960 L540,1080 Z" fill="#1B1430" />
                    <path d="M1920,1080 L1920,870 Q1710,850 1520,970 L1380,1080 Z" fill="#1B1430" />
                    {/* Stone lantern on right */}
                    <rect x="1690" y="835" width="26" height="55" fill="#2A1F45" />
                    <rect x="1684" y="810" width="38" height="28" fill="#2A1F45" />
                    <rect x="1694" y="817" width="18" height="14" fill="#E8B65A" fillOpacity="0.9" />
                    <polygon points="1674,810 1703,790 1732,810" fill="#1B1430" />
                </svg>
            );
        default:
            return null;
    }
}
