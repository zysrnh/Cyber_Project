import { type CSSProperties, useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ClassCardItem, LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import { landingContent, pickText } from '@/Pages/Landing/landingContent';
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
    lang?: LandingLang;
    isCenter: boolean;
    isVisible?: boolean;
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

interface FretworkSegment {
    grow: number;
    filled: boolean;
}

const FRETWORK_CORNERS = [
    { key: 'tl', positionClass: 'top-0 left-0', transform: undefined },
    { key: 'tr', positionClass: 'top-0 right-0', transform: 'scaleX(-1)' },
    { key: 'bl', positionClass: 'bottom-0 left-0', transform: 'scaleY(-1)' },
    { key: 'br', positionClass: 'bottom-0 right-0', transform: 'scale(-1, -1)' },
] as const;

const FRETWORK_HORIZONTAL_SEGMENTS: readonly FretworkSegment[] = [
    { grow: 14, filled: true },
    { grow: 5, filled: false },
    { grow: 62, filled: true },
    { grow: 5, filled: false },
    { grow: 14, filled: true },
];

const FRETWORK_VERTICAL_SEGMENTS: readonly FretworkSegment[] = [
    { grow: 9, filled: true },
    { grow: 2.5, filled: false },
    { grow: 15, filled: true },
    { grow: 5.5, filled: false },
    { grow: 36, filled: true },
    { grow: 5.5, filled: false },
    { grow: 15, filled: true },
    { grow: 2.5, filled: false },
    { grow: 9, filled: true },
];

/**
 * Renders the 4 non-distorting stepped meander corner fretworks and segmented
 * edge lines in warm metallic gold for the foreground parallax overlay.
 */
function FretworkFrameOverlay() {
    const edgeTracks: readonly {
        key: string;
        axis: 'x' | 'y';
        positionStyle: CSSProperties;
        segments: readonly FretworkSegment[];
    }[] = [
        {
            key: 'top',
            axis: 'x',
            positionStyle: { top: '2.5px', left: '19px', right: '19px', height: '1.25px' },
            segments: FRETWORK_HORIZONTAL_SEGMENTS,
        },
        {
            key: 'bottom',
            axis: 'x',
            positionStyle: { bottom: '2.5px', left: '19px', right: '19px', height: '1.25px' },
            segments: FRETWORK_HORIZONTAL_SEGMENTS,
        },
        {
            key: 'left',
            axis: 'y',
            positionStyle: { left: '2.5px', top: '19px', bottom: '19px', width: '1.25px' },
            segments: FRETWORK_VERTICAL_SEGMENTS,
        },
        {
            key: 'right',
            axis: 'y',
            positionStyle: { right: '2.5px', top: '19px', bottom: '19px', width: '1.25px' },
            segments: FRETWORK_VERTICAL_SEGMENTS,
        },
    ];

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px]"
        >
            {FRETWORK_CORNERS.map((corner) => (
                <svg
                    key={corner.key}
                    viewBox="0 0 22 22"
                    fill="none"
                    className={`absolute h-[16px] w-[16px] ${corner.positionClass}`}
                    style={corner.transform ? { transform: corner.transform } : undefined}
                >
                    <rect
                        x="1.2"
                        y="1.2"
                        width="6.2"
                        height="6.2"
                        stroke="currentColor"
                        strokeWidth={1.35}
                        strokeLinejoin="miter"
                    />
                    <rect
                        x="3.55"
                        y="3.55"
                        width="1.5"
                        height="1.5"
                        fill="currentColor"
                        opacity="0.75"
                    />
                    <path
                        d="M 16.2 5.8 V 11.2 H 20.8 V 1.2 H 11.2 V 11.2 H 1.2 V 20.8 H 11.2 V 16.2 H 5.8"
                        stroke="currentColor"
                        strokeWidth={1.35}
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                    />
                </svg>
            ))}

            {edgeTracks.map((track) => (
                <div
                    key={track.key}
                    className={`absolute flex ${track.axis === 'x' ? 'flex-row' : 'flex-col'}`}
                    style={track.positionStyle}
                >
                    {track.segments.map((segment, index) => (
                        <span
                            key={`${track.key}-${index}`}
                            className={track.axis === 'x' ? 'h-full' : 'w-full'}
                            style={{
                                flexGrow: segment.grow,
                                flexBasis: 0,
                                background: segment.filled
                                    ? track.axis === 'x'
                                        ? 'linear-gradient(90deg, rgba(200,155,84,0.85), currentColor, rgba(200,155,84,0.85))'
                                        : 'linear-gradient(180deg, rgba(200,155,84,0.85), currentColor, rgba(200,155,84,0.85))'
                                    : undefined,
                            }}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}

/**
 * Idle diagonal sheen sweep + cursor-tracking radial gold glint overlay for card fronts.
 */
function CardFoilOverlay({
    showSheen,
    zOffset,
}: {
    showSheen: boolean;
    zOffset: number;
}) {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] overflow-hidden rounded-[5px]"
            style={{ transform: `translateZ(${zOffset}px)` }}
        >
            {showSheen && (
                <div
                    className="landing-card-sheen absolute -inset-y-6 left-0 w-1/2 opacity-0"
                    style={{
                        background:
                            'linear-gradient(90deg, rgba(250,240,222,0) 0%, rgba(250,240,222,0.22) 50%, rgba(250,240,222,0) 100%)',
                    }}
                />
            )}
            <div
                className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background:
                        'radial-gradient(circle 190px at var(--glint-x, 50%) var(--glint-y, 40%), rgba(247,212,117,0.18) 0%, rgba(226,120,47,0.06) 45%, transparent 72%)',
                }}
            />
        </div>
    );
}

export function FlipCard({
    card,
    mode,
    lang = 'id',
    isCenter,
    isVisible = true,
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
    const cardName = pickText(card.name, mode, lang);

    const cardRef = useRef<HTMLButtonElement | null>(null);
    const idleRef = useRef<HTMLDivElement | null>(null);
    const gachaRef = useRef<HTMLDivElement | null>(null);
    const tiltRef = useRef<HTMLDivElement | null>(null);
    const flipRef = useRef<HTMLDivElement | null>(null);
    const bgLayerRef = useRef<HTMLDivElement | null>(null);
    const artLayerRef = useRef<HTMLDivElement | null>(null);
    const metaLayerRef = useRef<HTMLDivElement | null>(null);
    const backBgRef = useRef<HTMLDivElement | null>(null);
    const backRaysRef = useRef<HTMLDivElement | null>(null);
    const backRingRef = useRef<HTMLDivElement | null>(null);
    const backStarRef = useRef<HTMLDivElement | null>(null);
    const backFrameRef = useRef<HTMLDivElement | null>(null);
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
        bgX: (value: number) => void;
        bgY: (value: number) => void;
        artX: (value: number) => void;
        artY: (value: number) => void;
        metaX: (value: number) => void;
        metaY: (value: number) => void;
        backBgX: (value: number) => void;
        backBgY: (value: number) => void;
        backRaysX: (value: number) => void;
        backRaysY: (value: number) => void;
        backRingX: (value: number) => void;
        backRingY: (value: number) => void;
        backStarX: (value: number) => void;
        backStarY: (value: number) => void;
        backFrameX: (value: number) => void;
        backFrameY: (value: number) => void;
    } | null>(null);

    useEffect(() => {
        const tiltEl = tiltRef.current;
        const bgEl = bgLayerRef.current;
        const artEl = artLayerRef.current;
        const metaEl = metaLayerRef.current;
        const backBgEl = backBgRef.current;
        const backRaysEl = backRaysRef.current;
        const backRingEl = backRingRef.current;
        const backStarEl = backStarRef.current;
        const backFrameEl = backFrameRef.current;
        if (!tiltEl) return;

        const backEls = [backBgEl, backRaysEl, backRingEl, backStarEl, backFrameEl];
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            gsap.set(tiltEl, { transformPerspective: 1200, rotationX: 0, rotationY: 0, y: 0 });
            [bgEl, artEl, metaEl, ...backEls].forEach((el) => {
                if (el) gsap.set(el, { x: 0, y: 0 });
            });
            return;
        }

        gsap.set(tiltEl, { transformPerspective: 1200, rotationX: 0, rotationY: 0, y: 0 });
        const opts = { duration: 0.45, ease: 'power3.out' };
        settersRef.current = {
            rotX: gsap.quickTo(tiltEl, 'rotationX', opts),
            rotY: gsap.quickTo(tiltEl, 'rotationY', opts),
            liftY: gsap.quickTo(tiltEl, 'y', opts),
            bgX: bgEl ? gsap.quickTo(bgEl, 'x', opts) : () => {},
            bgY: bgEl ? gsap.quickTo(bgEl, 'y', opts) : () => {},
            artX: artEl ? gsap.quickTo(artEl, 'x', opts) : () => {},
            artY: artEl ? gsap.quickTo(artEl, 'y', opts) : () => {},
            metaX: metaEl ? gsap.quickTo(metaEl, 'x', opts) : () => {},
            metaY: metaEl ? gsap.quickTo(metaEl, 'y', opts) : () => {},
            backBgX: backBgEl ? gsap.quickTo(backBgEl, 'x', opts) : () => {},
            backBgY: backBgEl ? gsap.quickTo(backBgEl, 'y', opts) : () => {},
            backRaysX: backRaysEl ? gsap.quickTo(backRaysEl, 'x', opts) : () => {},
            backRaysY: backRaysEl ? gsap.quickTo(backRaysEl, 'y', opts) : () => {},
            backRingX: backRingEl ? gsap.quickTo(backRingEl, 'x', opts) : () => {},
            backRingY: backRingEl ? gsap.quickTo(backRingEl, 'y', opts) : () => {},
            backStarX: backStarEl ? gsap.quickTo(backStarEl, 'x', opts) : () => {},
            backStarY: backStarEl ? gsap.quickTo(backStarEl, 'y', opts) : () => {},
            backFrameX: backFrameEl ? gsap.quickTo(backFrameEl, 'x', opts) : () => {},
            backFrameY: backFrameEl ? gsap.quickTo(backFrameEl, 'y', opts) : () => {},
        };

        return () => {
            settersRef.current = null;
            gsap.killTweensOf([tiltEl, bgEl, artEl, metaEl, ...backEls].filter(Boolean));
        };
    }, []);

    const isLocked = Boolean(card.locked);
    const hasLayeredArt = Boolean(card.imageBg && card.imageChar && card.imageFrame);
    const hasArtwork = Boolean(card.imageFront);
    const showFront = isLocked || (isCenter && flipped);

    // Gentle staggered RPG idle levitation, 3D breathing sway, and active seal aura
    useEffect(() => {
        const idleEl = idleRef.current;
        const auraEl = auraRef.current;
        if (!idleEl) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced || isRevealing || !isVisible) {
            gsap.killTweensOf(idleEl);
            gsap.set(idleEl, { transformPerspective: 1200, y: 0, rotationX: 0, rotationY: 0 });
            if ((reduced || !isVisible) && auraEl) gsap.set(auraEl, { opacity: 0, scale: 0.9 });
            return;
        }

        const phaseSeed = Array.from(card.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 5;
        gsap.set(idleEl, { transformPerspective: 1200 });

        const yTween = gsap.fromTo(
            idleEl,
            { y: isCenter ? -5 : -3 },
            {
                y: isCenter ? 5 : 3,
                duration: isCenter ? 2.6 : 3.1,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                delay: -(phaseSeed * 0.4),
            }
        );

        const rotYTween = gsap.fromTo(
            idleEl,
            { rotationY: isCenter ? -2.4 : -1.2 },
            {
                rotationY: isCenter ? 2.4 : 1.2,
                duration: isCenter ? 3.8 : 4.6,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                delay: -(phaseSeed * 0.55),
            }
        );

        const rotXTween = gsap.fromTo(
            idleEl,
            { rotationX: isCenter ? 1.4 : 0.6 },
            {
                rotationX: isCenter ? -1.4 : -0.6,
                duration: isCenter ? 4.3 : 5.2,
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                delay: -(phaseSeed * 0.3),
            }
        );

        let auraTween: gsap.core.Tween | null = null;
        if (auraEl) {
            if (isCenter && !revealed && !isLocked) {
                auraTween = gsap.fromTo(
                    auraEl,
                    { opacity: 0.14, scale: 0.96 },
                    {
                        opacity: 0.34,
                        scale: 1.03,
                        duration: 2.2,
                        ease: 'sine.inOut',
                        repeat: -1,
                        yoyo: true,
                    }
                );
            } else {
                gsap.set(auraEl, { opacity: 0, scale: 0.9 });
            }
        }

        return () => {
            yTween.kill();
            rotYTween.kill();
            rotXTween.kill();
            auraTween?.kill();
        };
    }, [isCenter, isVisible, revealed, isLocked, isRevealing, card.id]);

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
            setters.bgX(0);
            setters.bgY(0);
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
        const px = ((event.clientX - rect.left) / rect.width) * 100;
        const py = ((event.clientY - rect.top) / rect.height) * 100;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        const intensity = isCenter ? 1 : 0.65;

        if (tiltRef.current) {
            tiltRef.current.style.setProperty('--glint-x', `${px.toFixed(1)}%`);
            tiltRef.current.style.setProperty('--glint-y', `${py.toFixed(1)}%`);
        }

        setters.rotX(-ny * 20 * intensity);
        setters.rotY(nx * 22 * intensity);
        setters.liftY(isCenter ? -6 : -3);

        // Separate depth planes inside card frame: deep backdrop, character cutout pop-out, front frame
        if (hasLayeredArt) {
            setters.bgX(-nx * 14 * intensity);
            setters.bgY(-ny * 12 * intensity);
            setters.artX(nx * 6 * intensity);
            setters.artY(ny * 4 * intensity);
            setters.metaX(nx * 4 * intensity);
            setters.metaY(ny * 3 * intensity);
        } else if (hasArtwork) {
            setters.artX(-nx * 5 * intensity);
            setters.artY(-ny * 4 * intensity);
            setters.metaX(nx * 4 * intensity);
            setters.metaY(ny * 3 * intensity);
        } else {
            setters.artX(-nx * 11 * intensity);
            setters.artY(-ny * 10 * intensity);
            setters.metaX(nx * 7 * intensity);
            setters.metaY(ny * 7 * intensity);
        }

        // Back-face 5-layer depth parallax (invert X because back face is rotated 180deg around Y)
        setters.backBgX(nx * 10 * intensity);
        setters.backBgY(-ny * 10 * intensity);
        setters.backRaysX(nx * 5 * intensity);
        setters.backRaysY(-ny * 5 * intensity);
        setters.backRingX(-nx * 2 * intensity);
        setters.backRingY(ny * 2 * intensity);
        setters.backStarX(-nx * 9 * intensity);
        setters.backStarY(ny * 7 * intensity);
        setters.backFrameX(-nx * 4 * intensity);
        setters.backFrameY(ny * 3 * intensity);
    };

    const handleMouseLeave = () => {
        const setters = settersRef.current;
        if (!setters) return;
        setters.rotX(0);
        setters.rotY(0);
        setters.liftY(0);
        setters.bgX(0);
        setters.bgY(0);
        setters.artX(0);
        setters.artY(0);
        setters.metaX(0);
        setters.metaY(0);
        setters.backBgX(0);
        setters.backBgY(0);
        setters.backRaysX(0);
        setters.backRaysY(0);
        setters.backRingX(0);
        setters.backRingY(0);
        setters.backStarX(0);
        setters.backStarY(0);
        setters.backFrameX(0);
        setters.backFrameY(0);
    };

    const handleCardClick = () => {
        if (isLocked && isCenter) {
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!reduced && gachaRef.current) {
                gsap.fromTo(
                    gachaRef.current,
                    { x: 0 },
                    {
                        keyframes: [
                            { x: -5, duration: 0.05 },
                            { x: 5, duration: 0.05 },
                            { x: -4, duration: 0.05 },
                            { x: 4, duration: 0.05 },
                            { x: 0, duration: 0.06 },
                        ],
                        overwrite: 'auto',
                    }
                );
            }
        }
        onClick();
    };

    const accessibleName = isLocked
        ? `${cardName}, ${pickText(card.tier, mode, lang)}`
        : revealed
          ? `${cardName}, ${pickText(card.tier, mode, lang)}`
          : isCenter
            ? pickText(landingContent.classes.sealedCenterAria, mode, lang)
            : pickText(landingContent.classes.sealedSideAria, mode, lang);

    return (
        <button
            ref={cardRef}
            type="button"
            disabled={isRevealing}
            aria-disabled={isLocked && isCenter ? true : undefined}
            onClick={handleCardClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`landing-perspective [container-type:inline-size] group relative aspect-[3/4] w-[62vw] min-w-[175px] max-w-[244px] sm:w-[254px] sm:max-w-[254px] md:w-[300px] md:max-w-[300px] shrink-0 rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] ${
                isRevealing
                    ? 'cursor-wait'
                    : isLocked && isCenter
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
            }`}
            aria-label={accessibleName}
            aria-pressed={!isLocked && revealed ? showFront : undefined}
        >
            {/* RPG Idle Float & 3D Breathing Wrapper */}
            <div ref={idleRef} className="landing-preserve-3d relative h-full w-full will-change-transform">
                {/* Stage VFX Layers for Gacha Reveal (Aura pushed behind tilt plane, Shockwave & Shards in front) */}
            <div
                ref={auraRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 z-0 rounded-[18px] opacity-0"
                style={{
                    transform: 'translateZ(-60px)',
                    background:
                        'radial-gradient(circle, rgba(247,212,117,0.52) 0%, rgba(226,120,47,0.28) 46%, rgba(26,20,46,0) 74%)',
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-40"
                style={{ transform: 'translateZ(60px)', transformStyle: 'preserve-3d' }}
            >
                <div
                    ref={ringRef}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--l-gold)] opacity-0"
                />
                <div
                    ref={shardsRef}
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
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
            </div>

            {/* Gacha Charge/Impact Wrapper */}
            <div ref={gachaRef} className="landing-preserve-3d relative z-10 h-full w-full">
                {/* Interactive 3D Tilt & Press Wrapper (GSAP quickTo + tactile hover/active feedback) */}
                <div
                    ref={tiltRef}
                    className={`landing-preserve-3d relative h-full w-full rounded-[6px] transition-[box-shadow,transform] duration-250 ease-out shadow-tavern ${
                        isCenter && !revealed
                            ? 'group-hover:-translate-y-1.5 group-hover:shadow-[0_20px_46px_-8px_rgba(247,212,117,0.32),0_12px_26px_rgba(0,0,0,0.8)] group-active:scale-[0.97] group-active:translate-y-0'
                            : isCenter
                              ? 'group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_-8px_rgba(240,181,105,0.24),0_12px_24px_rgba(0,0,0,0.75)] group-active:scale-[0.98] group-active:translate-y-0'
                              : 'group-hover:shadow-[0_14px_30px_-6px_rgba(240,181,105,0.18),0_10px_22px_rgba(0,0,0,0.7)]'
                    }`}
                >
                    {/* True Double-Sided 3D Flip Wrapper (GSAP controlled) */}
                    <div ref={flipRef} className="landing-preserve-3d relative h-full w-full">
                        {/* BACK FACE (180deg) — True 5-layer 3D depth parallax & independent rotating compass emblem */}
                        <div
                            className={`landing-backface-hidden landing-preserve-3d absolute inset-0 rounded-[6px] border bg-[#1D120C] transition-colors duration-300 ${
                                isCenter && !revealed
                                    ? 'border-[#C89B54]/60 group-hover:border-[#F7D475]/90'
                                    : 'border-[#C89B54]/35 group-hover:border-[#C89B54]/65'
                            } ${showFront ? 'pointer-events-none' : 'pointer-events-auto'}`}
                            style={{ transform: 'rotateY(180deg)' }}
                        >
                            {/* Layer 1: Dark walnut card base (deepest plane, opposite parallax) */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[10] overflow-hidden rounded-[5px]"
                                style={{ transform: 'translateZ(2px)' }}
                            >
                                <div ref={backBgRef} className="h-full w-full will-change-transform">
                                    <img
                                        src="/landing/cards/back/back-bg.webp"
                                        alt=""
                                        width={768}
                                        height={1024}
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full scale-[1.06] object-cover object-center select-none pointer-events-none transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                                    />
                                </div>
                            </div>

                            {/* Layer 2: Rotating compass dial & subtle rays */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[15] overflow-hidden rounded-[5px]"
                                style={{ transform: 'translateZ(10px)' }}
                            >
                                <div ref={backRaysRef} className="h-full w-full will-change-transform">
                                    <img
                                        src="/landing/cards/back/back-rays.webp"
                                        alt=""
                                        width={768}
                                        height={1024}
                                        decoding="async"
                                        draggable={false}
                                        className={`card-back-rays h-full w-full object-cover object-center select-none pointer-events-none transition-opacity duration-300 ${
                                            isCenter
                                                ? 'opacity-85 group-hover:opacity-100'
                                                : 'opacity-65 group-hover:opacity-85'
                                        }`}
                                    />
                                </div>
                            </div>

                            {/* Layer 3: Counter-rotating 8-point astrolabe & diamond ring */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[20] overflow-hidden rounded-[5px]"
                                style={{ transform: 'translateZ(18px)' }}
                            >
                                <div ref={backRingRef} className="h-full w-full will-change-transform">
                                    <img
                                        src="/landing/cards/back/back-ring.webp"
                                        alt=""
                                        width={768}
                                        height={1024}
                                        decoding="async"
                                        draggable={false}
                                        className="card-back-ring h-full w-full object-cover object-center select-none pointer-events-none"
                                    />
                                </div>
                            </div>

                            {/* Subtle idle diagonal gold foil sheen sweeping over sealed center card */}
                            {isCenter && !revealed && !isRevealing && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-[24] overflow-hidden rounded-[5px]"
                                    style={{ transform: 'translateZ(23px)' }}
                                >
                                    <div
                                        className="landing-card-sheen absolute -inset-y-6 left-0 w-1/2 opacity-0"
                                        style={{
                                            background:
                                                'linear-gradient(90deg, rgba(247,212,117,0) 0%, rgba(247,212,117,0.16) 50%, rgba(247,212,117,0) 100%)',
                                        }}
                                    />
                                </div>
                            )}

                            {/* Layer 4: Floating 8-point metallic gold compass rose (highest focal parallax) */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[28] overflow-hidden rounded-[5px]"
                                style={{ transform: 'translateZ(28px)' }}
                            >
                                <div ref={backStarRef} className="h-full w-full will-change-transform">
                                    <img
                                        src="/landing/cards/back/back-star.webp"
                                        alt=""
                                        width={768}
                                        height={1024}
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full object-cover object-center select-none pointer-events-none transition-transform duration-300 ease-out group-hover:scale-[1.03] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                                    />
                                </div>
                            </div>

                            {/* Layer 5: Foreground geometric antique gold border frame */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[35] overflow-hidden rounded-[5px]"
                                style={{ transform: 'translateZ(36px)' }}
                            >
                                <div ref={backFrameRef} className="h-full w-full will-change-transform">
                                    <img
                                        src="/landing/cards/back/back-frame.webp"
                                        alt=""
                                        width={768}
                                        height={1024}
                                        decoding="async"
                                        draggable={false}
                                        className="h-full w-full object-cover object-center select-none pointer-events-none"
                                    />
                                </div>
                            </div>

                            {/* Cursor-tracking specular warm-gold glint */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[40] rounded-[5px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                style={{
                                    transform: 'translateZ(40px)',
                                    background:
                                        'radial-gradient(circle 190px at var(--glint-x, 50%) var(--glint-y, 40%), rgba(247,212,117,0.22) 0%, rgba(226,120,47,0.08) 45%, transparent 72%)',
                                }}
                            />
                        </div>

                        {/* FRONT FACE (0deg) — Multi-Layer 3D Depth Parallax */}
                        {isLocked && !hasArtwork ? (
                            <LockedHigherCardFace
                                showFront={showFront}
                                artLayerRef={artLayerRef}
                                metaLayerRef={metaLayerRef}
                            />
                        ) : hasLayeredArt ? (
                            <div
                                className={`landing-backface-hidden landing-preserve-3d absolute inset-0 flex flex-col rounded-[6px] border border-[#C89B54]/25 group-hover:border-[#F7D475]/45 transition-colors duration-300 bg-[#1D120C] ${
                                    showFront ? 'pointer-events-auto' : 'pointer-events-none'
                                }`}
                                style={{ transform: 'rotateY(0deg)' }}
                            >
                                {/* Layer 1 (Deep): Weapons silhouette + sunburst halo shifting opposite tilt */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-[2px] z-[10] overflow-hidden rounded-[5px] bg-[#1D120C]"
                                    style={{ transform: 'translateZ(2px)' }}
                                >
                                    <div ref={bgLayerRef} className="h-full w-full p-[3px] will-change-transform">
                                        <img
                                            src={card.imageBg}
                                            alt=""
                                            width={1086}
                                            height={1448}
                                            draggable={false}
                                            className="h-full w-full object-contain object-center scale-[1.07] select-none pointer-events-none"
                                        />
                                    </div>
                                </div>

                                {/* Subtle soft depth shadow behind character bust (pure radial CSS, zero filter flatten) */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-[2px] z-[15] overflow-hidden rounded-[5px]"
                                    style={{ transform: 'translateZ(10px)' }}
                                >
                                    <div
                                        className="h-full w-full opacity-0 transition-opacity duration-300 group-hover:opacity-75"
                                        style={{
                                            background:
                                                'radial-gradient(ellipse 42% 40% at 50% 52%, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.28) 52%, transparent 76%)',
                                        }}
                                    />
                                </div>

                                {/* Layer 2 (Mid): Transparent character bust pop-out */}
                                <div
                                    className="pointer-events-none absolute inset-[2px] z-[20] overflow-hidden rounded-[5px]"
                                    style={{ transform: 'translateZ(18px)' }}
                                >
                                    <div ref={artLayerRef} className="h-full w-full p-[3px] will-change-transform">
                                        <img
                                            src={card.imageChar}
                                            alt={cardName}
                                            width={1086}
                                            height={1448}
                                            draggable={false}
                                            className="h-full w-full object-contain object-center transition-transform duration-300 ease-out group-hover:scale-[1.03] select-none pointer-events-none"
                                        />
                                    </div>
                                </div>

                                {/* Foil sheen + cursor radial glint between character and inner frame */}
                                <div
                                    className="pointer-events-none absolute inset-0 z-[25]"
                                    style={{ transform: 'translateZ(24px)' }}
                                >
                                    <CardFoilOverlay showSheen={isCenter && showFront && !isRevealing} zOffset={0} />
                                </div>

                                {/* Layer 3 (Foreground Inner Card Frame): Gold border, C badge & nameplate (area inside red line) */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-[2px] z-[30] overflow-hidden rounded-[5px]"
                                    style={{ transform: 'translateZ(30px)' }}
                                >
                                    <div ref={metaLayerRef} className="h-full w-full p-[3px] will-change-transform">
                                        <img
                                            src={card.imageFrame}
                                            alt=""
                                            width={1086}
                                            height={1448}
                                            draggable={false}
                                            className="h-full w-full object-contain object-center select-none pointer-events-none"
                                        />
                                    </div>
                                </div>

                                {/* Layer 4 (Outer Rim): Clean geometric fretwork corners anchored at outer margin */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-[40] text-[#F7D475]/55 transition-colors duration-300 group-hover:text-[#F7D475]/95"
                                    style={{ transform: 'translateZ(38px)' }}
                                >
                                    <FretworkFrameOverlay />
                                </div>
                            </div>
                        ) : hasArtwork ? (
                            <div
                                className={`landing-backface-hidden landing-preserve-3d absolute inset-0 flex flex-col rounded-[6px] border border-[#C89B54]/25 group-hover:border-[#F7D475]/45 transition-colors duration-300 bg-[#1D120C] ${
                                    showFront ? 'pointer-events-auto' : 'pointer-events-none'
                                }`}
                                style={{ transform: 'rotateY(0deg)' }}
                            >
                                {/* Layer 1 (Deep): Dark matte backing */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-[2px] z-[10] rounded-[5px] bg-[#1D120C]"
                                    style={{ transform: 'translateZ(2px)' }}
                                />

                                {/* Layer 2 (Mid): Artwork canvas (unknown card) */}
                                <div
                                    className="pointer-events-none absolute inset-[2px] z-[20] overflow-hidden rounded-[5px] bg-[#1D120C]"
                                    style={{ transform: 'translateZ(18px)' }}
                                >
                                    <div ref={artLayerRef} className="h-full w-full p-[3px] will-change-transform">
                                        <img
                                            src={card.imageFront}
                                            alt={cardName}
                                            width={1086}
                                            height={1448}
                                            draggable={false}
                                            className="h-full w-full object-contain object-center select-none pointer-events-none"
                                        />
                                    </div>
                                </div>

                                {/* Foil sheen + cursor radial glint */}
                                <div
                                    className="pointer-events-none absolute inset-0 z-[25]"
                                    style={{ transform: 'translateZ(26px)' }}
                                >
                                    <CardFoilOverlay showSheen={isCenter && showFront && !isRevealing} zOffset={0} />
                                </div>

                                {/* Layer 3 (Foreground Outer Rim): Clean fretwork overlay (outer wrapper holds translateZ, inner holds GSAP ref) */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-[40] text-[#F7D475]/55 transition-colors duration-300 group-hover:text-[#F7D475]/95"
                                    style={{ transform: 'translateZ(38px)' }}
                                >
                                    <div ref={metaLayerRef} className="h-full w-full will-change-transform">
                                        <FretworkFrameOverlay />
                                    </div>
                                </div>
                            </div>
                        ) : (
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

                                {/* Subtle idle foil light sweep across revealed center card */}
                                {isCenter && showFront && !isRevealing && (
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[6px]"
                                        style={{ transform: 'translateZ(22px)' }}
                                    >
                                        <div
                                            className="landing-card-sheen absolute -inset-y-6 left-0 w-1/2 opacity-0"
                                            style={{
                                                background:
                                                    'linear-gradient(90deg, rgba(250,240,222,0) 0%, rgba(250,240,222,0.22) 50%, rgba(250,240,222,0) 100%)',
                                            }}
                                        />
                                    </div>
                                )}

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
                        )}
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
            </div>
        </button>
    );
}

function LockedHigherCardFace({
    showFront,
    artLayerRef,
    metaLayerRef,
}: {
    showFront: boolean;
    artLayerRef: React.RefObject<HTMLDivElement | null>;
    metaLayerRef: React.RefObject<HTMLDivElement | null>;
}) {
    return (
        <div
            className={`landing-backface-hidden landing-preserve-3d absolute inset-0 flex flex-col rounded-[6px] border border-[#C89B54]/55 bg-[#181316] ${
                showFront ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{ transform: 'rotateY(0deg)' }}
        >
            {/* Deep background bevel matching Basic card dark-bronze palette */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6%] rounded-[3px] border border-[#C89B54]/45 bg-[#1E171B]"
                style={{ transform: 'translateZ(2px)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[calc(6%+5px)] rounded-[2px] border border-[#957d96]/35"
                style={{ transform: 'translateZ(6px)' }}
            />

            {/* Mid parallax mystery "?" + locked chains SVG */}
            <div
                className="pointer-events-none absolute inset-[calc(6%+6px)] overflow-hidden"
                style={{ transform: 'translateZ(18px)' }}
            >
                <div ref={artLayerRef} className="h-full w-full will-change-transform">
                    <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden="true">
                        <defs>
                            <radialGradient id="lockedHalo" cx="50%" cy="44%" r="42%">
                                <stop offset="0%" stopColor="#F0B569" stopOpacity="0.22" />
                                <stop offset="60%" stopColor="#914a3d" stopOpacity="0.08" />
                                <stop offset="100%" stopColor="#181316" stopOpacity="0" />
                            </radialGradient>
                        </defs>
                        <rect width="300" height="400" fill="url(#lockedHalo)" />

                        {/* Faint crossed seal chains behind lock */}
                        <line x1="24" y1="78" x2="276" y2="296" stroke="#957d96" strokeOpacity="0.24" strokeWidth="4" strokeDasharray="10 6" />
                        <line x1="276" y1="78" x2="24" y2="296" stroke="#957d96" strokeOpacity="0.24" strokeWidth="4" strokeDasharray="10 6" />
                        <circle cx="150" cy="182" r="74" fill="none" stroke="#C89B54" strokeOpacity="0.28" strokeWidth="1.5" />
                        <circle cx="150" cy="182" r="58" fill="none" stroke="#957d96" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="5 5" />

                        {/* Geometric RPG Padlock Frame */}
                        <path
                            d="M118 158 V136 C118 117 132 104 150 104 C168 104 182 117 182 136 V158"
                            fill="none"
                            stroke="#C89B54"
                            strokeWidth="7"
                            strokeLinecap="square"
                        />
                        <polygon
                            points="100,158 200,158 208,168 208,244 196,256 104,256 92,244 92,168"
                            fill="#181316"
                            stroke="#C89B54"
                            strokeWidth="2.5"
                        />
                        <polygon
                            points="108,166 192,166 198,173 198,238 190,247 110,247 102,238 102,173"
                            fill="#231B20"
                            stroke="#957d96"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                        />

                        {/* Large sharp Question Mark inside padlock */}
                        <text
                            x="150"
                            y="224"
                            textAnchor="middle"
                            fill="#F7D475"
                            fontSize="54"
                            fontWeight="700"
                            fontFamily="Cinzel, Georgia, serif"
                        >
                            ?
                        </text>
                    </svg>
                </div>
            </div>

            {/* Foreground elevated crests: top ? octagram badge + bottom nameplate */}
            <div
                ref={metaLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col justify-between px-[8%] py-[5.5%] landing-preserve-3d will-change-transform"
                style={{ transform: 'translateZ(36px)' }}
            >
                {/* Top "?" Rank Crest */}
                <div className="mx-auto flex h-[15cqw] w-[15cqw] items-center justify-center rotate-45 border-[1.5px] border-[#C89B54] bg-[#181316] shadow-tavern">
                    <span className="-rotate-45 font-cinzel font-bold text-[#F7D475]" style={{ fontSize: 'clamp(12px, 6.5cqw, 20px)' }}>
                        ?
                    </span>
                </div>

                {/* Bottom Ornate Locked Banner */}
                <div className="mx-auto w-[88%] rounded-[3px] border border-[#C89B54]/75 bg-[#181316]/95 px-3 py-[3.2cqw] text-center shadow-tavern">
                    <p
                        className="font-cinzel font-bold uppercase tracking-[0.28em] text-[#F7D475] leading-none"
                        style={{ fontSize: 'clamp(11px, 5.2cqw, 16px)' }}
                    >
                        ? ? ?
                    </p>
                    <p
                        className="mt-1 font-sans font-semibold uppercase tracking-[0.2em] text-[#F0B569] leading-none"
                        style={{ fontSize: 'clamp(7px, 2.8cqw, 9.5px)' }}
                    >
                        TERKUNCI
                    </p>
                </div>
            </div>
        </div>
    );
}


