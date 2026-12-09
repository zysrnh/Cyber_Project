import { useEffect, useState } from 'react';
import type { ClassCardItem, LandingMode } from '@/Pages/Landing/landingContent';
import { pickText } from '@/Pages/Landing/landingContent';

export interface FlipCardProps {
    card: ClassCardItem;
    mode: LandingMode;
    isCenter: boolean;
    flipped: boolean;
    onClick: () => void;
}

export function FlipCard({ card, mode, isCenter, flipped, onClick }: FlipCardProps) {
    const [frontError, setFrontError] = useState(false);
    const [backError, setBackError] = useState(false);

    // Two-stage 3D flip sequence: 250ms to 90deg -> swap face -> 350ms to 0deg
    const [phase, setPhase] = useState<'idle' | 'closing' | 'opening'>('idle');
    const [shownSide, setShownSide] = useState<'front' | 'back'>(flipped ? 'front' : 'back');

    useEffect(() => {
        const targetSide = flipped ? 'front' : 'back';
        if (targetSide === shownSide) return;

        setPhase('closing');
        const midTimer = window.setTimeout(() => {
            setShownSide(targetSide);
            setPhase('opening');
        }, 250);

        const endTimer = window.setTimeout(() => {
            setPhase('idle');
        }, 600);

        return () => {
            window.clearTimeout(midTimer);
            window.clearTimeout(endTimer);
        };
    }, [flipped, shownSide]);

    const rotateY = phase === 'closing' ? 'rotateY(90deg)' : 'rotateY(0deg)';
    const duration = phase === 'closing' ? '250ms' : '350ms';

    return (
        <button
            type="button"
            onClick={onClick}
            className={`landing-perspective relative aspect-[3/4] w-[72vw] max-w-[300px] sm:w-[250px] md:w-[296px] shrink-0 transition-all duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none ${
                isCenter
                    ? 'scale-100 opacity-100 z-20'
                    : 'scale-[0.82] opacity-90 brightness-75 z-10 hover:opacity-100'
            }`}
            aria-label={pickText(card.name, mode)}
        >
            <div
                className="landing-preserve-3d relative h-full w-full rounded-[8px] shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-transform"
                style={{
                    transform: rotateY,
                    transitionDuration: duration,
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
            >
                {shownSide === 'back' ? (
                    <div className="landing-backface-hidden absolute inset-0 overflow-hidden rounded-[8px] border border-white/20 bg-[var(--l-night)]">
                        {!backError ? (
                            <picture className="block h-full w-full">
                                <img
                                    src="/landing/card-back.png"
                                    alt="Bagian belakang kartu"
                                    loading="lazy"
                                    onError={() => setBackError(true)}
                                    className="block h-full w-full object-cover"
                                />
                            </picture>
                        ) : (
                            <CardBackFallback />
                        )}
                    </div>
                ) : (
                    <div className="landing-backface-hidden absolute inset-0 overflow-hidden rounded-[8px] border border-[var(--l-gold)]/40 bg-[var(--l-night-2)]">
                        {!frontError ? (
                            <picture className="block h-full w-full">
                                <img
                                    src={card.imageFront}
                                    alt={pickText(card.name, mode)}
                                    loading="lazy"
                                    onError={() => setFrontError(true)}
                                    className="block h-full w-full object-cover"
                                />
                            </picture>
                        ) : (
                            <CardFrontFallback card={card} mode={mode} />
                        )}

                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--l-night)] via-[var(--l-night)]/85 to-transparent px-4 pb-4 pt-10 text-center">
                            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--l-magenta-light)]">
                                {pickText(card.tier, mode)}
                            </p>
                            <h3 className="mt-1 font-cinzel text-lg font-semibold uppercase tracking-[0.12em] text-white">
                                {pickText(card.name, mode)}
                            </h3>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-white/75 line-clamp-2">
                                {pickText(card.summary, mode)}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </button>
    );
}

function CardBackFallback() {
    return (
        <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden="true">
            <rect width="300" height="400" fill="#1B1430" />
            <rect
                x="14"
                y="14"
                width="272"
                height="372"
                rx="6"
                fill="none"
                stroke="#8B4263"
                strokeWidth="2"
            />
            <rect
                x="24"
                y="24"
                width="252"
                height="352"
                rx="4"
                fill="none"
                stroke="#63A3B4"
                strokeOpacity="0.45"
                strokeWidth="1"
            />
            {/* Crossed swords motif */}
            <line x1="95" y1="265" x2="205" y2="135" stroke="#92ABB1" strokeWidth="2.5" />
            <line x1="205" y1="265" x2="95" y2="135" stroke="#92ABB1" strokeWidth="2.5" />
            {/* Center gem */}
            <polygon points="150,174 172,200 150,226 128,200" fill="#CC6058" stroke="#E8B65A" strokeWidth="1.5" />
            {/* Corner ornaments */}
            <polygon points="24,24 44,24 24,44" fill="#E8B65A" fillOpacity="0.7" />
            <polygon points="276,24 256,24 276,44" fill="#E8B65A" fillOpacity="0.7" />
            <polygon points="24,376 44,376 24,356" fill="#E8B65A" fillOpacity="0.7" />
            <polygon points="276,376 256,376 276,356" fill="#E8B65A" fillOpacity="0.7" />
        </svg>
    );
}

function CardFrontFallback({ card, mode }: { card: ClassCardItem; mode: LandingMode }) {
    return (
        <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden="true">
            <defs>
                <linearGradient id={`cf-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3A2A55" />
                    <stop offset="65%" stopColor="#2A1F45" />
                    <stop offset="100%" stopColor="#1B1430" />
                </linearGradient>
            </defs>
            <rect width="300" height="400" fill={`url(#cf-${card.id})`} />
            <circle cx="150" cy="145" r="56" fill="#477495" fillOpacity="0.28" stroke="#E8B65A" strokeOpacity="0.45" />
            <polygon
                points="150,104 186,145 150,186 114,145"
                fill="#8B4263"
                fillOpacity="0.7"
                stroke="#E8B65A"
                strokeWidth="1.5"
            />
            <text
                x="150"
                y="232"
                textAnchor="middle"
                fill="#FFFFFF"
                fillOpacity="0.4"
                fontSize="11"
                letterSpacing="3"
            >
                {pickText(card.name, mode)}
            </text>
        </svg>
    );
}
