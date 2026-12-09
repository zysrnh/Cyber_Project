import { useEffect, useRef } from 'react';
import gsap from 'gsap';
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
    const cardName = pickText(card.name, mode);

    const cardRef = useRef<HTMLButtonElement | null>(null);
    const tiltRef = useRef<HTMLDivElement | null>(null);
    const artLayerRef = useRef<HTMLDivElement | null>(null);
    const metaLayerRef = useRef<HTMLDivElement | null>(null);

    const settersRef = useRef<{
        rotX: (value: number) => void;
        rotY: (value: number) => void;
        liftY: (value: number) => void;
        artX: (value: number) => void;
        artY: (value: number) => void;
        metaX: (value: number) => void;
        metaY: (value: number) => void;
    } | null>(null);

    useEffect(() => {
        const tiltEl = tiltRef.current;
        const artEl = artLayerRef.current;
        const metaEl = metaLayerRef.current;
        if (!tiltEl) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            gsap.set(tiltEl, { transformPerspective: 1200, rotationX: 0, rotationY: 0, y: 0 });
            if (artEl) gsap.set(artEl, { x: 0, y: 0 });
            if (metaEl) gsap.set(metaEl, { x: 0, y: 0 });
            return;
        }

        gsap.set(tiltEl, { transformPerspective: 1200, rotationX: 0, rotationY: 0, y: 0 });
        const opts = { duration: 0.45, ease: 'power3.out' };
        settersRef.current = {
            rotX: gsap.quickTo(tiltEl, 'rotationX', opts),
            rotY: gsap.quickTo(tiltEl, 'rotationY', opts),
            liftY: gsap.quickTo(tiltEl, 'y', opts),
            artX: artEl ? gsap.quickTo(artEl, 'x', opts) : () => {},
            artY: artEl ? gsap.quickTo(artEl, 'y', opts) : () => {},
            metaX: metaEl ? gsap.quickTo(metaEl, 'x', opts) : () => {},
            metaY: metaEl ? gsap.quickTo(metaEl, 'y', opts) : () => {},
        };

        return () => {
            settersRef.current = null;
            gsap.killTweensOf([tiltEl, artEl, metaEl].filter(Boolean));
        };
    }, []);

    const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
        const setters = settersRef.current;
        const el = cardRef.current;
        if (!setters || !el) return;

        const rect = el.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        const intensity = isCenter ? 1 : 0.65;

        setters.rotX(-ny * 18 * intensity);
        setters.rotY(nx * 20 * intensity);
        setters.liftY(isCenter ? -6 : -3);

        // Counter-shift inner illustration and forward-shift HUD/stats for layered 3D parallax
        setters.artX(-nx * 14 * intensity);
        setters.artY(-ny * 12 * intensity);
        setters.metaX(nx * 8 * intensity);
        setters.metaY(ny * 8 * intensity);
    };

    const handleMouseLeave = () => {
        const setters = settersRef.current;
        if (!setters) return;
        setters.rotX(0);
        setters.rotY(0);
        setters.liftY(0);
        setters.artX(0);
        setters.artY(0);
        setters.metaX(0);
        setters.metaY(0);
    };

    const showFront = isCenter && flipped;

    return (
        <button
            ref={cardRef}
            type="button"
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="landing-perspective [container-type:inline-size] group relative aspect-[5/7] w-[72vw] min-w-[160px] max-w-[300px] sm:w-[250px] md:w-[296px] shrink-0 rounded-[6px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tavern-cream"
            aria-label={cardName}
            aria-pressed={showFront}
        >
            {/* Interactive 3D Tilt Wrapper (GSAP quickTo) */}
            <div
                ref={tiltRef}
                className="landing-preserve-3d relative h-full w-full rounded-[6px] transition-shadow duration-300 group-hover:shadow-tavern-glow shadow-tavern"
            >
                {/* True Double-Sided 3D Flip Wrapper (no timers, no 90deg freeze bug) */}
                <div
                    className="landing-preserve-3d relative h-full w-full transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                        transform: showFront ? 'rotateY(0deg)' : 'rotateY(180deg)',
                    }}
                >
                    {/* BACK FACE (180deg) */}
                    <div
                        className={`landing-backface-hidden absolute inset-0 overflow-hidden rounded-[6px] border border-tavern-mauve/65 bg-tavern-night ${
                            showFront ? 'pointer-events-none' : 'pointer-events-auto'
                        }`}
                        style={{ transform: 'rotateY(180deg)' }}
                    >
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

                    {/* FRONT FACE (0deg) — Layered Z-depth parallax */}
                    <div
                        className={`landing-backface-hidden landing-preserve-3d absolute inset-0 flex flex-col rounded-[6px] border border-tavern-mauve/75 bg-tavern-night ${
                            showFront ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                        style={{ transform: 'rotateY(0deg)' }}
                    >
                        {/* Deep layer: flat background panel inside inner frame */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-[calc(7.5%+8px)] inset-y-[calc(6%+8px)] bg-tavern-dusk/35"
                            style={{ transform: 'translateZ(2px)' }}
                        />

                        {/* Mid layer: Clipped pure flat-vector illustration with pointer parallax */}
                        <div
                            className="pointer-events-none absolute inset-x-[calc(7.5%+9px)] top-[calc(6%+9px)] bottom-[21%] overflow-hidden"
                            style={{ transform: 'translateZ(16px)' }}
                        >
                            <div ref={artLayerRef} className="h-full w-full will-change-transform">
                                <ClassArt line={resolvedLine} rank={resolvedRank} label={cardName} />
                            </div>
                        </div>

                        {/* Frame layer */}
                        <div
                            className="pointer-events-none absolute inset-0 landing-preserve-3d"
                            style={{ transform: 'translateZ(28px)' }}
                        >
                            <KronosDoubleFrame />
                        </div>

                        {/* Foreground HUD layer: 4 stat orbs + emblem + name + stars */}
                        <div
                            ref={metaLayerRef}
                            className="pointer-events-none absolute inset-0 flex flex-col landing-preserve-3d will-change-transform"
                            style={{ transform: 'translateZ(42px)' }}
                        >
                            <StatOrb side="top" value={resolvedStats.top} />
                            <StatOrb side="right" value={resolvedStats.right} />
                            <StatOrb side="bottom" value={resolvedStats.bottom} />
                            <StatOrb side="left" value={resolvedStats.left} />

                            <KronosBottomMeta name={cardName} rarity={resolvedRarity} />
                        </div>
                    </div>
                </div>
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
