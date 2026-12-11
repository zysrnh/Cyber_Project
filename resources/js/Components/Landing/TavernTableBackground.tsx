import { useEffect, useRef, useState } from 'react';

export interface StagedTavernPropConfig {
    id: string;
    src: string;
    /** Horizontal position (%) from left (unless anchor='bottom-right') */
    left?: number;
    /** Horizontal position (%) from right when anchor='bottom-right' */
    right?: number;
    /** Vertical position (%) from top (unless anchor starts with 'bottom') */
    top?: number;
    /** Vertical position (%) from bottom when anchored to bottom edge */
    bottom?: number;
    /** Rendered width relative to section width (%) */
    width: number;
    /** Edge anchor so corner-cropped items stay flush at any screen aspect ratio */
    anchor?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    /** Staggered entrance delay in ms once section scrolls into view */
    delayMs: number;
    /** Initial off-settle X translation (px) before landing on table */
    enterX: number;
    /** Initial off-settle Y translation (px) before landing on table */
    enterY: number;
    /** Initial rotation (deg) before settling onto table */
    enterRotate: number;
}

/**
 * Single config array for all 6 sliced tavern tabletop prop clusters.
 * Coordinates match the exact 1024x576 studio layout proportions over table-clean.webp.
 */
export const STAGED_TAVERN_PROPS: StagedTavernPropConfig[] = [
    {
        id: 'tankard-group',
        src: '/landing/tavern/staged/tankard-group.webp',
        left: 5.57,
        top: 4.86,
        width: 17.77,
        anchor: 'top-left',
        delayMs: 100,
        enterX: -95,
        enterY: -55,
        enterRotate: -10,
    },
    {
        id: 'bread-cluster',
        src: '/landing/tavern/staged/bread-cluster.webp',
        left: 77.54,
        top: 4.51,
        width: 16.31,
        anchor: 'top-right',
        delayMs: 240,
        enterX: 95,
        enterY: -55,
        enterRotate: 9,
    },
    {
        id: 'pewter-mug',
        src: '/landing/tavern/staged/pewter-mug.webp',
        left: 1.95,
        top: 27.95,
        width: 10.25,
        anchor: 'top-left',
        delayMs: 380,
        enterX: -110,
        enterY: 16,
        enterRotate: -12,
    },
    {
        id: 'candle',
        src: '/landing/tavern/staged/candle.webp',
        left: 87.01,
        top: 25.87,
        width: 10.16,
        anchor: 'top-right',
        delayMs: 520,
        enterX: 110,
        enterY: 16,
        enterRotate: 8,
    },
    {
        id: 'map-cluster',
        src: '/landing/tavern/staged/map-cluster.webp',
        left: 0,
        bottom: 0,
        width: 26.27,
        anchor: 'bottom-left',
        delayMs: 660,
        enterX: -90,
        enterY: 85,
        enterRotate: -7,
    },
    {
        id: 'pouch',
        src: '/landing/tavern/staged/pouch.webp',
        right: 0,
        bottom: 0,
        width: 15.43,
        anchor: 'bottom-right',
        delayMs: 800,
        enterX: 90,
        enterY: 85,
        enterRotate: 10,
    },
];

const CLEAN_PLATE_SRC = '/landing/tavern/table-clean.webp';
const PROP_DROP_SHADOW = 'drop-shadow(0 8px 12px rgba(0, 0, 0, 0.62))';

const ORIGIN_CLASS_MAP: Record<NonNullable<StagedTavernPropConfig['anchor']>, string> = {
    'top-left': 'origin-top-left',
    'top-right': 'origin-top-right',
    'bottom-left': 'origin-bottom-left',
    'bottom-right': 'origin-bottom-right',
};

