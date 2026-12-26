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

function MiniProjectPreview({ variant }: { variant: number }) {
    const type = variant % 4;

    if (type === 0) {
        return (
            <div className="ncc-preview" aria-hidden="true">
                <div className="ncc-preview-bar">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="ncc-preview-cols">
                    <span className="ncc-preview-side" />
                    <span className="ncc-preview-main">
                        <b className="ncc-preview-line ncc-preview-line--lg" />
                        <b className="ncc-preview-line" />
                        <b className="ncc-preview-grid">
                            <em />
                            <em />
                        </b>
                    </span>
                </div>
            </div>
        );
    }

    if (type === 1) {
        return (
            <div className="ncc-preview" aria-hidden="true">
                <div className="ncc-preview-bar">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="ncc-preview-flow">
                    <span className="ncc-preview-pill" />
                    <span className="ncc-preview-wire" />
                    <span className="ncc-preview-pill ncc-preview-pill--accent" />
                    <span className="ncc-preview-wire" />
                    <span className="ncc-preview-pill" />
                </div>
                <div className="ncc-preview-rows">
                    <b className="ncc-preview-line ncc-preview-line--lg" />
                    <b className="ncc-preview-line" />
                </div>
            </div>
        );
    }

    if (type === 2) {
        return (
            <div className="ncc-preview" aria-hidden="true">
                <div className="ncc-preview-bar">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="ncc-preview-rows">
                    <span className="ncc-preview-input">
                        <b className="ncc-preview-line" />
                        <em className="ncc-preview-dot" />
                    </span>
                    <span className="ncc-preview-input">
                        <b className="ncc-preview-line ncc-preview-line--lg" />
                        <em className="ncc-preview-dot ncc-preview-dot--ok" />
                    </span>
                    <span className="ncc-preview-cta" />
                </div>
            </div>
        );
    }

    return (
        <div className="ncc-preview" aria-hidden="true">
            <div className="ncc-preview-bar">
                <i />
                <i />
                <i />
            </div>
            <div className="ncc-preview-cards">
                <span className="ncc-preview-tile ncc-preview-tile--accent" />
                <span className="ncc-preview-tile" />
                <span className="ncc-preview-tile" />
                <span className="ncc-preview-tile" />
            </div>
        </div>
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

    const goTo = useCallback(
        (nextIndex: number) => {
            const normalized = ((nextIndex % cards.length) + cards.length) % cards.length;
            setIsFlipped(false);
            setActiveIndex(normalized);
        },
        [cards.length, setActiveIndex],
    );

    const toggleFlip = useCallback(() => {
        setIsFlipped((prev) => {
            if (!prev) setSweepTick((n) => n + 1);
            return !prev;
        });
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

    // Update CSS vars --mx, --my, --rx, --ry directly on DOM (zero React re-render)
    const handleCardPointerMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!finePointerRef.current || reducedMotionRef.current) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        const ry = (px - 0.5) * 16; // max +-8deg
        const rx = (0.5 - py) * 16; // max +-8deg
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    };

    const handleCardPointerLeave = (event: React.MouseEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '50%');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
    };

    const prevLabel = pickText(landingContent.classes.prev, 'normal', lang);
    const nextLabel = pickText(landingContent.classes.next, 'normal', lang);
    const openLabel = pickText(landingContent.classes.revealCta, 'normal', lang);
    const closeLabel = pickText(landingContent.classes.closeCta, 'normal', lang);
    const headingText = pickText(landingContent.classes.heading, 'normal', lang);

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
            <header className="ncc-header">
                <h2>{headingText}</h2>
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

                    const tierText = pickText(card.tier, 'normal', lang);
                    const nameText = pickText(card.name, 'normal', lang);
                    const summaryText = pickText(card.summary, 'normal', lang);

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
                                <button
                                    type="button"
                                    className={`ncc-card ${flipped ? 'is-flipped' : ''}`}
                                    tabIndex={isCenter ? 0 : -1}
                                    aria-pressed={isCenter ? flipped : undefined}
                                    aria-label={
                                        isCenter
                                            ? `${nameText} — ${flipped ? closeLabel : openLabel}`
                                            : nameText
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
                                        {/* Back Face (closed): Periwinkle gradient + holographic cursor foil + Hero navy 4-point star */}
                                        <div className="ncc-face ncc-face--back">
                                            <div className="ncc-holo" aria-hidden="true" />
                                            <svg
                                                className="ncc-back-star"
                                                viewBox="-44 -44 88 88"
                                                aria-hidden="true"
                                            >
                                                <path d={HERO_STAR_D} fill="currentColor" />
                                            </svg>
                                        </div>

                                        {/* Front Face (open): Glossy white + tier badge + mini UI preview + name & summary */}
                                        <div className="ncc-face ncc-face--front">
                                            {flipped && (
                                                <span
                                                    key={sweepTick}
                                                    className="ncc-sheen"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span className="ncc-tier-badge ncc-reveal ncc-reveal--1">
                                                {tierText}
                                            </span>
                                            <div className="ncc-reveal ncc-reveal--2">
                                                <MiniProjectPreview variant={index} />
                                            </div>
                                            <div className="ncc-front-copy ncc-reveal ncc-reveal--3">
                                                <h3>{nameText}</h3>
                                                <p>{summaryText}</p>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="ncc-controls">
                <button
                    type="button"
                    className="ncc-nav-btn"
                    onClick={() => goTo(activeIndex - 1)}
                    aria-label={prevLabel}
                    title={prevLabel}
                >
                    <ArrowLeft size={18} />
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
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
}
