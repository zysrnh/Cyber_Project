import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
    landingContent,
    pickText,
    type LandingLang,
} from '@/Pages/Landing/landingContent';
import type { useCardSelection } from '@/hooks/useCardSelection';

export interface NormalCardCarouselProps {
    lang: LandingLang;
    selection: ReturnType<typeof useCardSelection>;
    active: boolean;
    passed?: boolean;
}

const HERO_STAR_D = 'M 0 -36 Q 3 -3 36 0 Q 3 3 0 36 Q -3 3 -36 0 Q -3 -3 0 -36 Z';

const CLASS_DIVISION: Record<string, string> = {
    warrior: 'PROGRAMMER',
    swordsman: 'PROGRAMMER',
    squire: 'PROGRAMMER',
    guard: 'PROGRAMMER',
    thief: 'PROGRAMMER',
    lancer: 'PROGRAMMER',
    apprentice: 'DKV',
    scholar: 'DKV',
    acolyte: 'DKV',
    conjurer: 'DKV',
    archer: 'DIGITAL MARKETER',
    scout: 'DIGITAL MARKETER',
    rogue: 'DIGITAL MARKETER',
    brawler: 'DIGITAL MARKETER',
};

function formatCardUpperTitle(raw: string): string {
    return raw.replace(/\s*·\s*BASIC$/i, '').trim().toUpperCase();
}

