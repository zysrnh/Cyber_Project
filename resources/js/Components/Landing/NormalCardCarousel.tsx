import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
    landingContent,
    pickText,
    type LandingLang,
} from '@/Pages/Landing/landingContent';
import type { useCardSelection } from '@/Components/Landing/CardCarousel';

export interface NormalCardCarouselProps {
    lang: LandingLang;
    selection: ReturnType<typeof useCardSelection>;
    active: boolean;
}

const HERO_STAR_D = 'M 0 -36 Q 3 -3 36 0 Q 3 3 0 36 Q -3 3 -36 0 Q -3 -3 0 -36 Z';

function formatCardUpperTitle(raw: string): string {
    return raw.replace(/\s*·\s*BASIC$/i, '').trim().toUpperCase();
}

function CardTechFrame() {
    return (
        <svg
            className="ncc-tcg-frame"
            viewBox="0 0 300 430"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <path
                d="M 16 32 L 26 22 L 56 22 L 66 38 L 234 38 L 244 22 L 274 22 L 284 32 L 284 62 L 272 74 L 272 132 L 284 144 L 284 322 L 16 322 L 16 144 L 28 132 L 28 74 L 16 62 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
            />
            <rect x="8" y="82" width="5" height="44" rx="1.5" fill="currentColor" opacity="0.82" />
            <rect x="287" y="82" width="5" height="44" rx="1.5" fill="currentColor" opacity="0.82" />
            <rect x="288" y="34" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.72" />
            <rect x="288" y="41" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.52" />
            <rect x="288" y="48" width="4" height="4" rx="0.8" fill="currentColor" opacity="0.32" />
        </svg>
    );
}

