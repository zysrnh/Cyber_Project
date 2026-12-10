import { useEffect, useRef } from 'react';

export interface TavernPropConfig {
    id: string;
    src: string;
    /** Center X position across section (0-100%) */
    x: number;
    /** Center Y position down section (0-100%) */
    y: number;
    /** Rendered width relative to section width (%) */
    width: number;
    /** Static rotation in degrees (-8 to 8 for scattered coins) */
    rotate: number;
    /** Pointer parallax shift strength in px (moves opposite to clean plate) */
    mouseStrength: number;
    /** Total vertical scroll travel across section in px */
    scrollRange: number;
    /** Hidden below 768px to keep mobile edges calm */
    isSmallCoin?: boolean;
}

/**
 * Single tweakable config for all tavern table border props.
 * Adjust x / y / width / rotate / mouseStrength / scrollRange directly here.
 */
export const TAVERN_TABLE_PROPS: TavernPropConfig[] = [
    {
        id: 'tankard',
        src: '/landing/tavern/props/tankard.webp',
        x: 12,
        y: 15,
        width: 12,
        rotate: 0,
        mouseStrength: 22,
        scrollRange: 56,
    },
    {
        id: 'coin-gold-1',
        src: '/landing/tavern/props/coin-gold-1.webp',
        x: 21,
        y: 9,
        width: 3,
        rotate: -5,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'pewter-mug',
        src: '/landing/tavern/props/pewter-mug.webp',
        x: 7,
        y: 36,
        width: 9,
        rotate: 0,
        mouseStrength: 22,
        scrollRange: 56,
    },
    {
        id: 'coin-silver-1',
        src: '/landing/tavern/props/coin-silver-1.webp',
        x: 79.5,
        y: 8,
        width: 3,
        rotate: 6,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'coin-silver-2',
        src: '/landing/tavern/props/coin-silver-2.webp',
        x: 81.5,
        y: 11.5,
        width: 3,
        rotate: -4,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'bread',
        src: '/landing/tavern/props/bread.webp',
        x: 89.5,
        y: 14,
        width: 8,
        rotate: 0,
        mouseStrength: 22,
        scrollRange: 56,
    },
    {
        id: 'candle',
        src: '/landing/tavern/props/candle.webp',
        x: 92,
        y: 34,
        width: 10,
        rotate: 0,
        mouseStrength: 30,
        scrollRange: 70,
    },
    {
        id: 'coin-silver-3',
        src: '/landing/tavern/props/coin-silver-3.webp',
        x: 6,
        y: 68,
        width: 3,
        rotate: 7,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'coin-gold-2',
        src: '/landing/tavern/props/coin-gold-2.webp',
        x: 17,
        y: 80,
        width: 3,
        rotate: -7,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'coin-bronze-1',
        src: '/landing/tavern/props/coin-bronze-1.webp',
        x: 22,
        y: 90,
        width: 3,
        rotate: 5,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'coin-bronze-2',
        src: '/landing/tavern/props/coin-bronze-2.webp',
        x: 24.5,
        y: 91,
        width: 3,
        rotate: -3,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'coin-gold-3',
        src: '/landing/tavern/props/coin-gold-3.webp',
        x: 19.5,
        y: 96,
        width: 3,
        rotate: 8,
        mouseStrength: 14,
        scrollRange: 44,
        isSmallCoin: true,
    },
    {
        id: 'map',
        src: '/landing/tavern/props/map.webp',
        x: 7,
        y: 86,
        width: 19,
        rotate: 0,
        mouseStrength: 14,
        scrollRange: 46,
    },
    {
        id: 'pouch',
        src: '/landing/tavern/props/pouch.webp',
        x: 92.5,
        y: 86,
        width: 13,
        rotate: 0,
        mouseStrength: 14,
        scrollRange: 46,
    },
];

const PLATE_CONFIG = {
    src: '/landing/tavern/table-clean.webp',
    baseScale: 1.12,
    mouseStrength: 8,
    scrollRange: 40,
} as const;

const CANDLE_GLOW_CONFIG = {
    x: 92,
    y: 34,
    mouseStrength: 30,
    scrollRange: 70,
} as const;

