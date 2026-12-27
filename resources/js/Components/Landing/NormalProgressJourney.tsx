import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { landingContent, pickText, type LandingLang } from '@/Pages/Landing/landingContent';

export interface NormalProgressJourneyProps {
    lang: LandingLang;
    activeStage: number;
    onSelectStage: (index: number) => void;
    completed?: boolean;
}

// Full-canvas 1440x900 matching Hero's viewBox; enters at (0, 223) with matching tangent (+1.21)
const JOURNEY_PATH_D =
    'M 0 223 C 140 392, 230 475, 420 462 C 610 448, 720 558, 920 518 C 1100 482, 1240 432, 1440 450';
const NODE_FRACTIONS = [0.12, 0.28, 0.44, 0.60, 0.76, 0.91];
const FALLBACK_NODES = [
    { x: 150, y: 385 },
    { x: 370, y: 462 },
    { x: 600, y: 482 },
    { x: 835, y: 528 },
    { x: 1070, y: 486 },
    { x: 1300, y: 444 },
];
const STAR_PATH_D = 'M 0 -13 Q 1 -1 13 0 Q 1 1 0 13 Q -1 1 -13 0 Q -1 -1 0 -13 Z';

function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    return reduced;
}

export function NormalProgressJourney({
    lang,
    activeStage,
    onSelectStage,
    completed = false,
}: NormalProgressJourneyProps) {
    const journey = landingContent.features.journey;
    const stages = landingContent.features.questBoard.items;
    const reducedMotion = usePrefersReducedMotion();

    const pathRef = useRef<SVGPathElement>(null);
    const starRef = useRef<SVGGElement>(null);
    const loopRef = useRef<SVGGElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const panelContentRef = useRef<HTMLDivElement>(null);
    const starLenRef = useRef({ value: 0 });
    const totalLenRef = useRef(1260);
    const tiltXRef = useRef<gsap.QuickToFunc | null>(null);
    const tiltYRef = useRef<gsap.QuickToFunc | null>(null);

    const [nodeCoords, setNodeCoords] = useState(FALLBACK_NODES);
    const [displayedStage, setDisplayedStage] = useState(activeStage);
    const hasAnimatedStageRef = useRef(false);
    const directionRef = useRef<1 | -1>(1);

    // Measure SVG curve & compute exact coordinates for all 6 stage nodes
    useEffect(() => {
        const path = pathRef.current;
        if (!path) return;
        const len = path.getTotalLength();
        totalLenRef.current = len;

        const computed = NODE_FRACTIONS.map((fraction) => {
            const pt = path.getPointAtLength(fraction * len);
            return { x: pt.x, y: pt.y };
        });
        setNodeCoords(computed);

        const initialLen = NODE_FRACTIONS[activeStage] * len;
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len - initialLen}`;
        starLenRef.current.value = initialLen;
        const pt = path.getPointAtLength(initialLen);
        const tr = `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`;
        starRef.current?.setAttribute('transform', tr);
        loopRef.current?.setAttribute('transform', tr);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Animate solid path stroke reveal + traveling 4-point star & under-node loop along the curve
    // Note: Do NOT use ctx.revert() here — reverting snaps strokeDashoffset & starLenRef back to
    // the previous tween's start value, which cuts off backward transitions.
    useEffect(() => {
        const path = pathRef.current;
        const star = starRef.current;
        const loop = loopRef.current;
        if (!path || !star) return;

        const len = totalLenRef.current || path.getTotalLength();
        const targetLen = completed ? len : NODE_FRACTIONS[activeStage] * len;
        const starTargetLen = NODE_FRACTIONS[activeStage] * len;

        gsap.killTweensOf(path);
        gsap.killTweensOf(starLenRef.current);

        if (reducedMotion) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${len - targetLen}`;
            starLenRef.current.value = starTargetLen;
            const pt = path.getPointAtLength(starTargetLen);
            const tr = `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`;
            star.setAttribute('transform', tr);
            loop?.setAttribute('transform', tr);
            return;
        }

        const pathTween = gsap.to(path, {
            strokeDashoffset: len - targetLen,
            duration: 0.48,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        const starTween = gsap.to(starLenRef.current, {
            value: starTargetLen,
            duration: 0.48,
            ease: 'power2.inOut',
            overwrite: 'auto',
            onUpdate: () => {
                const pt = path.getPointAtLength(starLenRef.current.value);
                const tr = `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`;
                star.setAttribute('transform', tr);
                loop?.setAttribute('transform', tr);
            },
        });

        return () => {
            pathTween.kill();
            starTween.kill();
        };
    }, [activeStage, completed, reducedMotion]);

    // Phase 1: Exit old content in motion direction when activeStage changes
    useEffect(() => {
        const el = panelContentRef.current;
        if (activeStage === displayedStage) {
            if (el && hasAnimatedStageRef.current) {
                gsap.killTweensOf(el);
                gsap.to(el, {
                    opacity: 1,
                    x: 0,
                    duration: 0.2,
                    ease: 'power2.out',
                    clearProps: 'transform',
                });
            }
            return;
        }
        directionRef.current = activeStage > displayedStage ? 1 : -1;
        if (!el) {
            setDisplayedStage(activeStage);
            return;
        }

        hasAnimatedStageRef.current = true;
        gsap.killTweensOf(el);
        const tween = gsap.to(el, {
            opacity: 0,
            x: reducedMotion ? 0 : directionRef.current * -18,
            duration: reducedMotion ? 0.12 : 0.14,
            ease: 'power2.in',
            onComplete: () => setDisplayedStage(activeStage),
        });

        return () => {
            tween.kill();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeStage, reducedMotion]);

    // Phase 2: Enter new content smoothly from opposite side of motion direction
    useEffect(() => {
        const el = panelContentRef.current;
        if (!el) return;
        if (!hasAnimatedStageRef.current) {
            el.style.opacity = '1';
            el.style.transform = 'none';
            return;
        }

        gsap.killTweensOf(el);
        const tween = gsap.fromTo(
            el,
            { opacity: 0, x: reducedMotion ? 0 : directionRef.current * 22 },
            {
                opacity: 1,
                x: 0,
                duration: reducedMotion ? 0.2 : 0.28,
                ease: 'power2.out',
                clearProps: 'transform',
            },
        );

        return () => {
            tween.kill();
        };
    }, [displayedStage, reducedMotion]);

    // Smooth cursor tilt (max 3 deg) on the active stage block
    useEffect(() => {
        const panel = panelRef.current;
        if (!panel || reducedMotion) return;

        const ctx = gsap.context(() => {
            tiltXRef.current = gsap.quickTo(panel, 'rotationX', {
                duration: 0.4,
                ease: 'power2.out',
            });
            tiltYRef.current = gsap.quickTo(panel, 'rotationY', {
                duration: 0.4,
                ease: 'power2.out',
            });
        }, panel);

        return () => {
            tiltXRef.current = null;
            tiltYRef.current = null;
            ctx.revert();
        };
    }, [reducedMotion]);

    const handlePanelMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (reducedMotion || !tiltXRef.current || !tiltYRef.current) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        tiltYRef.current(nx * 6);
        tiltXRef.current(-ny * 6);
    };

    const handlePanelLeave = () => {
        tiltXRef.current?.(0);
        tiltYRef.current?.(0);
    };

    const handleNodeKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            onSelectStage(Math.min(stages.length - 1, index + 1));
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            onSelectStage(Math.max(0, index - 1));
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelectStage(index);
        } else if (event.key === 'Home') {
            event.preventDefault();
            onSelectStage(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            onSelectStage(stages.length - 1);
        }
    };

    const currentItem = stages[displayedStage];
    const relativeLoopD = 'M -16 10 C -58 54, 58 54, 16 10';
    const stageIndexLabel = String(displayedStage + 1).padStart(2, '0');

    return (
        <div className="npj-section" data-reduced={reducedMotion ? 'true' : 'false'}>
            {/* Subtle editorial background accents in the open upper sky */}
            <div className="npj-bg" aria-hidden="true">
                <span className="npj-watermark">{stageIndexLabel}</span>
                <svg className="npj-bg-orbit" viewBox="0 0 260 260" fill="none">
                    <circle cx="130" cy="130" r="108" stroke="currentColor" strokeDasharray="3 7" />
                    <ellipse
                        cx="130"
                        cy="130"
                        rx="124"
                        ry="46"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        transform="rotate(-24 130 130)"
                    />
                </svg>
                <div className="npj-bg-dots" />
                <div className="npj-bg-cross">+</div>
            </div>

            <div className="npj-shell">
                {/* Top-right heading + max 2-line description */}
                <header className="npj-header">
                    <h2>{journey.heading[lang]}</h2>
                    <p>{journey.description[lang]}</p>
                </header>

                {/* Desktop 100vh pinned journey */}
                <div className="npj-desktop">
                    <div className="npj-track-wrap">
                        <svg
                            className="npj-svg"
                            viewBox="0 0 1440 900"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <path
                                className="npj-path-dashed"
                                d={JOURNEY_PATH_D}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.4"
                            />
                            <path
                                ref={pathRef}
                                className="npj-path-solid"
                                d={JOURNEY_PATH_D}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                            <g ref={loopRef}>
                                <path
                                    className="npj-node-loop-track"
                                    d={relativeLoopD}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeDasharray="3 5"
                                />
                                <path
                                    className="npj-node-loop-orb"
                                    d={relativeLoopD}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    pathLength={100}
                                />
                            </g>
                            <g ref={starRef} className="npj-star-marker">
                                <path d={STAR_PATH_D} fill="currentColor" />
                            </g>
                        </svg>

                        {/* 6 interactive stage nodes matching RPG questBoard points */}
                        <div className="npj-nodes" role="tablist" aria-label={journey.heading[lang]}>
                            {stages.map((item, idx) => {
                                const coord = nodeCoords[idx] ?? FALLBACK_NODES[idx];
                                const isActive = idx === activeStage;
                                const isPassed = idx < activeStage;
                                const isUpcoming = idx > activeStage;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        tabIndex={isActive ? 0 : -1}
                                        className={`npj-node ${isActive ? 'is-active' : ''} ${
                                            isPassed ? 'is-passed' : ''
                                        } ${isUpcoming ? 'is-upcoming' : ''}`}
                                        style={{
                                            left: `${(coord.x / 1440) * 100}%`,
                                            top: `${(coord.y / 900) * 100}%`,
                                        }}
                                        onClick={() => onSelectStage(idx)}
                                        onKeyDown={(e) => handleNodeKeyDown(e, idx)}
                                    >
                                        <span className="npj-node-orbit" aria-hidden="true" />
                                        <span className="npj-node-dot" aria-hidden="true" />
                                        <span className="npj-node-label">
                                            {pickText(item.title, 'normal', lang)}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Open editorial active stage copy directly on canvas */}
                    <div className="npj-panel-stage">
                        <div
                            ref={panelRef}
                            className="npj-panel"
                            role="tabpanel"
                            aria-live="polite"
                            onMouseMove={handlePanelMove}
                            onMouseLeave={handlePanelLeave}
                        >
                            <div ref={panelContentRef} className="npj-panel-copy npj-panel-copy--open">
                                <h3>{pickText(currentItem.title, 'normal', lang)}</h3>
                                <p>{pickText(currentItem.summary, 'normal', lang)}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile (<768px): vertical path on left + 6 stacked items */}
                <div className="npj-mobile">
                    <div className="npj-mobile-timeline">
                        {stages.map((item) => (
                            <article key={item.id} className="npj-mobile-card">
                                <span className="npj-mobile-dot" aria-hidden="true" />
                                <div className="npj-mobile-body">
                                    <h3>{pickText(item.title, 'normal', lang)}</h3>
                                    <p>{pickText(item.summary, 'normal', lang)}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
