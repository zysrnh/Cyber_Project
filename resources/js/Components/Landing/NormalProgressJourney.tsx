import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
    CheckCircleLinear,
    ChecklistMinimalisticLinear,
    CodeSquareLinear,
    CompassLinear,
    LayersMinimalisticLinear,
    LockKeyholeMinimalisticLinear,
    LockKeyholeMinimalisticUnlockedLinear,
    MedalRibbonStarLinear,
} from '@icons-d2/react';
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

function StageMockup({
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
    const stage = landingContent.features.journey.stages[stageIndex];
    const mockupRef = useRef<HTMLDivElement>(null);
    const [basicPct, setBasicPct] = useState(reducedMotion ? 100 : 0);
    const [unlocked, setUnlocked] = useState(reducedMotion);

    useEffect(() => {
        if (reducedMotion || !animate) {
            if (stageIndex === 2) {
                setBasicPct(100);
                setUnlocked(true);
            }
            return;
        }

        const root = mockupRef.current;
        if (!root) return;

        const ctx = gsap.context(() => {
            if (stageIndex === 0) {
                const rows = root.querySelectorAll('.npj-check-row');
                const checks = root.querySelectorAll('.npj-check-mark');
                gsap.set(rows, { opacity: 0.45, x: -8 });
                gsap.set(checks, { scale: 0.4, opacity: 0 });
                const tl = gsap.timeline({ delay: 0.14 });
                rows.forEach((row, i) => {
                    tl.to(
                        row,
                        { opacity: 1, x: 0, duration: 0.32, ease: 'power2.out' },
                        i * 0.24,
                    ).to(
                        checks[i],
                        { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' },
                        i * 0.24 + 0.08,
                    );
                });
            } else if (stageIndex === 1) {
                const pills = root.querySelectorAll('.npj-choice-pill');
                const activePill = root.querySelector('.npj-choice-pill--selected');
                const card = root.querySelector('.npj-project-card');
                const connector = root.querySelector('.npj-choice-link');

                gsap.set(pills, { opacity: 0.55, y: 6 });
                gsap.set(card, { opacity: 0, y: 14, scale: 0.96 });
                if (connector) gsap.set(connector, { scaleY: 0 });

                const tl = gsap.timeline({ delay: 0.12 });
                tl.to(pills, {
                    opacity: 1,
                    y: 0,
                    duration: 0.3,
                    stagger: 0.07,
                    ease: 'power2.out',
                });
                if (activePill) {
                    tl.to(
                        activePill,
                        { scale: 1.05, duration: 0.24, ease: 'power2.out' },
                        '+=0.05',
                    );
                }
                if (connector) {
                    tl.to(
                        connector,
                        { scaleY: 1, duration: 0.26, ease: 'power2.out' },
                        '-=0.05',
                    );
                }
                tl.to(
                    card,
                    { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' },
                    '-=0.08',
                );
            } else if (stageIndex === 2) {
                setBasicPct(0);
                setUnlocked(false);
                const fill = root.querySelector('.npj-bar-fill');
                const lockWrap = root.querySelector('.npj-lock-wrap');
                const counter = { val: 0 };

                gsap.set(fill, { scaleX: 0 });
                const tl = gsap.timeline({ delay: 0.14 });
                tl.to(fill, {
                    scaleX: 1,
                    duration: 0.95,
                    ease: 'power2.inOut',
                }).to(
                    counter,
                    {
                        val: 100,
                        duration: 0.95,
                        ease: 'power2.inOut',
                        onUpdate: () => setBasicPct(Math.round(counter.val)),
                        onComplete: () => {
                            setBasicPct(100);
                            setUnlocked(true);
                        },
                    },
                    0,
                );
                if (lockWrap) {
                    tl.fromTo(
                        lockWrap,
                        { scale: 0.88 },
                        { scale: 1.08, duration: 0.24, yoyo: true, repeat: 1, ease: 'power2.out' },
                    );
                }
            } else if (stageIndex === 3) {
                const badge = root.querySelector('.npj-badge-card');
                const stars = root.querySelectorAll('.npj-badge-star');
                gsap.set(badge, { opacity: 0, scale: 0.86, y: 10 });
                gsap.set(stars, { opacity: 0, scale: 0.3, rotate: -25 });
                const tl = gsap.timeline({ delay: 0.14 });
                tl.to(badge, {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.45,
                    ease: 'back.out(1.6)',
                }).to(
                    stars,
                    {
                        opacity: 1,
                        scale: 1,
                        rotate: 0,
                        duration: 0.42,
                        stagger: 0.1,
                        ease: 'power3.out',
                    },
                    '-=0.2',
                );
            }
        }, root);

        return () => ctx.revert();
    }, [stageIndex, reducedMotion, animate]);

    if ('items' in stage.mockup) {
        return (
            <div ref={mockupRef} className="npj-mockup npj-mockup--checklist">
                {stage.mockup.items.map((item, idx) => (
                    <div key={idx} className="npj-check-row">
                        <span className="npj-check-box">
                            <span className="npj-check-mark">
                                <CheckCircleLinear size={16} />
                            </span>
                        </span>
                        <span>{item[lang]}</span>
                    </div>
                ))}
            </div>
        );
    }

    if ('choices' in stage.mockup) {
        return (
            <div ref={mockupRef} className="npj-mockup npj-mockup--project">
                <div className="npj-choice-row">
                    {stage.mockup.choices.map((choice, idx) => (
                        <span
                            key={idx}
                            className={`npj-choice-pill ${idx === 0 ? 'npj-choice-pill--selected' : ''}`}
                        >
                            {choice[lang]}
                        </span>
                    ))}
                </div>
                <div className="npj-choice-link" aria-hidden="true" />
                <div className="npj-project-card">
                    <span className="npj-project-icon">
                        <CompassLinear size={18} />
                    </span>
                    <div>
                        <strong>{stage.mockup.cardTitle[lang]}</strong>
                        <small>{stage.mockup.cardMeta[lang]}</small>
                    </div>
                </div>
            </div>
        );
    }

    if ('progressLabel' in stage.mockup) {
        return (
            <div ref={mockupRef} className="npj-mockup npj-mockup--basic">
                <div className="npj-bar-head">
                    <span>{stage.mockup.progressLabel[lang]}</span>
                    <strong>{basicPct}%</strong>
                </div>
                <div className="npj-bar-track">
                    <div
                        className="npj-bar-fill"
                        style={reducedMotion ? { transform: 'scaleX(1)' } : undefined}
                    />
                </div>
                <div className={`npj-lock-row ${unlocked ? 'is-unlocked' : ''}`}>
                    <span className="npj-lock-wrap">
                        {unlocked ? (
                            <LockKeyholeMinimalisticUnlockedLinear size={18} />
                        ) : (
                            <LockKeyholeMinimalisticLinear size={18} />
                        )}
                    </span>
                    <span>
                        {unlocked
                            ? stage.mockup.unlocked[lang]
                            : stage.mockup.nextStage[lang]}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div ref={mockupRef} className="npj-mockup npj-mockup--eval">
            <div className="npj-badge-stage">
                <svg
                    className="npj-badge-star npj-badge-star--tl"
                    viewBox="-16 -16 32 32"
                    aria-hidden="true"
                >
                    <path d={STAR_PATH_D} fill="currentColor" />
                </svg>
                <div className="npj-badge-card">
                    <span className="npj-badge-icon">
                        <MedalRibbonStarLinear size={26} />
                    </span>
                    <div>
                        <strong>{stage.mockup.badgeTitle[lang]}</strong>
                        <small>{stage.mockup.badgeSubtitle[lang]}</small>
                    </div>
                </div>
                <svg
                    className="npj-badge-star npj-badge-star--br"
                    viewBox="-16 -16 32 32"
                    aria-hidden="true"
                >
                    <path d={STAR_PATH_D} fill="currentColor" />
                </svg>
            </div>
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
    const prevStageRef = useRef(activeStage);
    const starLenRef = useRef({ value: 0 });
    const totalLenRef = useRef(1260);
    const tiltXRef = useRef<gsap.QuickToFunc | null>(null);
    const tiltYRef = useRef<gsap.QuickToFunc | null>(null);

    const [nodeCoords, setNodeCoords] = useState(FALLBACK_NODES);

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
            starRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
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

    // Panel content transition with stagger when switching stages
    useEffect(() => {
        const content = panelContentRef.current;
        if (!content || reducedMotion) {
            prevStageRef.current = activeStage;
            return;
        }

        const direction = activeStage >= prevStageRef.current ? 1 : -1;
        prevStageRef.current = activeStage;

        const targets = content.querySelectorAll('[data-npj-anim]');
        const ctx = gsap.context(() => {
            gsap.fromTo(
                targets,
                { opacity: 0, x: direction * 22 },
                {
                    opacity: 1,
                    x: 0,
                    duration: 0.42,
                    stagger: 0.065,
                    ease: 'power3.out',
                    clearProps: 'transform',
                },
            );
        }, content);

        return () => ctx.revert();
    }, [activeStage, reducedMotion]);

    // Setup smooth cursor tilt (max 4 deg) on the desktop glass panel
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
        tiltYRef.current(nx * 8); // max +-4deg
        tiltXRef.current(-ny * 8); // max +-4deg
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
        } else if (event.key === 'Home') {
            event.preventDefault();
            onSelectStage(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            onSelectStage(stages.length - 1);
        }
    };

    const currentStage = stages[activeStage];

    return (
        <div className="npj-section" data-reduced={reducedMotion ? 'true' : 'false'}>
            {/* Parallax ornaments in 3 subtle depth layers */}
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
                <div className="npj-bg-dots" />
                <div className="npj-bg-icon npj-bg-icon--tr">
                    <CodeSquareLinear size={16} />
                </div>
                <div className="npj-bg-icon npj-bg-icon--bl">
                    <LayersMinimalisticLinear size={16} />
                </div>
            </div>

            <div className="npj-shell">
                {/* Top-left heading + max 2-line description */}
                <header className="npj-header">
                    <h2>{journey.heading[lang]}</h2>
                    <p>{journey.description[lang]}</p>
                </header>

                {/* Desktop 100vh pinned journey: curved SVG path + 1 active semi-glass panel */}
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
                            <g ref={starRef} className="npj-star-marker">
                                <path d={STAR_PATH_D} fill="currentColor" />
                            </g>
                        </svg>

                        {/* 4 interactive stage nodes positioned directly on the curve */}
                        <div className="npj-nodes" role="tablist" aria-label={journey.heading[lang]}>
                            {stages.map((stage, idx) => {
                                const coord = nodeCoords[idx] ?? FALLBACK_NODES[idx];
                                const isActive = idx === activeStage;
                                const isPassed = idx < activeStage;

                                return (
                                    <button
                                        key={stage.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        tabIndex={isActive ? 0 : -1}
                                        className={`npj-node ${isActive ? 'is-active' : ''} ${
                                            isPassed ? 'is-passed' : ''
                                        }`}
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

                    {/* Active stage semi-glass panel with subtle cursor tilt */}
                    <div className="npj-panel-stage">
                        <div
                            ref={panelRef}
                            className="npj-panel"
                            role="tabpanel"
                            aria-live="polite"
                            onMouseMove={handlePanelMove}
                            onMouseLeave={handlePanelLeave}
                        >
                            <div ref={panelContentRef} key={currentStage.id} className="npj-panel-grid">
                                <div className="npj-panel-copy">
                                    <h3 data-npj-anim>{currentStage.title[lang]}</h3>
                                    <p data-npj-anim>{currentStage.description[lang]}</p>
                                </div>
                                <div className="npj-panel-visual" data-npj-anim>
                                    <StageMockup
                                        stageIndex={activeStage}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                        animate={isActiveSlide}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Recurring daily activity loop (separate from the 4 stages) */}
                        <div className="npj-loop" aria-label={`${journey.recurring.from[lang]} → ${journey.recurring.to[lang]}`}>
                            <svg className="npj-loop-svg" viewBox="0 0 360 44" fill="none" aria-hidden="true">
                                <rect
                                    x="1"
                                    y="1"
                                    width="358"
                                    height="42"
                                    rx="21"
                                    stroke="currentColor"
                                    strokeOpacity="0.28"
                                    strokeWidth="1"
                                    strokeDasharray="4 6"
                                />
                                <rect
                                    className="npj-loop-orb"
                                    x="1"
                                    y="1"
                                    width="358"
                                    height="42"
                                    rx="21"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    pathLength={100}
                                />
                            </svg>
                            <span className="npj-loop-text">
                                <ChecklistMinimalisticLinear size={14} />
                                {journey.recurring.from[lang]}
                                <span className="npj-loop-arrow" aria-hidden="true">→</span>
                                {journey.recurring.to[lang]}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Mobile (<768px): vertical path on left + 4 stacked cards */}
                <div className="npj-mobile">
                    <div className="npj-mobile-timeline">
                        {stages.map((stage, idx) => (
                            <article key={stage.id} className="npj-mobile-card">
                                <span className="npj-mobile-dot" aria-hidden="true" />
                                <div className="npj-mobile-body">
                                    <h3>{stage.title[lang]}</h3>
                                    <p>{stage.description[lang]}</p>
                                    <StageMockup
                                        stageIndex={idx}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                        animate={isActiveSlide}
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                    <div className="npj-loop npj-loop--mobile">
                        <span className="npj-loop-text">
                            <ChecklistMinimalisticLinear size={14} />
                            {journey.recurring.from[lang]}
                            <span className="npj-loop-arrow" aria-hidden="true">→</span>
                            {journey.recurring.to[lang]}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
