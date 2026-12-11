import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { router } from '@inertiajs/react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FinalCtaProps {
    mode: LandingMode;
}

/**
 * Every position below is measured from the 2720x1530 source facade and expressed as
 * a percentage of the full picture, so the whole scene scales with the viewport width.
 */
const SCENE = {
    aspectRatio: '2720 / 1530',
    navbarHeightPx: 72,
    // Doorway opening (bounding box of the opening mask)
    opening: { left: 41.397, top: 31.765, width: 17.206, height: 51.503 },
    // Inner face of the wooden beam, between the two iron brackets
    beamFace: { left: 32.54, top: 6.54, width: 35.29, height: 11.44 },
    // Centers of the two lantern flames
    lanterns: [
        { x: 30.28, y: 45.91, duration: '2.6s', delay: '0s' },
        { x: 69.64, y: 45.87, duration: '3.9s', delay: '-1.7s' },
    ],
    // Light that spills through the doorway and over the stone steps
    spill: { left: 35, top: 36, width: 30, height: 58 },
    // MULAI button: centered horizontally, over the cobblestones below the steps
    button: { x: 50, y: 94 },
    topFadeColor: '#2a1a14',
    openRotateDeg: 72,
    hoverRotateDeg: 5,
    openDurationMs: 1100,
    navigateDelayMs: 1200,
} as const;

const CONTROL_LABEL_TYPOGRAPHY = 'font-semibold uppercase tracking-[0.2em]';

const MASK_STYLE = {
    WebkitMaskImage: 'url(/landing/door/door-mask.png)',
    maskImage: 'url(/landing/door/door-mask.png)',
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
} as const;

