import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
    CheckCircleLinear,
    CompassLinear,
    LockKeyholeMinimalisticLinear,
    LockKeyholeMinimalisticUnlockedLinear,
    MedalRibbonStarLinear,
    NotebookMinimalisticLinear,
    VerifiedCheckLinear,
} from '@icons-d2/react';
import { landingContent, pickText, type LandingLang } from '@/Pages/Landing/landingContent';

export interface NormalProgressJourneyProps {
    lang: LandingLang;
    activeStage: number;
    onSelectStage: (index: number) => void;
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

const STAGE_VISUAL_COPY = {
    daily: {
        id: ['Log pagi · Struktur halaman', 'Log siang · Integrasi data', 'Terkirim ke sistem'],
        en: ['Morning log · Page structure', 'Midday log · Data integration', 'Synced to workspace'],
    },
    foundation: {
        id: ['Komponen antarmuka responsif', 'Pengolahan data CRUD', 'Ulasan praktik bersama mentor'],
        en: ['Responsive UI components', 'CRUD data-handling flow', 'Hands-on mentor review'],
    },
    project: {
        choices: {
            id: ['Antarmuka Web', 'Sistem Data', 'Automasi'],
            en: ['Web Interface', 'Data System', 'Automation'],
        },
        title: { id: 'Aplikasi Web Personal', en: 'Personal Web App' },
        meta: { id: 'Dipilih dari hasil kuesioner', en: 'Matched from interest survey' },
    },
    basic: {
        label: { id: 'Target tahap Basic', en: 'Basic stage targets' },
        locked: { id: 'Tahap lanjutan', en: 'Next tier' },
        unlocked: { id: 'Siap lanjut tahap berikutnya', en: 'Ready for next tier' },
    },
    review: {
        id: [
            { role: 'Mentor', note: 'Progres modul terverifikasi' },
            { role: 'Pembina Sekolah', note: 'Capaian PKL terpantau rutin' },
        ],
        en: [
            { role: 'Mentor', note: 'Module progress verified' },
            { role: 'School Advisor', note: 'Internship milestones tracked' },
        ],
    },
    evaluation: {
        title: { id: 'Kelulusan Unggulan', en: 'Honors Graduation' },
        meta: { id: 'Rekomendasi kerja prioritas', en: 'Priority career recommendation' },
    },
} as const;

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

function StageVisual({
    stageIndex,
    lang,
    reducedMotion,
}: {
    stageIndex: number;
    lang: LandingLang;
    reducedMotion: boolean;
}) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [pct, setPct] = useState(reducedMotion ? 100 : 0);
    const [unlocked, setUnlocked] = useState(reducedMotion);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        if (reducedMotion) {
            if (stageIndex === 3) {
                setPct(100);
                setUnlocked(true);
            }
            return;
        }

        const ctx = gsap.context(() => {
            if (stageIndex === 0 || stageIndex === 1 || stageIndex === 4) {
                const rows = root.querySelectorAll('.npj-vis-row');
                gsap.fromTo(
                    rows,
                    { opacity: 0, x: 10 },
                    {
                        opacity: 1,
                        x: 0,
                        duration: 0.34,
                        stagger: 0.1,
                        ease: 'power2.out',
                        clearProps: 'transform',
                    },
                );
            } else if (stageIndex === 2) {
                const pills = root.querySelectorAll('.npj-vis-pill');
                const target = root.querySelector('.npj-vis-target');
                gsap.fromTo(
                    pills,
                    { opacity: 0, y: 6 },
                    { opacity: 1, y: 0, duration: 0.28, stagger: 0.06, ease: 'power2.out' },
                );
                if (target) {
                    gsap.fromTo(
                        target,
                        { opacity: 0, y: 10 },
                        { opacity: 1, y: 0, duration: 0.36, delay: 0.16, ease: 'power3.out' },
                    );
                }
            } else if (stageIndex === 3) {
                setPct(0);
                setUnlocked(false);
                const fill = root.querySelector('.npj-vis-bar-fill');
                const counter = { val: 0 };
                if (fill) {
                    gsap.fromTo(
                        fill,
                        { scaleX: 0 },
                        { scaleX: 1, duration: 0.85, ease: 'power2.inOut', delay: 0.08 },
                    );
                }
                gsap.to(counter, {
                    val: 100,
                    duration: 0.85,
                    delay: 0.08,
                    ease: 'power2.inOut',
                    onUpdate: () => setPct(Math.round(counter.val)),
                    onComplete: () => {
                        setPct(100);
                        setUnlocked(true);
                    },
                });
            } else if (stageIndex === 5) {
                const emblem = root.querySelector('.npj-vis-emblem');
                if (emblem) {
                    gsap.fromTo(
                        emblem,
                        { opacity: 0, scale: 0.88 },
                        { opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.6)' },
                    );
                }
            }
        }, root);

