import { useState } from 'react';
import { Globe, Monitor, Apple, Terminal, Smartphone, Tablet } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FeaturesProps {
    mode: LandingMode;
}

const ROW_1_ICONS = [
    { name: 'Web', Icon: Globe },
    { name: 'Windows', Icon: Monitor },
    { name: 'macOS', Icon: Apple },
    { name: 'Linux', Icon: Terminal },
];

const ROW_2_ICONS = [
    { name: 'iPhone', Icon: Smartphone },
    { name: 'Android', Icon: Smartphone },
    { name: 'iPad', Icon: Tablet },
];

export function Features({ mode }: FeaturesProps) {
    const { ref, inView } = useInView<HTMLElement>(0.22);
    const [missing, setMissing] = useState<Record<string, boolean>>({});

    return (
        <section
            id="features"
            ref={ref}
            className="relative min-h-screen w-full overflow-hidden snap-start flex items-center py-24 px-6 md:px-12"
            style={{
                background:
                    'radial-gradient(ellipse 90% 80% at 68% 50%, var(--l-night-2) 0%, var(--l-night) 72%)',
            }}
        >
            <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                {/* Left 40% (5 cols) */}
                <div className="md:col-span-5 space-y-5">
                    <p
                        className={`text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--l-magenta-light)] transition-all duration-500 ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        {pickText(landingContent.features.eyebrow, mode)}
                    </p>

                    <h2
                        className={`font-cinzel font-semibold uppercase text-white leading-[1.05] tracking-[0.08em] transition-all duration-500 delay-[120ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                        style={{ fontSize: 'clamp(32px, 4.5vw, 56px)' }}
                    >
                        {pickText(landingContent.features.heading, mode)}
                    </h2>

                    <p
                        className={`text-[13px] leading-[1.7] text-[var(--l-text-dim)] max-w-[380px] transition-all duration-500 delay-[240ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        {pickText(landingContent.features.body, mode)}
                    </p>

                    {/* Two neat rows of platform icons */}
                    <div
                        className={`pt-2 space-y-2.5 transition-all duration-500 delay-[360ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {ROW_1_ICONS.map(({ name, Icon }) => (
                                <div
                                    key={name}
                                    className="inline-flex items-center gap-1.5 text-xs text-white/85"
                                >
                                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                                    <span>{name}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {ROW_2_ICONS.map(({ name, Icon }) => (
                                <div
                                    key={name}
                                    className="inline-flex items-center gap-1.5 text-xs text-white/85"
                                >
                                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                                    <span>{name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right 60% (7 cols) — Character + Candles + Lantern */}
                <div
                    className={`md:col-span-7 relative min-h-[360px] md:min-h-[480px] flex items-center justify-center transition-all duration-700 ${
                        inView ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
                    }`}
                >
                    {/* Hanging Lantern (top-right, 2deg sway) */}
                    <div className="landing-lantern-sway absolute -top-6 right-6 md:right-12 z-20 w-16 md:w-20">
                        {!missing.lantern ? (
                            <picture className="block w-full">
                                <img
                                    src="/landing/features-lantern.png"
                                    alt="Lentera gantung"
                                    loading="lazy"
                                    onError={() =>
                                        setMissing((prev) => ({ ...prev, lantern: true }))
                                    }
                                    className="block w-full h-auto"
                                />
                            </picture>
                        ) : (
                            <svg viewBox="0 0 80 130" className="w-full h-auto" aria-hidden="true">
                                <line x1="40" y1="0" x2="40" y2="34" stroke="#766058" strokeWidth="2" />
                                <rect x="24" y="34" width="32" height="58" rx="6" fill="#872408" fillOpacity="0.9" stroke="#F7D475" strokeWidth="1.5" />
                                <ellipse cx="40" cy="63" rx="10" ry="18" fill="#F7D475" fillOpacity="0.85" />
                                <line x1="40" y1="92" x2="40" y2="115" stroke="#F0B569" strokeWidth="2" />
                            </svg>
                        )}
                    </div>

                    {/* Main Character at Table */}
                    <div className="relative z-10 w-full max-w-xl">
                        {!missing.character ? (
                            <picture className="block w-full">
                                <img
                                    src="/landing/features-character.png"
                                    alt="Ilustrasi karakter membaca kartu strategi"
                                    loading="lazy"
                                    onError={() =>
                                        setMissing((prev) => ({ ...prev, character: true }))
                                    }
                                    className="block w-full h-auto object-contain"
                                />
                            </picture>
                        ) : (
                            <FeaturesCharacterFallback />
                        )}
                    </div>

                    {/* Candles & Glowing Floor Cards Overlay */}
                    <div className="landing-candle-glow pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center">
                        {!missing.candles ? (
                            <picture className="block w-full max-w-xl">
                                <img
                                    src="/landing/features-candles.png"
                                    alt="Lilin dan kartu bercahaya"
                                    loading="lazy"
                                    onError={() =>
                                        setMissing((prev) => ({ ...prev, candles: true }))
                                    }
                                    className="block w-full h-auto object-contain"
                                />
                            </picture>
                        ) : (
                            <div className="w-full max-w-lg flex items-end justify-between px-6">
                                <CandleCluster />
                                <div className="flex gap-3 pb-1">
                                    <span className="h-9 w-7 rounded-[3px] border border-[var(--l-gold)] bg-[var(--l-gold)]/25 shadow-[0_0_14px_rgba(232,182,90,0.4)]" />
                                    <span className="h-9 w-7 rounded-[3px] border border-[var(--l-gold)] bg-[var(--l-gold)]/25 shadow-[0_0_14px_rgba(232,182,90,0.4)]" />
                                    <span className="h-9 w-7 rounded-[3px] border border-[var(--l-gold)] bg-[var(--l-gold)]/25 shadow-[0_0_14px_rgba(232,182,90,0.4)]" />
                                </div>
                                <CandleCluster />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function CandleCluster() {
    return (
        <svg viewBox="0 0 60 60" className="w-12 h-12" aria-hidden="true">
            <rect x="12" y="28" width="10" height="28" fill="#FFF8F1" fillOpacity="0.82" />
            <ellipse cx="17" cy="22" rx="4" ry="7" fill="#F7D475" />
            <rect x="30" y="20" width="12" height="36" fill="#FFF8F1" fillOpacity="0.92" />
            <ellipse cx="36" cy="14" rx="4.5" ry="8" fill="#F7D475" />
        </svg>
    );
}

function FeaturesCharacterFallback() {
    return (
        <svg viewBox="0 0 560 400" className="w-full h-auto" aria-hidden="true">
            {/* Shoji back panels (P1 wood + P2 slate) */}
            <rect x="40" y="20" width="480" height="310" fill="#3D3539" stroke="#4A230E" strokeWidth="2" />
            <line x1="200" y1="20" x2="200" y2="330" stroke="#4A230E" strokeWidth="1.5" />
            <line x1="360" y1="20" x2="360" y2="330" stroke="#4A230E" strokeWidth="1.5" />
            <line x1="40" y1="120" x2="520" y2="120" stroke="#4A230E" strokeWidth="1" />
            <line x1="40" y1="220" x2="520" y2="220" stroke="#4A230E" strokeWidth="1" />
            {/* Seated silhouette */}
            <circle cx="280" cy="145" r="34" fill="#241B1C" stroke="#872408" strokeWidth="1.5" />
            <path d="M210,275 Q280,185 350,275 Z" fill="#241B1C" stroke="#872408" strokeWidth="1.5" />
            {/* Card held in hand */}
            <rect x="330" y="185" width="32" height="44" rx="3" fill="#4A230E" stroke="#F7D475" strokeWidth="1.5" />
            {/* Low wooden table (P1 Seal Brown & Drab Dark Brown) */}
            <rect x="130" y="275" width="300" height="16" rx="2" fill="#4A230E" />
            <rect x="160" y="291" width="14" height="45" fill="#403314" />
            <rect x="386" y="291" width="14" height="45" fill="#403314" />
        </svg>
    );
}