const PROP_DROP_SHADOW = 'drop-shadow(0 6px 8px rgba(0, 0, 0, 0.55))';
const LERP_FACTOR = 0.08;
const MOBILE_BREAKPOINT = 768;

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export function TavernTableBackground() {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const plateRef = useRef<HTMLDivElement | null>(null);
    const propRefs = useRef<Array<HTMLDivElement | null>>([]);
    const glowRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const rootEl = rootRef.current;
        const sectionEl = rootEl?.parentElement ?? null;
        if (!rootEl || !sectionEl) return;

        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let reducedMotion = mediaQuery.matches;
        let isMobile = window.innerWidth < MOBILE_BREAKPOINT;
        let isInView = false;
        let rafId: number | null = null;

        let targetMouseX = 0;
        let targetMouseY = 0;
        let currentMouseX = 0;
        let currentMouseY = 0;

        let targetScroll = 0;
        let currentScroll = 0;

        const computeScrollOffset = (): number => {
            const rect = sectionEl.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const totalTravel = vh + rect.height;
            if (totalTravel <= 0) return 0;
            const progress = clamp((vh - rect.top) / totalTravel, 0, 1);
            return progress - 0.5;
        };

        const applyTransforms = (mx: number, my: number, sc: number) => {
            const mouseFactor = reducedMotion || isMobile ? 0 : 1;
            const scrollFactor = reducedMotion ? 0 : isMobile ? 0.5 : 1;

            if (plateRef.current) {
                const px = mx * PLATE_CONFIG.mouseStrength * mouseFactor;
                const py =
                    my * PLATE_CONFIG.mouseStrength * mouseFactor +
                    sc * PLATE_CONFIG.scrollRange * scrollFactor;
                plateRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0px) scale(${PLATE_CONFIG.baseScale})`;
            }

            // Props move OPPOSITE to clean plate pointer motion for clear spatial depth
            TAVERN_TABLE_PROPS.forEach((prop, idx) => {
                const el = propRefs.current[idx];
                if (!el) return;
                const x = -mx * prop.mouseStrength * mouseFactor;
                const y =
                    -my * prop.mouseStrength * mouseFactor +
                    sc * prop.scrollRange * scrollFactor;
                el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) rotate(${prop.rotate}deg)`;
            });

            if (glowRef.current) {
                const gx = -mx * CANDLE_GLOW_CONFIG.mouseStrength * mouseFactor;
                const gy =
                    -my * CANDLE_GLOW_CONFIG.mouseStrength * mouseFactor +
                    sc * CANDLE_GLOW_CONFIG.scrollRange * scrollFactor;
                glowRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0px)`;
            }
        };

        const stopLoop = () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        const tick = () => {
            rafId = null;
            if (reducedMotion || !isInView) return;

            targetScroll = computeScrollOffset();

            currentMouseX += (targetMouseX - currentMouseX) * LERP_FACTOR;
            currentMouseY += (targetMouseY - currentMouseY) * LERP_FACTOR;
            currentScroll += (targetScroll - currentScroll) * LERP_FACTOR;

            applyTransforms(currentMouseX, currentMouseY, currentScroll);
            rafId = window.requestAnimationFrame(tick);
        };

        const ensureLoop = () => {
            if (reducedMotion || !isInView || rafId !== null) return;
            rafId = window.requestAnimationFrame(tick);
        };

        const handleMouseMove = (event: MouseEvent) => {
            if (reducedMotion || isMobile || !isInView) return;
            targetMouseX = clamp((event.clientX / (window.innerWidth || 1)) * 2 - 1, -1, 1);
            targetMouseY = clamp((event.clientY / (window.innerHeight || 1)) * 2 - 1, -1, 1);
        };

        const handleResize = () => {
            isMobile = window.innerWidth < MOBILE_BREAKPOINT;
            if (isMobile) {
                targetMouseX = 0;
                targetMouseY = 0;
            }
            if (reducedMotion) {
                applyTransforms(0, 0, 0);
            }
        };

        const handleMotionChange = (event: MediaQueryListEvent) => {
            reducedMotion = event.matches;
            if (reducedMotion) {
                stopLoop();
                targetMouseX = 0;
                targetMouseY = 0;
                currentMouseX = 0;
                currentMouseY = 0;
                currentScroll = 0;
                applyTransforms(0, 0, 0);
            } else if (isInView) {
                targetScroll = computeScrollOffset();
                currentScroll = targetScroll;
                ensureLoop();
            }
        };

        // Initialize static transforms cleanly at mount
        if (reducedMotion) {
            applyTransforms(0, 0, 0);
        } else {
            targetScroll = computeScrollOffset();
            currentScroll = targetScroll;
            applyTransforms(0, 0, currentScroll);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (!entry) return;
                isInView = entry.isIntersecting;
                if (isInView && !reducedMotion) {
                    targetScroll = computeScrollOffset();
                    ensureLoop();
                } else {
                    stopLoop();
                }
            },
            { rootMargin: '120px 0px' }
        );
        observer.observe(sectionEl);

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('resize', handleResize, { passive: true });
        mediaQuery.addEventListener('change', handleMotionChange);

        return () => {
            stopLoop();
            observer.disconnect();
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
            mediaQuery.removeEventListener('change', handleMotionChange);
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

            {/* Layer 1: Aged dark walnut oak clean plate (scaled 1.12 so edges stay hidden during parallax) */}
            <div
                ref={plateRef}
                className="absolute inset-0 will-change-transform"
                style={{ transform: `translate3d(0px, 0px, 0px) scale(${PLATE_CONFIG.baseScale})` }}
            >
                <img
                    src={PLATE_CONFIG.src}
                    alt=""
                    decoding="async"
                    draggable={false}
                    className="block h-full w-full object-cover"
                />
            </div>

            {/* Layer 2: Border & corner tabletop props moving opposite to the table plate */}
            {TAVERN_TABLE_PROPS.map((prop, index) => (
                <div
                    key={prop.id}
                    className={`absolute ${prop.isSmallCoin ? 'hidden md:block' : ''}`}
                    style={{
                        left: `${prop.x}%`,
                        top: `${prop.y}%`,
                        width: `${prop.width}%`,
                        transform: 'translate(-50%, -50%)',
                    }}
                >
                    <div className="w-full scale-[0.7] md:scale-100 origin-center">
                        <div
                            ref={(el) => {
                                propRefs.current[index] = el;
                            }}
                            className="w-full will-change-transform"
                            style={{ transform: `translate3d(0px, 0px, 0px) rotate(${prop.rotate}deg)` }}
                        >
                            <img
                                src={prop.src}
                                alt=""
                                decoding="async"
                                loading="lazy"
                                draggable={false}
                                className="block h-auto w-full"
                                style={{ filter: PROP_DROP_SHADOW }}
                            />
                        </div>
                    </div>
                </div>
            ))}

            {/* Layer 3: Candle ambient amber glow with subtle irregular screen-blended flicker */}
            <div
                className="absolute"
                style={{
                    left: `${CANDLE_GLOW_CONFIG.x}%`,
                    top: `${CANDLE_GLOW_CONFIG.y}%`,
                    transform: 'translate(-50%, -50%)',
                }}
            >
                <div ref={glowRef} className="will-change-transform" style={{ transform: 'translate3d(0px, 0px, 0px)' }}>
                    <div
                        className="h-[46vw] max-h-[540px] min-h-[260px] aspect-square tavern-candle-flicker"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(212, 161, 90, 0.35) 0%, rgba(212, 161, 90, 0.14) 44%, transparent 72%)',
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

            {/* Layer 5: Top 25% seamless transition fade from previous section (--l-night #241B1C) */}
            <div
                className="absolute inset-x-0 top-0 h-[25%]"
                style={{
                    background: 'linear-gradient(to bottom, var(--l-night, #241B1C) 0%, transparent 100%)',
                }}
            />

            {/* Layer 6: Faint warm center spotlight behind the middle card */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 46% 52% at 50% 48%, rgba(212, 161, 90, 0.10) 0%, rgba(212, 161, 90, 0.04) 48%, transparent 74%)',
                }}
            />
        </div>
    );
}