        return () => ctx.revert();
    }, [stageIndex, reducedMotion]);

    if (stageIndex === 0) {
        return (
            <div ref={rootRef} className="npj-vis npj-vis--list">
                {STAGE_VISUAL_COPY.daily[lang].map((line, i) => (
                    <div key={i} className="npj-vis-row">
                        <span className={`npj-vis-dot ${i === 2 ? 'is-live' : ''}`} />
                        <NotebookMinimalisticLinear size={15} className="npj-vis-ico" />
                        <span>{line}</span>
                    </div>
                ))}
            </div>
        );
    }

    if (stageIndex === 1) {
        return (
            <div ref={rootRef} className="npj-vis npj-vis--list">
                {STAGE_VISUAL_COPY.foundation[lang].map((line, i) => (
                    <div key={i} className="npj-vis-row">
                        <CheckCircleLinear size={16} className="npj-vis-ico" />
                        <span>{line}</span>
                    </div>
                ))}
            </div>
        );
    }

    if (stageIndex === 2) {
        return (
            <div ref={rootRef} className="npj-vis npj-vis--project">
                <div className="npj-vis-pills">
                    {STAGE_VISUAL_COPY.project.choices[lang].map((choice, i) => (
                        <span
                            key={i}
                            className={`npj-vis-pill ${i === 0 ? 'is-selected' : ''}`}
                        >
                            {choice}
                        </span>
                    ))}
                </div>
                <div className="npj-vis-target">
                    <CompassLinear size={18} className="npj-vis-ico" />
                    <div>
                        <strong>{STAGE_VISUAL_COPY.project.title[lang]}</strong>
                        <small>{STAGE_VISUAL_COPY.project.meta[lang]}</small>
                    </div>
                </div>
            </div>
        );
    }

    if (stageIndex === 3) {
        return (
            <div ref={rootRef} className="npj-vis npj-vis--basic">
                <div className="npj-vis-bar-head">
                    <span>{STAGE_VISUAL_COPY.basic.label[lang]}</span>
                    <strong>{pct}%</strong>
                </div>
                <div className="npj-vis-bar-track">
                    <div
                        className="npj-vis-bar-fill"
                        style={reducedMotion ? { transform: 'scaleX(1)' } : undefined}
                    />
                </div>
                <div className={`npj-vis-lock ${unlocked ? 'is-unlocked' : ''}`}>
                    {unlocked ? (
                        <LockKeyholeMinimalisticUnlockedLinear size={16} className="npj-vis-ico" />
                    ) : (
                        <LockKeyholeMinimalisticLinear size={16} className="npj-vis-ico" />
                    )}
                    <span>
                        {unlocked
                            ? STAGE_VISUAL_COPY.basic.unlocked[lang]
                            : STAGE_VISUAL_COPY.basic.locked[lang]}
                    </span>
                </div>
            </div>
        );
    }

    if (stageIndex === 4) {
        return (
            <div ref={rootRef} className="npj-vis npj-vis--list">
                {STAGE_VISUAL_COPY.review[lang].map((entry, i) => (
                    <div key={i} className="npj-vis-row npj-vis-row--review">
                        <VerifiedCheckLinear size={16} className="npj-vis-ico" />
                        <div>
                            <strong>{entry.role}</strong>
                            <small>{entry.note}</small>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div ref={rootRef} className="npj-vis npj-vis--eval">
            <div className="npj-vis-emblem">
                <span className="npj-vis-medal">
                    <MedalRibbonStarLinear size={26} />
                </span>
                <div>
                    <strong>{STAGE_VISUAL_COPY.evaluation.title[lang]}</strong>
                    <small>{STAGE_VISUAL_COPY.evaluation.meta[lang]}</small>
                </div>
                <svg className="npj-vis-star" viewBox="-16 -16 32 32" aria-hidden="true">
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
    useEffect(() => {
        const path = pathRef.current;
        const star = starRef.current;
        const loop = loopRef.current;
        if (!path || !star) return;

        const len = totalLenRef.current || path.getTotalLength();
        const targetLen = NODE_FRACTIONS[activeStage] * len;

        if (reducedMotion) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${len - targetLen}`;
            starLenRef.current.value = targetLen;
            const pt = path.getPointAtLength(targetLen);
            const tr = `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`;
            star.setAttribute('transform', tr);
            loop?.setAttribute('transform', tr);
            return;
        }

        const ctx = gsap.context(() => {
            gsap.to(path, {
                strokeDashoffset: len - targetLen,
                duration: 0.42,
                ease: 'power2.out',
            });
            gsap.to(starLenRef.current, {
                value: targetLen,
                duration: 0.42,
                ease: 'power2.out',
                onUpdate: () => {
                    const pt = path.getPointAtLength(starLenRef.current.value);
                    const tr = `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`;
                    star.setAttribute('transform', tr);
                    loop?.setAttribute('transform', tr);
                },
            });
        });

        return () => ctx.revert();
    }, [activeStage, reducedMotion]);

    // Phase 1: Exit old content in motion direction when activeStage changes
    useEffect(() => {
        if (activeStage === displayedStage) return;
        directionRef.current = activeStage > displayedStage ? 1 : -1;
        const el = panelContentRef.current;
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

    // Smooth cursor tilt (max 4 deg) on the active stage block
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

                    {/* Open editorial 2-column row: stage copy (left) + lightweight live visual (right) */}
                    <div className="npj-panel-stage">
                        <div
                            ref={panelRef}
                            className="npj-panel"
                            role="tabpanel"
                            aria-live="polite"
                            onMouseMove={handlePanelMove}
                            onMouseLeave={handlePanelLeave}
                        >
                            <div ref={panelContentRef} className="npj-panel-row">
                                <div className="npj-panel-copy npj-panel-copy--open">
                                    <h3>{pickText(currentItem.title, 'normal', lang)}</h3>
                                    <p>{pickText(currentItem.summary, 'normal', lang)}</p>
                                </div>
                                <div className="npj-panel-visual">
                                    <StageVisual
                                        stageIndex={displayedStage}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile (<768px): vertical path on left + 6 stacked items */}
                <div className="npj-mobile">
                    <div className="npj-mobile-timeline">
                        {stages.map((item, idx) => (
                            <article key={item.id} className="npj-mobile-card">
                                <span className="npj-mobile-dot" aria-hidden="true" />
                                <div className="npj-mobile-body">
                                    <h3>{pickText(item.title, 'normal', lang)}</h3>
                                    <p>{pickText(item.summary, 'normal', lang)}</p>
                                    <StageVisual
                                        stageIndex={idx}
                                        lang={lang}
                                        reducedMotion={reducedMotion}
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
