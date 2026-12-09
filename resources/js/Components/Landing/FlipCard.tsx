import { useEffect, useState } from 'react';
import type { ClassCardItem, LandingMode } from '@/Pages/Landing/landingContent';
import { pickText } from '@/Pages/Landing/landingContent';
import {
    findClassByName,
    RANK_STARS,
    type ClassRank,
} from '../../../../src/data/classLines.js';
import { ClassArt } from '../../../../src/components/illustrations/ClassArt';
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

const EXISTING_CARD_STATS: Record<string, CardStats> = {
    warrior: { top: 6, right: 4, bottom: 5, left: 5 },
    knight: { top: 8, right: 2, bottom: 7, left: 6 },
    grandmaster: { top: 9, right: 7, bottom: 8, left: 8 },
};

const UNKNOWN_STATS: CardStats = { top: '?', right: '?', bottom: '?', left: '?' };

export function FlipCard({
    card,
    mode,
    isCenter,
    flipped,
    onClick,
    stats,
    rarity,
}: FlipCardProps) {
    const matchedClass = findClassByName(card.id);
    const resolvedLine = card.lineId ?? matchedClass?.lineId ?? 0;
    const resolvedRank: ClassRank = card.rank ?? matchedClass?.rank ?? 'C';
    const resolvedStats = stats ?? card.stats ?? EXISTING_CARD_STATS[card.id] ?? UNKNOWN_STATS;
    const resolvedRarity = rarity ?? card.stars ?? RANK_STARS[resolvedRank];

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
            className={`landing-perspective [container-type:inline-size] group relative aspect-[5/7] w-[72vw] min-w-[160px] max-w-[300px] sm:w-[250px] md:w-[296px] shrink-0 rounded-[6px] transition-[transform,opacity,filter,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-tavern-glow motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tavern-cream ${
                isCenter
                    ? 'scale-100 opacity-100 z-20'
                    : 'scale-[0.82] opacity-90 brightness-75 z-10 hover:opacity-100'
            }`}
            aria-label={cardName}
        >
            <div
                className="landing-preserve-3d relative h-full w-full rounded-[6px] shadow-tavern transition-transform motion-reduce:transition-none"
                style={{
                    transform: rotateY,
                    transitionDuration: duration,
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
            >
                {shownSide === 'back' ? (
                    <div className="landing-backface-hidden absolute inset-0 overflow-hidden rounded-[6px] border border-tavern-mauve/65 bg-tavern-night">
                        <CardBackVector />
                        <KronosDoubleFrame />

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                        >
                            <div className="flex h-[24cqw] w-[24cqw] items-center justify-center rounded-full border border-tavern-cream/90 bg-tavern-night ring-2 ring-tavern-mauve/60">
                                <svg
                                    viewBox="0 0 36 36"
                                    className="h-[14cqw] w-[14cqw] text-tavern-cream"
                                >
                                    <polygon
                                        points="18,4 28,18 18,32 8,18"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                    />
                                    <circle cx="18" cy="18" r="3" className="fill-tavern-blush" />
                                </svg>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="landing-backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-[6px] border border-tavern-mauve/75 bg-tavern-night">
                        {/* Solid flat-vector background panel inside inner frame */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-[calc(7.5%+8px)] inset-y-[calc(6%+8px)] bg-tavern-dusk/35"
                        />

                        {/* Central pure flat-vector illustration area */}
                        <div className="absolute inset-x-[calc(7.5%+9px)] top-[calc(6%+9px)] bottom-[21%] overflow-hidden">
                            <ClassArt line={resolvedLine} rank={resolvedRank} label={cardName} />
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

function CardBackVector() {
    return (
        <svg viewBox="0 0 300 420" className="h-full w-full bg-tavern-night text-tavern-mauve" aria-hidden="true">
            <rect width="300" height="420" className="fill-tavern-night" />
            <polygon points="150,48 252,210 150,372 48,210" className="fill-tavern-dusk stroke-tavern-mauve/65" strokeWidth="1.5" />
            <line x1="72" y1="308" x2="228" y2="112" stroke="currentColor" strokeWidth="1.5" />
            <line x1="228" y1="308" x2="72" y2="112" stroke="currentColor" strokeWidth="1.5" />
            <polygon
                points="150,118 206,210 150,302 94,210"
                className="fill-tavern-night stroke-tavern-cream/70"
                strokeWidth="1.5"
            />
        </svg>
    );
}
