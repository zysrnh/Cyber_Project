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
    revealed: boolean;
    isRevealing?: boolean;
    onRevealComplete?: (cardId: string) => void;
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

const GACHA_SHARDS = [
    { angle: -90, dist: 158, size: 16 },
    { angle: -45, dist: 175, size: 20 },
    { angle: 0, dist: 155, size: 16 },
    { angle: 45, dist: 175, size: 20 },
    { angle: 90, dist: 162, size: 16 },
    { angle: 135, dist: 175, size: 20 },
    { angle: 180, dist: 155, size: 16 },
    { angle: -135, dist: 175, size: 20 },
] as const;

export function FlipCard({
    card,
    mode,
    isCenter,
    flipped,
    revealed,
    isRevealing = false,
    onRevealComplete,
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
    const gachaRef = useRef<HTMLDivElement | null>(null);
    const tiltRef = useRef<HTMLDivElement | null>(null);
    const flipRef = useRef<HTMLDivElement | null>(null);
    const artLayerRef = useRef<HTMLDivElement | null>(null);
    const metaLayerRef = useRef<HTMLDivElement | null>(null);
    const ringRef = useRef<HTMLDivElement | null>(null);
    const flashRef = useRef<HTMLDivElement | null>(null);
    const auraRef = useRef<HTMLDivElement | null>(null);
    const shardsRef = useRef<HTMLDivElement | null>(null);
    const prevGachaDoneRef = useRef(false);
    const isInitialMountRef = useRef(true);
    const onRevealCompleteRef = useRef(onRevealComplete);
    onRevealCompleteRef.current = onRevealComplete;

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

    const showFront = isCenter && flipped;

    // Steady flip angle via GSAP when toggling or leaving center (skipped during active gacha spin)
    useEffect(() => {
        const flipEl = flipRef.current;
        if (!flipEl || isRevealing) return;

        const targetAngle = showFront ? 0 : 180;
        if (isInitialMountRef.current) {
            isInitialMountRef.current = false;
            gsap.set(flipEl, { rotationY: targetAngle });
            return;
        }

        if (prevGachaDoneRef.current && showFront) {
            prevGachaDoneRef.current = false;
            gsap.set(flipEl, { rotationY: 0 });
            return;
        }

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            gsap.set(flipEl, { rotationY: targetAngle });
            return;
        }

        gsap.to(flipEl, {
            rotationY: targetAngle,
            duration: 0.56,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    }, [showFront, isRevealing]);

    // Dramatic RPG gacha summon choreography: charge tremor -> flash/shard burst -> 1.5-turn reveal spin
    useEffect(() => {
        if (!isRevealing) return;

        const gachaEl = gachaRef.current;
        const flipEl = flipRef.current;
        const ringEl = ringRef.current;
        const flashEl = flashRef.current;
        const auraEl = auraRef.current;
        const shardsEl = shardsRef.current;
        if (!gachaEl || !flipEl) return;

        // Level out pointer parallax during the summon sequence
        const setters = settersRef.current;
        if (setters) {
            setters.rotX(0);
            setters.rotY(0);
            setters.liftY(0);
            setters.artX(0);
            setters.artY(0);
            setters.metaX(0);
            setters.metaY(0);
        }

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            prevGachaDoneRef.current = true;
            gsap.set(flipEl, { rotationY: 0 });
            onRevealCompleteRef.current?.(card.id);
            return;
        }

        const shardNodes = shardsEl ? Array.from(shardsEl.children) : [];
        const tl = gsap.timeline({
            onComplete: () => {
                prevGachaDoneRef.current = true;
                gsap.set(flipEl, { rotationY: 0 });
                gsap.set(gachaEl, { x: 0, y: 0, rotationZ: 0, scale: 1 });
                if (auraEl) gsap.set(auraEl, { opacity: 0, scale: 0.9 });
                if (ringEl) gsap.set(ringEl, { opacity: 0, scale: 0.4 });
                if (flashEl) gsap.set(flashEl, { opacity: 0 });
                if (shardNodes.length) gsap.set(shardNodes, { opacity: 0, x: 0, y: 0, scale: 0 });
                onRevealCompleteRef.current?.(card.id);
            },
        });

        // Reset burst VFX layers cleanly before charge
        gsap.set(flipEl, { rotationY: 180 });
        if (auraEl) gsap.set(auraEl, { opacity: 0, scale: 0.85 });
        if (ringEl) gsap.set(ringEl, { opacity: 0, scale: 1.25 });
        if (flashEl) gsap.set(flashEl, { opacity: 0 });

        // Phase 1: Seal tension charge & tremor (0.00s - 0.44s)
        if (auraEl) {
            tl.to(auraEl, { opacity: 0.95, scale: 1.12, duration: 0.42, ease: 'power2.in' }, 0);
        }
        if (ringEl) {
            tl.to(ringEl, { opacity: 0.85, scale: 0.72, duration: 0.42, ease: 'power2.in' }, 0);
        }
        tl.to(gachaEl, { scale: 0.95, y: -6, duration: 0.12, ease: 'power2.out' }, 0)
            .to(gachaEl, { x: -4, rotationZ: -1.8, scale: 1.02, y: -12, duration: 0.06 }, 0.12)
            .to(gachaEl, { x: 4, rotationZ: 1.8, scale: 1.04, duration: 0.06 }, 0.18)
            .to(gachaEl, { x: -5, rotationZ: -2.2, scale: 1.06, y: -16, duration: 0.06 }, 0.24)
            .to(gachaEl, { x: 5, rotationZ: 2.2, duration: 0.06 }, 0.30)
            .to(gachaEl, { x: -3, rotationZ: -1.2, duration: 0.05 }, 0.36)
            .to(gachaEl, { x: 0, rotationZ: 0, scale: 1.09, y: -20, duration: 0.05 }, 0.41);

        // Phase 2: Impact burst flash, expanding shockwave, crystal shards & 1.5-turn reveal spin
        if (flashEl) {
            tl.to(flashEl, { opacity: 0.9, duration: 0.12, ease: 'power2.in' }, 0.38)
                .to(flashEl, { opacity: 0, duration: 0.52, ease: 'power2.out' }, 0.50);
        }

        if (ringEl) {
            tl.fromTo(
                ringEl,
                { scale: 0.55, opacity: 1 },
                { scale: 2.1, opacity: 0, duration: 0.65, ease: 'power2.out' },
                0.44
            );
        }

        if (auraEl) {
            tl.to(auraEl, { opacity: 0, scale: 1.45, duration: 0.72, ease: 'power2.out' }, 0.48);
        }

        if (shardNodes.length) {
            shardNodes.forEach((shard, idx) => {
                const spec = GACHA_SHARDS[idx % GACHA_SHARDS.length];
                const rad = (spec.angle * Math.PI) / 180;
                const tx = Math.cos(rad) * spec.dist;
                const ty = Math.sin(rad) * spec.dist;
                tl.fromTo(
                    shard,
                    { opacity: 0, x: 0, y: 0, scale: 0.2, rotation: spec.angle + 45 },
                    {
                        keyframes: [
                            { opacity: 1, x: tx * 0.45, y: ty * 0.45, scale: 1.15, duration: 0.18, ease: 'power2.out' },
                            { opacity: 0, x: tx, y: ty, scale: 0.35, duration: 0.48, ease: 'power2.out' },
                        ],
                    },
                    0.44
                );
            });
        }

        tl.fromTo(
            flipEl,
            { rotationY: 180 },
            { rotationY: 720, duration: 0.74, ease: 'power3.out' },
            0.44
        );

        tl.to(
            gachaEl,
            { scale: 1, y: 0, duration: 0.68, ease: 'back.out(1.4)' },
            0.54
        );

        return () => {
            tl.kill();
            gsap.set(gachaEl, { x: 0, y: 0, rotationZ: 0, scale: 1 });
            if (auraEl) gsap.set(auraEl, { opacity: 0 });
            if (ringEl) gsap.set(ringEl, { opacity: 0 });
            if (flashEl) gsap.set(flashEl, { opacity: 0 });
            if (shardNodes.length) gsap.set(shardNodes, { opacity: 0, x: 0, y: 0, scale: 0 });
        };
    }, [isRevealing, card.id]);

    const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (isRevealing) return;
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

    const accessibleName = revealed
        ? `${cardName}, ${pickText(card.tier, mode)}`
        : isCenter
          ? mode === 'rpg'
              ? 'Kartu kelas tersegel, tekan untuk membuka segel'
              : 'Kartu tingkatan tersegel, tekan untuk membuka'
          : mode === 'rpg'
            ? 'Kartu kelas tersegel'
            : 'Kartu tingkatan tersegel';

    return (
        <button
            ref={cardRef}
            type="button"
            disabled={isRevealing}
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`landing-perspective [container-type:inline-size] group relative aspect-[5/7] w-[72vw] min-w-[160px] max-w-[300px] sm:w-[250px] md:w-[296px] shrink-0 rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] ${
                isRevealing ? 'cursor-wait' : 'cursor-pointer'
            }`}
            aria-label={accessibleName}
            aria-pressed={revealed ? showFront : undefined}
        >
            {/* Stage VFX Layers for Gacha Reveal (Aura, Shockwave Ring, Angular Shards) */}
            <div
                ref={auraRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 z-0 rounded-[18px] opacity-0"
                style={{
                    background:
                        'radial-gradient(circle, rgba(247,212,117,0.52) 0%, rgba(226,120,47,0.28) 46%, rgba(26,20,46,0) 74%)',
                }}
            />
            <div
                ref={ringRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-40 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--l-gold)] opacity-0"
            />
            <div
                ref={shardsRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
            >
                {GACHA_SHARDS.map((shard, index) => (
                    <svg
                        key={index}
                        viewBox="0 0 24 24"
                        width={shard.size}
                        height={shard.size}
                        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 text-[var(--l-gold)] opacity-0"
                    >
                        <polygon points="12,1 16,12 12,23 8,12" fill="currentColor" />
                    </svg>
                ))}
            </div>

            {/* Gacha Charge/Impact Wrapper */}
            <div ref={gachaRef} className="landing-preserve-3d relative z-10 h-full w-full">
                {/* Interactive 3D Tilt Wrapper (GSAP quickTo) */}
                <div
                    ref={tiltRef}
                    className={`landing-preserve-3d relative h-full w-full rounded-[6px] transition-shadow duration-300 shadow-tavern ${
                        isCenter && !revealed
                            ? 'ring-1 ring-[var(--l-gold)]/45 group-hover:ring-[var(--l-gold)] group-hover:shadow-tavern-glow'
                            : 'group-hover:shadow-tavern-glow'
                    }`}
                >
                    {/* True Double-Sided 3D Flip Wrapper (GSAP controlled) */}
                    <div ref={flipRef} className="landing-preserve-3d relative h-full w-full">
                        {/* BACK FACE (180deg) */}
                        <div
                            className={`landing-backface-hidden absolute inset-0 overflow-hidden rounded-[6px] border bg-tavern-night transition-colors duration-200 ${
                                isCenter && !revealed
                                    ? 'border-[var(--l-amber)]/75 group-hover:border-[var(--l-gold)]'
                                    : 'border-tavern-mauve/65'
                            } ${showFront ? 'pointer-events-none' : 'pointer-events-auto'}`}
                            style={{ transform: 'rotateY(180deg)' }}
                        >
                            <CardBackVector activeSeal={isCenter && !revealed} />
                            <KronosDoubleFrame />

                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                            >
                                <div
                                    className={`flex h-[24cqw] w-[24cqw] items-center justify-center rounded-full border bg-tavern-night transition-transform duration-300 ${
                                        isCenter && !revealed
                                            ? 'border-[var(--l-gold)] ring-2 ring-[var(--l-amber)]/65 group-hover:scale-105'
                                            : 'border-tavern-cream/90 ring-2 ring-tavern-mauve/60'
                                    }`}
                                >
                                    <svg
                                        viewBox="0 0 36 36"
                                        className={`h-[14cqw] w-[14cqw] ${
                                            isCenter && !revealed
                                                ? 'text-[var(--l-gold)]'
                                                : 'text-tavern-cream'
                                        }`}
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

                    {/* Burst impact light flash overlay across card */}
                    <div
                        ref={flashRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-50 rounded-[6px] opacity-0"
                        style={{
                            transform: 'translateZ(48px)',
                            background:
                                'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #F7D475 52%, rgba(240,181,105,0) 100%)',
                        }}
                    />
                </div>
            </div>
        </button>
    );
}

function CardBackVector({ activeSeal = false }: { activeSeal?: boolean }) {
    return (
        <svg
            viewBox="0 0 300 420"
            className={`h-full w-full bg-tavern-night ${
                activeSeal ? 'text-[var(--l-amber)]/80' : 'text-tavern-mauve'
            }`}
            aria-hidden="true"
        >
            <rect width="300" height="420" className="fill-tavern-night" />
            <polygon
                points="150,48 252,210 150,372 48,210"
                className={`fill-tavern-dusk ${
                    activeSeal ? 'stroke-[var(--l-gold)]/70' : 'stroke-tavern-mauve/65'
                }`}
                strokeWidth="1.5"
            />
            <line x1="72" y1="308" x2="228" y2="112" stroke="currentColor" strokeWidth="1.5" />
            <line x1="228" y1="308" x2="72" y2="112" stroke="currentColor" strokeWidth="1.5" />
            <polygon
                points="150,118 206,210 150,302 94,210"
                className={`fill-tavern-night ${
                    activeSeal ? 'stroke-[var(--l-gold)]/85' : 'stroke-tavern-cream/70'
                }`}
                strokeWidth="1.5"
            />
        </svg>
    );
}
