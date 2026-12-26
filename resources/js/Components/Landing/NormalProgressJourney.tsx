import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { landingContent, type LandingLang } from '@/Pages/Landing/landingContent';

export interface NormalProgressJourneyProps {
    lang: LandingLang;
    activeStage: number;
    onSelectStage: (index: number) => void;
    isActiveSlide: boolean;
}

const JOURNEY_PATH_D =
    'M 0 92 C 165 24, 295 148, 430 88 C 565 28, 700 150, 845 86 C 970 34, 1085 128, 1200 88';
const NODE_FRACTIONS = [0.14, 0.38, 0.62, 0.86];
const FALLBACK_NODES = [
    { x: 168, y: 69 },
    { x: 456, y: 78 },
    { x: 744, y: 112 },
    { x: 1032, y: 80 },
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

function getStageResultLine(stageIndex: number, lang: LandingLang): string {
    const stage = landingContent.features.journey.stages[stageIndex];
    if ('items' in stage.mockup) {
        return stage.mockup.items[stage.mockup.items.length - 1][lang];
    }
    if ('cardTitle' in stage.mockup) {
        return `${stage.mockup.cardTitle[lang]} · ${stage.mockup.cardMeta[lang]}`;
    }
    if ('progressLabel' in stage.mockup) {
        return `${stage.mockup.progressLabel[lang]} · ${stage.mockup.unlocked[lang]}`;
    }
    return `${stage.mockup.badgeTitle[lang]} · ${stage.mockup.badgeSubtitle[lang]}`;
}

function CertificateMockup({
    stageIndex,
    lang,
    reducedMotion,
    animate,
}: {
    stageIndex: number;
    lang: LandingLang;
    reducedMotion: boolean;
    animate: boolean;
}) {
    const fillRef = useRef<HTMLDivElement>(null);
    const starRef = useRef<SVGSVGElement>(null);
    const resultLine = getStageResultLine(stageIndex, lang);

    useEffect(() => {
        const fill = fillRef.current;
        const star = starRef.current;
        if (!fill || !star) return;

        if (reducedMotion || !animate) {
            fill.style.transform = 'scaleX(1)';
            star.style.opacity = '1';
            star.style.transform = 'scale(1)';
            return;
        }

        const ctx = gsap.context(() => {
            gsap.fromTo(
                star,
                { scale: 0.72, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.44, ease: 'power3.out', delay: 0.1 },
            );
            gsap.fromTo(
                fill,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.56, ease: 'power3.out', delay: 0.16 },
            );
        });

        return () => ctx.revert();
    }, [stageIndex, reducedMotion, animate]);

    return (
        <div className="npj-cert">
            <div className="npj-cert-emblem" aria-hidden="true">
                <svg ref={starRef} viewBox="-18 -18 36 36" className="npj-cert-star">
                    <path d={STAR_PATH_D} fill="currentColor" />
                </svg>
            </div>
            <div className="npj-cert-bar-track" aria-hidden="true">
                <div ref={fillRef} className="npj-cert-bar-fill" />
            </div>
            <p className="npj-cert-result">{resultLine}</p>
        </div>
    );
}