/** Shared corner chamfer ticks inside the 12px inset inner frame (identical front & back) */
function InnerCornerAccents() {
    return (
        <svg
            className="ncc-corner-accents"
            viewBox="0 0 276 406"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            {/* Top-left & top-right subtle chamfer notches */}
            <path d="M 1 22 L 1 12 L 12 1 L 24 1" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M 252 1 L 264 1 L 275 12 L 275 22" fill="none" stroke="currentColor" strokeWidth="1.5" />
            {/* Bottom-left & bottom-right subtle chamfer notches */}
            <path d="M 1 384 L 1 394 L 12 405 L 24 405" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M 252 405 L 264 405 L 275 394 L 275 384" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    );
}

export function NormalCardCarousel({
    lang,
    selection,
    active,
    passed = false,
}: NormalCardCarouselProps) {
    const cards = landingContent.classes.items;
    const { activeIndex, setActiveIndex } = selection;
    const [isFlipped, setIsFlipped] = useState(false);
    const [sweepTick, setSweepTick] = useState(0);
    const touchStartX = useRef<number | null>(null);
    const solidPathRef = useRef<SVGPathElement>(null);
    const solidLenRef = useRef(0);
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

    // Close card whenever leaving section 03
    useEffect(() => {
        if (!active) setIsFlipped(false);
    }, [active]);

    // Animate solid blue progress line filling continuously from Slide 02 -> Slide 03 -> Slide 04
    useEffect(() => {
        const path = solidPathRef.current;
        if (!path) return;
        const len = solidLenRef.current || path.getTotalLength();
        solidLenRef.current = len;
        if (!path.style.strokeDasharray) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${passed ? 0 : len}`;
        }

        gsap.killTweensOf(path);
        const targetOffset = passed ? 0 : len;

        if (reducedMotionRef.current) {
            path.style.strokeDashoffset = `${targetOffset}`;
            return;
        }

        const tween = gsap.to(path, {
            strokeDashoffset: targetOffset,
            duration: passed ? 0.85 : 0.45,
            delay: passed ? 0.12 : 0,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });

        return () => {
            tween.kill();
        };
    }, [passed]);

    const goTo = useCallback(
        (nextIndex: number) => {
            const normalized = ((nextIndex % cards.length) + cards.length) % cards.length;
            setIsFlipped(false);
            setActiveIndex(normalized);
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
        const sx = -nx * 24; // shadow shifts opposite to tilt
        const sy = -ny * 20;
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
            {/* Continuous dashed journey path connecting Slide 02 (0,450) -> Slide 03 -> Slide 04 (1440,342) */}
            <svg
                className="ncc-journey-line"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path
                    d="M 0 450 C 180 466, 360 610, 620 560 C 900 506, 1140 318, 1440 342"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="4 9"
                    opacity="0.6"
                />
                <path
                    ref={solidPathRef}
                    d="M 0 450 C 180 466, 360 610, 620 560 C 900 506, 1140 318, 1440 342"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />
                <circle cx="212" cy="512" r="3.2" fill="currentColor" />
                <circle cx="1195" cy="355" r="3.2" fill="currentColor" />
            </svg>

            {/* Balanced CyberLabs editorial side ornaments (matching Slide 01 & 02) */}
            <div className="ncc-ambient" aria-hidden="true">
                <span className="ncc-reticle" />
                <span className="ncc-dots" />
                <span className="ncc-cross">+</span>
                <svg className="ncc-radar" viewBox="0 0 80 80" fill="none">
                    <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
                    <circle cx="40" cy="40" r="16" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                    <path d="M 40 4 V 14 M 40 66 V 76 M 4 40 H 14 M 66 40 H 76" stroke="currentColor" strokeWidth="1" />
                </svg>
                <svg className="ncc-side-star" viewBox="-44 -44 88 88">
                    <path d={HERO_STAR_D} fill="currentColor" />
                </svg>
                <div className="ncc-ruler">
                    <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
                </div>
            </div>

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
                    // Windowed 3D render: mount center + 2 nearest cards per side (5 total) to avoid 10 off-screen GPU layers
                    if (Math.abs(offset) > 2) return null;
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
                    const cardIndexLabel = String(index + 1).padStart(2, '0');
                    const isLocked = Boolean(card.locked);
                    const divisionTag = isLocked
                        ? (lang === 'en' ? 'ALL DIVISIONS' : 'SEMUA DIVISI')
                        : (CLASS_DIVISION[card.id] ?? 'PROGRAMMER');
                    const rankTag = isLocked
                        ? 'RANK: B–S'
                        : `RANK: ${card.rank ?? 'C'}`;
                    const numberBadge = isLocked ? '?' : String(index + 1);

                    return (
                        <div
                            key={card.id}
                            className={`ncc-slot ncc-slot--${slot} ${flipped ? 'is-flipped' : ''}`}
                            aria-hidden={!isAdjacent}
                        >
                            <div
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
                                        {/* Back Face (closed): 12px inset inner frame (14px radius) + dot grid + 1.25x emblem + holo */}
                                        <div className="ncc-face ncc-face--back">
                                            <div className="ncc-inner ncc-inner--back">
                                                <div className="ncc-back-grid" aria-hidden="true" />
                                                <InnerCornerAccents />
                                                <div className="ncc-back-center" aria-hidden="true">
                                                    <div className="ncc-back-emblem">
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
                                                </div>
                                                <div className="ncc-back-foot" aria-hidden="true">
                                                    <span className="ncc-back-index">
                                                        {cardIndexLabel}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ncc-holo" aria-hidden="true" />
                                            {isCenter && sweepTick > 0 && (
                                                <span
                                                    key={`back-${sweepTick}`}
                                                    className="ncc-sheen"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>

                                        {/* Front Face (open): Same 12px inset inner frame (14px radius), unified width for header/art/HUD */}
                                        <div className="ncc-face ncc-face--front">
                                            <div className="ncc-inner ncc-inner--front">
                                                <InnerCornerAccents />

                                                {/* Top header sharing exact inner frame width */}
                                                <div className="ncc-tcg-head ncc-reveal ncc-reveal--1">
                                                    <h3>{displayName}</h3>
                                                </div>

                                                {/* Character stage bounded cleanly above fixed-height HUD panel */}
                                                <div className="ncc-tcg-art">
                                                    <svg
                                                        className="ncc-art-orbit"
                                                        viewBox="0 0 220 220"
                                                        aria-hidden="true"
                                                    >
                                                        <circle
                                                            cx="110"
                                                            cy="110"
                                                            r="84"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.25"
                                                            strokeDasharray="3 6"
                                                        />
                                                        <ellipse
                                                            cx="110"
                                                            cy="110"
                                                            rx="98"
                                                            ry="36"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.15"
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

                                                    {/* Short RANK tab on top, wider Division tab below (clean pyramid silhouette) */}
                                                    <div className="ncc-tcg-tags ncc-reveal ncc-reveal--2">
                                                        <span className="ncc-tcg-code">{rankTag}</span>
                                                        <span className="ncc-tcg-type">{divisionTag}</span>
                                                    </div>
                                                </div>

                                                {/* Sleek navy bottom HUD bar (no description text) */}
                                                <div className="ncc-tcg-hud ncc-reveal ncc-reveal--3">
                                                    <div className="ncc-tcg-bars" aria-hidden="true">
                                                        <span />
                                                        <span />
                                                        <span />
                                                        <span />
                                                    </div>
                                                    <div className="ncc-tcg-stat" aria-hidden="true">
                                                        <span>{numberBadge}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="ncc-holo" aria-hidden="true" />
                                            {isCenter && sweepTick > 0 && (
                                                <span
                                                    key={`front-${sweepTick}`}
                                                    className="ncc-sheen"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="ncc-footer-bar">
                <div className="ncc-dock">
                    <button
                        type="button"
                        className="ncc-nav-btn"
                        onClick={() => goTo(activeIndex - 1)}
                        aria-label={prevLabel}
                        title={prevLabel}
                    >
                        <ArrowLeft size={16} strokeWidth={2.1} />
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
                        <ArrowRight size={16} strokeWidth={2.1} />
                    </button>
                </div>
                <div className="ncc-counter-row" aria-live="polite">
                    <span className="ncc-counter-line" aria-hidden="true" />
                    <span className="ncc-counter">
                        {currentNumber} / {totalNumber}
                    </span>
                    <span className="ncc-counter-line" aria-hidden="true" />
                </div>
            </div>
        </div>
    );
}