export function NormalCardCarousel({
    lang,
    selection,
    active,
}: NormalCardCarouselProps) {
    const cards = landingContent.classes.items;
    const { activeIndex, setActiveIndex } = selection;
    const [isFlipped, setIsFlipped] = useState(false);
    const [sweepTick, setSweepTick] = useState(0);
    const touchStartX = useRef<number | null>(null);
    const activeTiltRef = useRef<HTMLDivElement | null>(null);
    const finePointerRef = useRef(false);
    const reducedMotionRef = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
        const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => {
            finePointerRef.current = pointerMq.matches;
            reducedMotionRef.current = motionMq.matches;
        };
        sync();
        pointerMq.addEventListener('change', sync);
        motionMq.addEventListener('change', sync);
        return () => {
            pointerMq.removeEventListener('change', sync);
            motionMq.removeEventListener('change', sync);
        };
    }, []);

    // Trigger initial diagonal sheen sweep when section 03 enters view; close card when leaving
    useEffect(() => {
        if (active) {
            setSweepTick((n) => n + 1);
        } else {
            setIsFlipped(false);
        }
    }, [active]);

    // Mobile gyroscope holographic shift (no tilt on touch devices; static fallback if unsupported)
    useEffect(() => {
        if (typeof window === 'undefined' || !active) return;
        if (finePointerRef.current || reducedMotionRef.current) return;
        if (!('DeviceOrientationEvent' in window)) return;

        const onOrientation = (event: DeviceOrientationEvent) => {
            const el = activeTiltRef.current;
            if (!el) return;
            const gamma = typeof event.gamma === 'number' ? event.gamma : 0; // -90..90
            const beta = typeof event.beta === 'number' ? event.beta : 45; // -180..180
            const mx = Math.max(0, Math.min(100, 50 + (gamma / 45) * 45));
            const my = Math.max(0, Math.min(100, 50 + ((beta - 45) / 45) * 45));
            el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
            el.style.setProperty('--my', `${my.toFixed(1)}%`);
        };

        window.addEventListener('deviceorientation', onOrientation, { passive: true });
        return () => window.removeEventListener('deviceorientation', onOrientation);
    }, [active, activeIndex]);

    const goTo = useCallback(
        (nextIndex: number) => {
            const normalized = ((nextIndex % cards.length) + cards.length) % cards.length;
            setIsFlipped(false);
            setActiveIndex(normalized);
            setSweepTick((n) => n + 1);
        },
        [cards.length, setActiveIndex],
    );

    const toggleFlip = useCallback(() => {
        setIsFlipped((prev) => !prev);
        setSweepTick((n) => n + 1);
    }, []);

    // Keyboard: ArrowLeft/ArrowRight switch card, Enter flips active card
    useEffect(() => {
        if (!active) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const target = event.target as HTMLElement | null;
            const tag = target?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goTo(activeIndex - 1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                goTo(activeIndex + 1);
            } else if (event.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A') {
                event.preventDefault();
                toggleFlip();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [active, activeIndex, goTo, toggleFlip]);

    const getCircularOffset = (index: number) => {
        let offset = index - activeIndex;
        if (offset > cards.length / 2) offset -= cards.length;
        if (offset < -cards.length / 2) offset += cards.length;
        return offset;
    };

    // Update CSS vars --mx, --my, --rx, --ry, --sx, --sy directly on DOM (zero React re-render)
    const handleCardPointerMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!finePointerRef.current || reducedMotionRef.current) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        const nx = px - 0.5;
        const ny = py - 0.5;
        const ry = nx * 16; // max +-8deg
        const rx = -ny * 16; // max +-8deg
        const sx = -nx * 26; // shadow shifts opposite to cursor
        const sy = -ny * 22;
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--sx', `${sx.toFixed(1)}px`);
        el.style.setProperty('--sy', `${sy.toFixed(1)}px`);
    };

    const handleCardPointerLeave = (event: React.MouseEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '50%');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--sx', '0px');
        el.style.setProperty('--sy', '0px');
    };

    const prevLabel = pickText(landingContent.classes.prev, 'normal', lang);
    const nextLabel = pickText(landingContent.classes.next, 'normal', lang);
    const openLabel = pickText(landingContent.classes.revealCta, 'normal', lang);
    const closeLabel = pickText(landingContent.classes.closeCta, 'normal', lang);
    const headingText = pickText(landingContent.classes.heading, 'normal', lang);
    const subtitleText = landingContent.classes.subtitle[lang];

    const currentNumber = String(activeIndex + 1).padStart(2, '0');
    const totalNumber = String(cards.length).padStart(2, '0');

    return (
        <div
            className="ncc-section"
            onTouchStart={(event) => {
                event.stopPropagation();
                touchStartX.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
                event.stopPropagation();
                if (touchStartX.current === null) return;
                const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                if (Math.abs(delta) > 40) {
                    goTo(delta > 0 ? activeIndex - 1 : activeIndex + 1);
                }
                touchStartX.current = null;
            }}
        >
            {/* Subtle background orbit echoing Slide 01 & 02 */}
            <svg className="ncc-bg-orbit" viewBox="0 0 320 320" aria-hidden="true">
                <circle
                    cx="160"
                    cy="160"
                    r="132"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 8"
                />
                <ellipse
                    cx="160"
                    cy="160"
                    rx="148"
                    ry="54"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    transform="rotate(-14 160 160)"
                />
            </svg>

            <header className="ncc-header">
                <h2>{headingText}</h2>
                <p className="ncc-subtitle">{subtitleText}</p>
            </header>

            <div className="ncc-stage">
                {cards.map((card, index) => {
                    const offset = getCircularOffset(index);
                    const isCenter = offset === 0;
                    const isAdjacent = Math.abs(offset) <= 1;
                    const flipped = isCenter && isFlipped;
                    const slot = isCenter
                        ? 'center'
                        : offset === -1
                          ? 'left'
                          : offset === 1
                            ? 'right'
                            : 'hidden';

                    const rawName = pickText(card.name, 'normal', lang);
                    const displayName = formatCardUpperTitle(rawName);
                    const summaryText = pickText(card.summary, 'normal', lang);
                    const cardIndexLabel = String(index + 1).padStart(2, '0');
                    const isLocked = Boolean(card.locked);
                    const codeTag = `CT-${cardIndexLabel}`;
                    const rankTag = isLocked
                        ? 'RANK: B–S'
                        : `RANK: ${card.rank ?? 'C'}`;
                    const ratioBadge = isLocked ? '?/?' : `${index + 1}/${cards.length}`;

                    return (
                        <div
                            key={card.id}
                            className={`ncc-slot ncc-slot--${slot} ${flipped ? 'is-flipped' : ''}`}
                            aria-hidden={!isAdjacent}
                        >
                            <div
                                ref={isCenter ? activeTiltRef : undefined}
                                className={`ncc-tilt ${isCenter ? 'is-center' : ''}`}
                                onMouseMove={isCenter ? handleCardPointerMove : undefined}
                                onMouseLeave={isCenter ? handleCardPointerLeave : undefined}
                            >
                                {/* Persistent layered drop-shadow underneath card (stays visible during 3D flip) */}
                                <div className="ncc-shadow" aria-hidden="true" />

                                <button
                                    type="button"
                                    className={`ncc-card ${flipped ? 'is-flipped' : ''}`}
                                    tabIndex={isCenter ? 0 : -1}
                                    aria-pressed={isCenter ? flipped : undefined}
                                    aria-label={
                                        isCenter
                                            ? `${displayName} — ${flipped ? closeLabel : openLabel}`
                                            : displayName
                                    }
                                    onClick={() => {
                                        if (isCenter) {
                                            toggleFlip();
                                        } else if (isAdjacent) {
                                            goTo(index);
                                        }
                                    }}
                                >
                                    <div className="ncc-card-inner">
                                        {/* Back Face (closed): Unified frame + dot/coordinate grid + 1.4x orbit & star + holo */}
                                        <div className="ncc-face ncc-face--back">
                                            <div className="ncc-back-grid" aria-hidden="true" />
                                            <CardTechFrame />
                                            <div className="ncc-back-emblem" aria-hidden="true">
                                                <svg
                                                    className="ncc-back-ring"
                                                    viewBox="0 0 220 220"
                                                >
                                                    <circle
                                                        cx="110"
                                                        cy="110"
                                                        r="88"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.2"
                                                        strokeDasharray="3 6"
                                                    />
                                                    <ellipse
                                                        cx="110"
                                                        cy="110"
                                                        rx="100"
                                                        ry="38"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.1"
                                                        transform="rotate(-22 110 110)"
                                                    />
                                                </svg>
                                                <svg
                                                    className="ncc-back-star"
                                                    viewBox="-44 -44 88 88"
                                                >
                                                    <path d={HERO_STAR_D} fill="currentColor" />
                                                </svg>
                                            </div>
                                            <span className="ncc-back-index" aria-hidden="true">
                                                {cardIndexLabel}
                                            </span>
                                            <div className="ncc-holo" aria-hidden="true" />
                                            {isCenter && (
                                                <span
                                                    key={`back-${sweepTick}`}
                                                    className="ncc-sheen"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span className="ncc-sheen-hover" aria-hidden="true" />
                                        </div>

                                        {/* Front Face (open): Holographic CyberLabs TCG Card */}
                                        <div className="ncc-face ncc-face--front">
                                            <CardTechFrame />

                                            {/* Top centered bold class title */}
                                            <div className="ncc-tcg-head ncc-reveal ncc-reveal--1">
                                                <h3>{displayName}</h3>
                                            </div>

                                            {/* Full-bleed character art stage with periwinkle glow, spinning orbit & holo overlay */}
                                            <div className="ncc-tcg-art">
                                                <svg
                                                    className="ncc-art-orbit"
                                                    viewBox="0 0 220 220"
                                                    aria-hidden="true"
                                                >
                                                    <circle
                                                        cx="110"
                                                        cy="110"
                                                        r="86"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.25"
                                                        strokeDasharray="3 6"
                                                    />
                                                    <ellipse
                                                        cx="110"
                                                        cy="110"
                                                        rx="100"
                                                        ry="38"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.1"
                                                        transform="rotate(-16 110 110)"
                                                    />
                                                </svg>

                                                {card.imageChar && !isLocked ? (
                                                    <img
                                                        src={card.imageChar}
                                                        alt={displayName}
                                                        className="ncc-tcg-char ncc-reveal ncc-reveal--2"
                                                        loading="lazy"
                                                        decoding="async"
                                                        draggable={false}
                                                    />
                                                ) : (
                                                    <div
                                                        className="ncc-locked-emblem ncc-reveal ncc-reveal--2"
                                                        aria-hidden="true"
                                                    >
                                                        <span className="ncc-locked-q">?</span>
                                                    </div>
                                                )}

                                                {/* Left stacked chamfered tag tab */}
                                                <div className="ncc-tcg-tags ncc-reveal ncc-reveal--2">
                                                    <span className="ncc-tcg-code">{codeTag}</span>
                                                    <span className="ncc-tcg-type">{rankTag}</span>
                                                </div>
                                            </div>

                                            {/* Dark navy bottom HUD panel with summary + right chamfered score box */}
                                            <div className="ncc-tcg-hud ncc-reveal ncc-reveal--3">
                                                <p className="ncc-tcg-desc">{summaryText}</p>
                                                <div className="ncc-tcg-stat" aria-hidden="true">
                                                    <span>{ratioBadge}</span>
                                                </div>
                                            </div>

                                            {/* Shared holographic foil & diagonal sheen overlays */}
                                            <div className="ncc-holo" aria-hidden="true" />
                                            {isCenter && (
                                                <span
                                                    key={`front-${sweepTick}`}
                                                    className="ncc-sheen"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span className="ncc-sheen-hover" aria-hidden="true" />
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="ncc-footer-bar">
                <div className="ncc-controls">
                    <button
                        type="button"
                        className="ncc-nav-btn"
                        onClick={() => goTo(activeIndex - 1)}
                        aria-label={prevLabel}
                        title={prevLabel}
                    >
                        <ArrowLeft size={18} strokeWidth={2} />
                    </button>
                    <button
                        type="button"
                        className="ncc-flip-btn"
                        onClick={toggleFlip}
                        aria-pressed={isFlipped}
                    >
                        {isFlipped ? closeLabel : openLabel}
                    </button>
                    <button
                        type="button"
                        className="ncc-nav-btn"
                        onClick={() => goTo(activeIndex + 1)}
                        aria-label={nextLabel}
                        title={nextLabel}
                    >
                        <ArrowRight size={18} strokeWidth={2} />
                    </button>
                </div>
                <span className="ncc-counter" aria-live="polite">
                    {currentNumber} / {totalNumber}
                </span>
            </div>
        </div>
    );
}