export function FinalCta({ mode }: FinalCtaProps) {
    const timerRef = useRef<number | null>(null);
    const [hovered, setHovered] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        };
    }, []);

    const handleEnter = () => {
        if (open) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            router.visit('/login');
            return;
        }

        setOpen(true);
        timerRef.current = window.setTimeout(() => {
            router.visit('/login');
        }, SCENE.navigateDelayMs);
    };

    const handleDoorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleEnter();
        }
    };

    const doorTransform = open
        ? `rotateY(${SCENE.openRotateDeg}deg)`
        : hovered
          ? `rotateY(${SCENE.hoverRotateDeg}deg)`
          : 'none';
    const spillOpacity = open ? 1 : hovered ? 0.25 : 0;

    return (
        <section
            id="cta"
            className="relative flex-1 w-full snap-start"
            style={{ backgroundColor: SCENE.topFadeColor, paddingTop: SCENE.navbarHeightPx }}
        >
            <h2 className="sr-only">Mulai Petualanganmu</h2>

            <div
                className="relative w-full overflow-hidden [container-type:inline-size]"
                style={{ aspectRatio: SCENE.aspectRatio }}
            >
                {/* 1. BASE: one complete facade picture, never cropped or zoomed */}
                <img
                    src="/landing/door/facade.webp"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 block h-full w-full select-none"
                />

                {/* Seamless transition from the previous section */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[10%]"
                    style={{
                        background: `linear-gradient(to bottom, ${SCENE.topFadeColor} 0%, transparent 100%)`,
                    }}
                />

                {/* 2. LANTERN GLOWS, centered on the measured flames */}
                {SCENE.lanterns.map((lantern) => (
                    <div
                        key={lantern.x}
                        aria-hidden="true"
                        className="tavern-lantern-glow pointer-events-none absolute z-10 aspect-square w-[18cqw] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
                        style={{
                            left: `${lantern.x}%`,
                            top: `${lantern.y}%`,
                            background:
                                'radial-gradient(circle, rgba(212, 161, 90, 0.45) 0%, rgba(212, 161, 90, 0.2) 34%, transparent 70%)',
                            animationDuration: lantern.duration,
                            animationDelay: lantern.delay,
                        }}
                    />
                ))}

                {/* 3. DOOR: masked wrapper stays fixed, the door swings inside it */}
                <div
                    role="button"
                    tabIndex={0}
                    aria-label="Masuk ke Cybertavern"
                    onClick={handleEnter}
                    onKeyDown={handleDoorKeyDown}
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    onFocus={() => setHovered(true)}
                    onBlur={() => setHovered(false)}
                    className="absolute z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)]"
                    style={{
                        left: `${SCENE.opening.left}%`,
                        top: `${SCENE.opening.top}%`,
                        width: `${SCENE.opening.width}%`,
                        height: `${SCENE.opening.height}%`,
                        perspective: '1400px',
                        ...MASK_STYLE,
                    }}
                >
                    <img
                        src="/landing/door/door.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="block h-full w-full select-none motion-reduce:transition-none"
                        style={{
                            transformOrigin: 'left center',
                            transform: doorTransform,
                            filter: open ? 'brightness(0.55)' : 'brightness(1)',
                            transition:
                                'transform 1.1s cubic-bezier(.45,.05,.2,1), filter 1.1s',
                        }}
                    />
                </div>

                {/* 4. LIGHT SPILL over the doorway and the steps below it */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-30 mix-blend-screen transition-opacity duration-[1100ms] motion-reduce:transition-none"
                    style={{
                        left: `${SCENE.spill.left}%`,
                        top: `${SCENE.spill.top}%`,
                        width: `${SCENE.spill.width}%`,
                        height: `${SCENE.spill.height}%`,
                        opacity: spillOpacity,
                        background:
                            'radial-gradient(ellipse 50% 52% at 50% 46%, rgba(255, 190, 110, 0.6) 0%, rgba(255, 190, 110, 0.3) 42%, transparent 100%)',
                    }}
                />

                {/* Light vignette over the whole scene (max 30% at the corners) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[35]"
                    style={{
                        background:
                            'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.3) 100%)',
                    }}
                />

                {/* 5. SIGN TEXT on the beam face */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-40 flex items-center justify-center"
                    style={{
                        left: `${SCENE.beamFace.left}%`,
                        top: `${SCENE.beamFace.top}%`,
                        width: `${SCENE.beamFace.width}%`,
                        height: `${SCENE.beamFace.height}%`,
                    }}
                >
                    <span
                        className="tavern-sign font-cinzel font-bold uppercase leading-none whitespace-nowrap"
                        style={{ fontSize: '2.65cqw', letterSpacing: '0.16em' }}
                    >
                        CYBERTAVERN
                    </span>
                </div>

                {/* 6. MULAI button, same look as the class section button */}
                <div
                    className="absolute z-50 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${SCENE.button.x}%`, top: `${SCENE.button.y}%` }}
                >
                    <button
                        type="button"
                        onClick={handleEnter}
                        onMouseEnter={() => setHovered(true)}
                        onMouseLeave={() => setHovered(false)}
                        onFocus={() => setHovered(true)}
                        onBlur={() => setHovered(false)}
                        disabled={open}
                        className={`group relative inline-flex min-h-[48px] md:min-h-[44px] items-center justify-center gap-3 rounded-[4px] border border-[var(--l-gold)]/90 bg-[var(--l-night)]/95 px-8 md:px-7 py-2.5 text-[11px] ${CONTROL_LABEL_TYPOGRAPHY} text-[var(--l-gold)] shadow-tavern transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] ${
                            open
                                ? 'cursor-wait opacity-80'
                                : 'cursor-pointer hover:bg-[var(--l-magenta)] hover:border-[var(--l-gold)] hover:text-white active:scale-[0.98]'
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-[3px] rounded-[2px] border border-[var(--l-amber)]/40"
                        />
                        <svg
                            viewBox="0 0 12 12"
                            aria-hidden="true"
                            className="h-2.5 w-2.5 text-current shrink-0"
                        >
                            <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
                        </svg>
                        <span>{pickText(landingContent.cta.button, mode)}</span>
                        <svg
                            viewBox="0 0 12 12"
                            aria-hidden="true"
                            className="h-2.5 w-2.5 text-current shrink-0"
                        >
                            <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
                        </svg>
                    </button>
                </div>
            </div>
        </section>
    );
}
