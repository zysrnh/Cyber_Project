import { useEffect, useState } from 'react';
import type { ClassCardItem, LandingMode } from '@/Pages/Landing/landingContent';
import { pickText } from '@/Pages/Landing/landingContent';
import {
    CardStats,
    KronosBottomMeta,
    KronosDoubleFrame,
    StatOrb,
} from './KronosCardFrame';

export interface FlipCardProps {
    card: ClassCardItem;
    mode: LandingMode;
    isCenter: boolean;
    flipped: boolean;
    onClick: () => void;
    stats?: CardStats;
    rarity?: 1 | 2 | 3 | 4;
}

const DEFAULT_CARD_META: Record<string, { stats: CardStats; rarity: 1 | 2 | 3 | 4 }> = {
    warrior: { stats: { top: 6, right: 4, bottom: 5, left: 5 }, rarity: 2 },
    knight: { stats: { top: 8, right: 2, bottom: 7, left: 6 }, rarity: 3 },
    grandmaster: { stats: { top: 9, right: 7, bottom: 8, left: 8 }, rarity: 4 },
};

export function FlipCard({
    card,
    mode,
    isCenter,
    flipped,
    onClick,
    stats,
    rarity,
}: FlipCardProps) {
    const [frontError, setFrontError] = useState(false);
    const [backError, setBackError] = useState(false);

    const fallbackMeta = DEFAULT_CARD_META[card.id] ?? {
        stats: { top: 8, right: 2, bottom: 7, left: 6 },
        rarity: 3 as const,
    };
    const resolvedStats = stats ?? fallbackMeta.stats;
    const resolvedRarity = rarity ?? fallbackMeta.rarity;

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
    const cardName = pickText(card.name, mode);

    return (
        <button
            type="button"
            onClick={onClick}
            className={`landing-perspective [container-type:inline-size] group relative aspect-[5/7] w-[72vw] min-w-[160px] max-w-[300px] sm:w-[250px] md:w-[296px] shrink-0 rounded-[6px] transition-[transform,opacity,filter,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-kronos-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-kronos-cream ${
                isCenter
                    ? 'scale-100 opacity-100 z-20'
                    : 'scale-[0.82] opacity-90 brightness-75 z-10 hover:opacity-100'
            }`}
            aria-label={cardName}
        >
            <div
                className="landing-preserve-3d relative h-full w-full rounded-[6px] shadow-kronos transition-transform motion-reduce:transition-none"
                style={{
                    transform: rotateY,
                    transitionDuration: duration,
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
            >
                {shownSide === 'back' ? (
                    <div className="landing-backface-hidden absolute inset-0 overflow-hidden rounded-[6px] border border-kronos-olive/60 bg-gradient-to-b from-kronos-slate/90 via-kronos-black to-kronos-black">
                        {!backError ? (
                            <picture className="block h-full w-full">
                                <img
                                    src="/landing/card-back.png"
                                    alt={`Sisi belakang kartu ${cardName}`}
                                    loading="lazy"
                                    onError={() => setBackError(true)}
                                    className="block h-full w-full object-cover opacity-35 grayscale sepia-[0.55] contrast-125"
                                />
                            </picture>
                        ) : (
                            <CardBackFallback />
                        )}

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-kronos-black/35 via-transparent to-kronos-black/80"
                        />

                        <KronosDoubleFrame />

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                        >
                            <div className="flex h-[24cqw] w-[24cqw] items-center justify-center rounded-full border border-kronos-cream/85 bg-kronos-black/90 ring-2 ring-kronos-olive/50">
                                <svg
                                    viewBox="0 0 36 36"
                                    className="h-[14cqw] w-[14cqw] text-kronos-cream"
                                >
                                    <polygon
                                        points="18,4 28,18 18,32 8,18"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    />
                                    <circle cx="18" cy="18" r="3" fill="currentColor" />
                                </svg>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="landing-backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-[6px] border border-kronos-olive/70 bg-gradient-to-b from-kronos-slate/90 via-kronos-black to-kronos-black">
                        {/* Central illustration area with soft cream glow behind character */}
                        <div className="absolute inset-x-[calc(7.5%+9px)] top-[calc(6%+9px)] bottom-[21%] overflow-hidden rounded-[2px] bg-kronos-black">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-[42%] h-[58cqw] w-[58cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-kronos-cream/25 blur-2xl"
                            />

                            {!frontError ? (
                                <picture className="relative z-10 block h-full w-full">
                                    <img
                                        src={card.imageFront}
                                        alt={`Ilustrasi karakter ${cardName}`}
                                        loading="lazy"
                                        onError={() => setFrontError(true)}
                                        className="block h-full w-full object-cover object-top grayscale sepia-[0.55] contrast-125 brightness-95"
                                    />
                                </picture>
                            ) : (
                                <CardFrontFallback card={card} mode={mode} />
                            )}

                            {/* Bottom vignette into the dark name panel */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 bg-gradient-to-t from-kronos-black via-kronos-black/65 to-transparent"
                            />
                        </div>

                        <KronosDoubleFrame />

                        {/* 4 stat circles overlapping each frame side */}
                        <StatOrb side="top" value={resolvedStats.top} />
                        <StatOrb side="right" value={resolvedStats.right} />
                        <StatOrb side="bottom" value={resolvedStats.bottom} />
                        <StatOrb side="left" value={resolvedStats.left} />

                        {/* Bottom crest, wide-tracked name panel, and 4-star rarity strip */}
                        <KronosBottomMeta name={cardName} rarity={resolvedRarity} />
                    </div>
                )}
            </div>
        </button>
    );
}

function CardBackFallback() {
    return (
        <svg viewBox="0 0 300 420" className="h-full w-full bg-kronos-black text-kronos-olive" aria-hidden="true">
            <rect width="300" height="420" className="fill-kronos-black" />
            <line x1="95" y1="280" x2="205" y2="140" stroke="currentColor" strokeWidth="2" />
            <line x1="205" y1="280" x2="95" y2="140" stroke="currentColor" strokeWidth="2" />
            <polygon
                points="150,180 174,210 150,240 126,210"
                className="fill-kronos-slate stroke-kronos-cream"
                strokeWidth="1.5"
            />
        </svg>
    );
}

function CardFrontFallback({ card, mode }: { card: ClassCardItem; mode: LandingMode }) {
    return (
        <svg viewBox="0 0 300 320" className="h-full w-full text-kronos-cream" aria-hidden="true">
            <rect width="300" height="320" className="fill-kronos-black" />
            <circle
                cx="150"
                cy="140"
                r="58"
                className="fill-kronos-slate/70 stroke-kronos-olive"
                strokeWidth="1.5"
            />
            <polygon
                points="150,96 186,140 150,184 114,140"
                className="fill-kronos-olive/35 stroke-kronos-cream"
                strokeWidth="1.8"
            />
            <text
                x="150"
                y="228"
                textAnchor="middle"
                className="fill-kronos-cream/55 text-[11px]"
                letterSpacing="3"
            >
                {pickText(card.name, mode)}
            </text>
        </svg>
    );
}
