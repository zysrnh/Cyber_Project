import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Fireflies } from './Fireflies';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FinalCtaProps {
    mode: LandingMode;
}

export function FinalCta({ mode }: FinalCtaProps) {
    const [cardError, setCardError] = useState(false);
    const [fgError, setFgError] = useState(false);

    return (
        <section
            id="cta"
            className="relative min-h-[88vh] w-full overflow-hidden snap-start flex items-center py-24 px-6 md:px-12"
            style={{
                background:
                    'linear-gradient(180deg, var(--l-night-2) 0%, var(--l-plum) 56%, var(--l-night) 100%)',
            }}
        >
            <Fireflies />

            <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                {/* Left Column */}
                <div className="md:col-span-5 space-y-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--l-magenta-light)]">
                        {pickText(landingContent.cta.eyebrow, mode)}
                    </p>

                    <h2
                        className="font-cinzel font-semibold uppercase text-white leading-[1.05] tracking-[0.08em]"
                        style={{ fontSize: 'clamp(32px, 4.5vw, 56px)' }}
                    >
                        {pickText(landingContent.cta.heading, mode)}
                    </h2>

                    <p className="text-[13px] leading-[1.7] text-[var(--l-text-dim)] max-w-[380px]">
                        {pickText(landingContent.cta.body, mode)}
                    </p>

                    <div className="pt-2">
                        <Link
                            href="/login"
                            className="inline-flex items-center justify-center bg-[#FFF8F1] text-[var(--l-night)] font-sans text-[11px] font-semibold uppercase tracking-[0.16em] rounded-[8px] px-7 py-3.5 shadow-[0_8px_24px_rgba(36,27,28,0.34)] hover:bg-[#FFF8F1]/90 transition-colors"
                        >
                            {pickText(landingContent.cta.button, mode)}
                        </Link>
                    </div>
                </div>

                {/* Right Column — Floating Fox-Mask Card */}
                <div className="md:col-span-7 flex justify-center">
                    <div className="landing-float-card relative w-64 sm:w-72 md:w-80 aspect-[3/4] rounded-[8px] overflow-hidden border border-[var(--l-gold)]/40 shadow-[0_24px_50px_rgba(0,0,0,0.5)]">
                        {!cardError ? (
                            <picture className="block h-full w-full">
                                <img
                                    src="/landing/cta-card.png"
                                    alt="Kartu edisi khusus"
                                    loading="lazy"
                                    onError={() => setCardError(true)}
                                    className="block h-full w-full object-cover"
                                />
                            </picture>
                        ) : (
                            <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden="true">
                                <rect width="300" height="400" fill="#241B1C" />
                                <rect x="14" y="14" width="272" height="372" rx="6" fill="none" stroke="#872408" strokeWidth="2" />
                                {/* Fox mask silhouette */}
                                <polygon points="150,110 105,155 120,210 150,230 180,210 195,155" fill="#FFF8F1" fillOpacity="0.92" />
                                <polygon points="105,155 95,108 130,130" fill="#872408" />
                                <polygon points="195,155 205,108 170,130" fill="#872408" />
                                <circle cx="134" cy="175" r="4" fill="#241B1C" />
                                <circle cx="166" cy="175" r="4" fill="#241B1C" />
                                {/* Warm lantern */}
                                <rect x="136" y="255" width="28" height="42" rx="6" fill="#E2782F" stroke="#F7D475" strokeWidth="1.5" />
                            </svg>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Night Foreground Silhouette */}
            <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
                style={{
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 38%)',
                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 38%)',
                }}
            >
                {!fgError ? (
                    <picture className="block w-full">
                        <img
                            src="/landing/cta-foreground.png"
                            alt=""
                            loading="lazy"
                            onError={() => setFgError(true)}
                            className="block w-full h-24 md:h-32 object-cover object-bottom"
                        />
                    </picture>
                ) : (
                    <svg
                        viewBox="0 0 1920 120"
                        preserveAspectRatio="none"
                        className="w-full h-20 md:h-28 block"
                        aria-hidden="true"
                    >
                        <path
                            d="M0,120 L0,65 Q240,30 480,82 T960,72 T1440,86 T1920,58 L1920,120 Z"
                            fill="#241B1C"
                        />
                        <circle cx="1680" cy="72" r="5" fill="#F0B569" fillOpacity="0.9" />
                    </svg>
                )}
            </div>
        </section>
    );
}