export function NormalProgressJourney({
    lang,
    activeStage,
    onSelectStage,
    isActiveSlide,
}: NormalProgressJourneyProps) {
    const journey = landingContent.features.journey;
    const stages = journey.stages;
    const reducedMotion = usePrefersReducedMotion();

    const pathRef = useRef<SVGPathElement>(null);
    const starRef = useRef<SVGGElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const panelContentRef = useRef<HTMLDivElement>(null);
    const starLenRef = useRef({ value: 0 });
    const totalLenRef = useRef(1260);
    const tiltXRef = useRef<gsap.QuickToFunc | null>(null);
    const tiltYRef = useRef<gsap.QuickToFunc | null>(null);

    const [nodeCoords, setNodeCoords] = useState(FALLBACK_NODES);
    const [displayedStage, setDisplayedStage] = useState(activeStage);
    const hasAnimatedStageRef = useRef(false);

    // Measure SVG curve & compute exact coordinates for all 4 stage nodes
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
        if (starRef.current) {
            const pt = path.getPointAtLength(initialLen);
            starRef.current.setAttribute(
                'transform',
                `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Animate solid path stroke reveal + traveling 4-point star along the curve
    useEffect(() => {
        const path = pathRef.current;
        const star = starRef.current;
        if (!path || !star) return;

        const len = totalLenRef.current || path.getTotalLength();
        const targetLen = NODE_FRACTIONS[activeStage] * len;

        if (reducedMotion) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${len - targetLen}`;
            starLenRef.current.value = targetLen;
            const pt = path.getPointAtLength(targetLen);
            star.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
            return;
        }

        const ctx = gsap.context(() => {
            gsap.to(path, {
                strokeDashoffset: len - targetLen,
                duration: 0.56,
                ease: 'power3.out',
            });
            gsap.to(starLenRef.current, {
                value: targetLen,
                duration: 0.56,
                ease: 'power3.out',
                onUpdate: () => {
                    const pt = path.getPointAtLength(starLenRef.current.value);
                    star.setAttribute(
                        'transform',
                        `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
                    );
                },
            });
        });

        return () => ctx.revert();
    }, [activeStage, reducedMotion]);

    // Phase 1: Exit old content to left when activeStage changes
    useEffect(() => {
        if (activeStage === displayedStage) return;
        const el = panelContentRef.current;
        if (!el) {
            setDisplayedStage(activeStage);
            return;
        }

        hasAnimatedStageRef.current = true;
        gsap.killTweensOf(el);
        const tween = gsap.to(el, {
            opacity: 0,
            x: reducedMotion ? 0 : -24,
            duration: reducedMotion ? 0.14 : 0.18,
            ease: 'power2.in',
            onComplete: () => setDisplayedStage(activeStage),
        });

        return () => {
            tween.kill();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeStage, reducedMotion]);

    // Phase 2: Enter new content from right once displayedStage updates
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
            { opacity: 0, x: reducedMotion ? 0 : 28 },
            {
                opacity: 1,
                x: 0,
                duration: reducedMotion ? 0.22 : 0.34,
                ease: 'power3.out',
                clearProps: 'transform',
            },
        );

        return () => {
            tween.kill();
        };
    }, [displayedStage, reducedMotion]);

    // Smooth cursor tilt (max 4 deg) on the desktop semi-glass panel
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
        tiltYRef.current(nx * 8);
        tiltXRef.current(-ny * 8);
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

    const currentStage = stages[displayedStage];
    const activeCoord = nodeCoords[activeStage] ?? FALLBACK_NODES[activeStage];

    // Small curved loop hanging from beneath the active node and returning to the path
    const loopLeft = activeCoord.x - 16;
    const loopRight = activeCoord.x + 16;
    const loopY = activeCoord.y + 10;
    const activeLoopD = `M ${loopLeft} ${loopY} C ${activeCoord.x - 74} ${loopY + 58}, ${
        activeCoord.x + 74
    } ${loopY + 58}, ${loopRight} ${loopY}`;

    return (
        <div className="npj-section" data-reduced={reducedMotion ? 'true' : 'false'}>
            {/* Only top-right orbit ornament (2 subtle parallax layers) */}
            <div className="npj-bg" aria-hidden="true">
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
            </div>

            <div className="npj-shell">
                {/* Top-left heading + max 2-line description (unchanged) */}
                <header className="npj-header">
                    <h2>{journey.heading[lang]}</h2>
                    <p>{journey.description[lang]}</p>
                </header>

                {/* Desktop 100vh pinned journey */}
                <div className="npj-desktop">
                    <div className="npj-track-wrap">
                        <svg
                            className="npj-svg"
                            viewBox="0 0 1200 180"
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
                            {/* Curved recurring loop hanging below the active node */}
                            <path
                                className="npj-node-loop-track"
                                d={activeLoopD}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.25"
                                strokeDasharray="3 5"
                            />
                            <path
                                className="npj-node-loop-orb"
                                d={activeLoopD}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                pathLength={100}
                            />
                            <g ref={starRef} className="npj-star-marker">
                                <path d={STAR_PATH_D} fill="currentColor" />
                            </g>
                        </svg>

                        {/* 4 interactive stage nodes on the curve */}
                        <div className="npj-nodes" role="tablist" aria-label={journey.heading[lang]}>
                            {stages.map((stage, idx) => {
                                const coord = nodeCoords[idx] ?? FALLBACK_NODES[idx];
                                const isActive = idx === activeStage;
                                const isPassed = idx < activeStage;
                                const isUpcoming = idx > activeStage;

                                return (
                                    <button
                                        key={stage.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        tabIndex={isActive ? 0 : -1}
                                        className={`npj-node ${isActive ? 'is-active' : ''} ${
                                            isPassed ? 'is-passed' : ''
                                        } ${isUpcoming ? 'is-upcoming' : ''}`}
                                        style={{
                                            left: `${(coord.x / 1200) * 100}%`,
                                            top: `${(coord.y / 180) * 100}%`,
                                        }}
                                        onClick={() => onSelectStage(idx)}
                                        onKeyDown={(e) => handleNodeKeyDown(e, idx)}
                                    >
                                        <span className="npj-node-orbit" aria-hidden="true" />
                                        <span className="npj-node-dot" aria-hidden="true" />
                                        <span className="npj-node-label">{stage.title[lang]}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Loop caption positioned cleanly beneath the active loop arc */}
                    <div className="npj-loop-caption" aria-label={`${journey.recurring.from[lang]} → ${journey.recurring.to[lang]}`}>
                        <span>{journey.recurring.from[lang]}</span>
                        <span className="npj-loop-arrow" aria-hidden="true">→</span>
                        <span>{journey.recurring.to[lang]}</span>
                    </div>

                    {/* Single unified semi-glass panel (no nested boxes) */}
                    <div className="npj-panel-stage">
                        <div
                            ref={panelRef}
                            className="npj-panel"
                            role="tabpanel"
                            aria-live="polite"
                            onMouseMove={handlePanelMove}
                            onMouseLeave={handlePanelLeave}
                        >
                            <div ref={panelContentRef} className="npj-panel-grid">
                                <div className="npj-panel-copy">
                                    <h3>{currentStage.title[lang]}</h3>
                                    <p>{currentStage.description[lang]}</p>
                                </div>
                                <div className="npj-panel-visual">
                                    <CertificateMockup
                                        stageIndex={displayedStage}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                        animate={isActiveSlide}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile (<768px): vertical path on left + 4 stacked cards + 1-line loop */}
                <div className="npj-mobile">
                    <div className="npj-mobile-timeline">
                        {stages.map((stage, idx) => (
                            <article key={stage.id} className="npj-mobile-card">
                                <span className="npj-mobile-dot" aria-hidden="true" />
                                <div className="npj-mobile-body">
                                    <h3>{stage.title[lang]}</h3>
                                    <p>{stage.description[lang]}</p>
                                    <CertificateMockup
                                        stageIndex={idx}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                        animate={isActiveSlide}
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                    <p className="npj-mobile-loop">
                        {journey.recurring.from[lang]} → {journey.recurring.to[lang]}
                    </p>
                </div>
            </div>
        </div>
    );
}