export function TavernTableBackground() {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const [inView, setInView] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mediaQuery.matches) {
            setInView(true);
            return;
        }

        const sectionEl = rootRef.current?.parentElement ?? null;
        if (!sectionEl) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry) return;
                if (entry.intersectionRatio >= 0.28) {
                    setInView(true);
                } else if (!entry.isIntersecting) {
                    setInView(false);
                }
            },
            { threshold: [0, 0.28] }
        );

        observer.observe(sectionEl);

        const onMotionChange = (event: MediaQueryListEvent) => {
            if (event.matches) setInView(true);
        };
        mediaQuery.addEventListener('change', onMotionChange);

        return () => {
            observer.disconnect();
            mediaQuery.removeEventListener('change', onMotionChange);
        };
    }, []);

    return (
        <div
            ref={rootRef}
            aria-hidden="true"
            className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
        >
            <style>{`
                @keyframes tavernCandleFlicker {
                    0% { opacity: 0.92; }
                    14% { opacity: 0.80; }
                    29% { opacity: 0.98; }
                    44% { opacity: 0.83; }
                    61% { opacity: 1.00; }
                    77% { opacity: 0.86; }
                    89% { opacity: 0.96; }
                    100% { opacity: 0.92; }
                }
                .tavern-candle-flicker {
                    animation: tavernCandleFlicker 3.3s ease-in-out infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .tavern-candle-flicker {
                        animation: none;
                        opacity: 0.9;
                    }
                }
            `}</style>

            {/* Layer 1: Grounded aged walnut oak clean table plate */}
            <img
                src={CLEAN_PLATE_SRC}
                alt=""
                decoding="async"
                draggable={false}
                className="tavern-table-plate block h-full w-full object-cover"
            />

            {/* Layer 2: Staggered scroll-reveal tabletop prop clusters */}
            {STAGED_TAVERN_PROPS.map((prop) => {
                const originClass = prop.anchor ? ORIGIN_CLASS_MAP[prop.anchor] : 'origin-center';
                return (
                    <div
                        key={prop.id}
                        className="absolute"
                        style={{
                            left: prop.left !== undefined ? `${prop.left}%` : undefined,
                            right: prop.right !== undefined ? `${prop.right}%` : undefined,
                            top: prop.top !== undefined ? `${prop.top}%` : undefined,
                            bottom: prop.bottom !== undefined ? `${prop.bottom}%` : undefined,
                            width: `${prop.width}%`,
                        }}
                    >
                        <div className={`w-full scale-[0.72] md:scale-100 ${originClass}`}>
                            <div
                                className={`w-full transition-[transform,opacity] ${
                                    inView
                                        ? 'duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : 'duration-200 ease-out'
                                } motion-reduce:transition-none will-change-transform`}
                                style={{
                                    opacity: inView ? 1 : 0,
                                    transform: inView
                                        ? 'translate3d(0px, 0px, 0px) scale(1) rotate(0deg)'
                                        : `translate3d(${prop.enterX}px, ${prop.enterY}px, 0px) scale(0.86) rotate(${prop.enterRotate}deg)`,
                                    transitionDelay: inView ? `${prop.delayMs}ms` : '0ms',
                                }}
                            >
                                <img
                                    src={prop.src}
                                    alt=""
                                    decoding="async"
                                    loading="lazy"
                                    draggable={false}
                                    className="tavern-prop-img block h-auto w-full"
                                    style={{ filter: PROP_DROP_SHADOW }}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Layer 3: Warm candle ambient amber glow fading in cleanly as the candle lands */}
            <div
                className={`absolute transition-opacity ${
                    inView ? 'duration-[900ms]' : 'duration-200'
                } ease-out motion-reduce:transition-none`}
                style={{
                    left: '92.1%',
                    top: '33.5%',
                    transform: 'translate(-50%, -50%)',
                    opacity: inView ? 1 : 0,
                    transitionDelay: inView ? '760ms' : '0ms',
                }}
            >
                <div className="tavern-candle-night-boost">
                    <div
                        className="h-[46vw] max-h-[540px] min-h-[260px] aspect-square tavern-candle-flicker"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(240, 181, 105, 0.42) 0%, rgba(212, 161, 90, 0.16) 44%, transparent 72%)',
                            mixBlendMode: 'screen',
                        }}
                    />
                </div>
            </div>

            {/* Layer 4: Soft dark vignette framing outer edges */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 78% 74% at 50% 50%, transparent 45%, rgba(18, 9, 5, 0.45) 78%, rgba(12, 6, 4, 0.78) 100%)',
                }}
            />

            {/* Layer 4b (Night): Directional shadow casting toward left/bottom away from right candle */}
            <div
                className="tavern-night-shade absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 68% 66% at 80% 38%, rgba(14, 10, 18, 0.06) 0%, rgba(10, 8, 16, 0.48) 54%, rgba(7, 5, 12, 0.82) 100%)',
                }}
            />

            {/* Layer 5: Top seamless transition fade from Quest Board (--l-seam-board-table) */}
            <div
                className="absolute inset-x-0 top-0 h-[24%]"
                style={{
                    background:
                        'linear-gradient(to bottom, var(--l-seam-board-table) 0%, color-mix(in srgb, var(--l-seam-board-table) 60%, transparent) 44%, transparent 100%)',
                }}
            />

            {/* Layer 6: Warm center light behind the active card (stronger contrast at night) */}
            <div
                className="tavern-center-pool absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 46% 52% at 50% 48%, rgba(212, 161, 90, 0.15) 0%, rgba(212, 161, 90, 0.05) 48%, transparent 74%)',
                }}
            />

            {/* Layer 7: Bottom seamless transition fade into Tavern Door entrance (--l-seam-table-door) */}
            <div
                className="absolute inset-x-0 bottom-0 h-[22%]"
                style={{
                    background:
                        'linear-gradient(to top, var(--l-seam-table-door) 0%, color-mix(in srgb, var(--l-seam-table-door) 58%, transparent) 45%, transparent 100%)',
                }}
            />
        </div>
    );
}
