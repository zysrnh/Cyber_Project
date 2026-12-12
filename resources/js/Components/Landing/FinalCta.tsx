import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { router } from '@inertiajs/react';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';
import { WoodButton } from './WoodButton';

export interface FinalCtaProps {
    mode: LandingMode;
    lang?: LandingLang;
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
    // Centers of the two lantern flames
    lanterns: [
        { x: 30.28, y: 45.91, duration: '2.6s', delay: '0s' },
        { x: 69.64, y: 45.87, duration: '3.9s', delay: '-1.7s' },
    ],
    // Light that spills through the doorway and over the stone steps
    spill: { left: 35, top: 36, width: 30, height: 58 },
    // MULAI button: centered horizontally, over the cobblestones below the steps
    button: { x: 50, y: 94 },
    topFadeColor: 'var(--l-seam-table-door)',
    openRotateDeg: 72,
    hoverRotateDeg: 5,
    openDurationMs: 1100,
    navigateDelayMs: 1200,
} as const;

const MASK_STYLE = {
    WebkitMaskImage: 'url(/landing/door/door-mask.png)',
    maskImage: 'url(/landing/door/door-mask.png)',
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
} as const;

export function FinalCta({ mode, lang = 'id' }: FinalCtaProps) {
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

    const mulaiButton = (
        <WoodButton
            variant="primary"
            pulse={!open}
            animateEntrance
            onClick={handleEnter}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            aria-disabled={open || undefined}
            className={open ? 'wood-btn--door-exiting' : undefined}
        >
            {pickText(landingContent.cta.button, mode, lang)}
        </WoodButton>
    );

    return (
        <section
            id="cta"
            className="relative flex-1 w-full snap-start flex flex-col justify-center"
            style={{ backgroundColor: SCENE.topFadeColor, paddingTop: SCENE.navbarHeightPx }}
        >
            <h2 className="sr-only">{pickText(landingContent.cta.heading, mode, lang)}</h2>

            <div
                className="relative w-full overflow-hidden [container-type:inline-size]"
                style={{ aspectRatio: SCENE.aspectRatio }}
            >
                <div
                    className="absolute inset-0 motion-reduce:transform-none motion-reduce:transition-none"
                    style={{
                        transformOrigin: '50% 56%',
                        transform: open ? 'scale(1.16)' : 'scale(1)',
                        transition: 'transform 1.15s cubic-bezier(.42, .05, .2, 1)',
                    }}
                >
                {/* 1. BASE: one complete facade picture, never cropped or zoomed */}
                <img
                    src="/landing/door/facade.webp"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="cta-facade-img absolute inset-0 block h-full w-full select-none"
                />

                {/* Seamless transition from the previous section (--l-seam-table-door) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[16%]"
                    style={{
                        background: `linear-gradient(to bottom, ${SCENE.topFadeColor} 0%, color-mix(in srgb, ${SCENE.topFadeColor} 52%, transparent) 46%, transparent 100%)`,
                    }}
                />

                {/* 2. LANTERN GLOWS, centered on the measured flames (core + wide warm wall bounce) */}
                {SCENE.lanterns.map((lantern) => (
                    <div
                        key={lantern.x}
                        aria-hidden="true"
                        className="tavern-lantern-wrap pointer-events-none absolute z-10 aspect-square w-[22cqw] -translate-x-1/2 -translate-y-1/2"
                        style={{
                            left: `${lantern.x}%`,
                            top: `${lantern.y}%`,
                        }}
                    >
                        <div
                            className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen"
                            style={{
                                background:
                                    'radial-gradient(circle, rgba(255, 224, 150, 0.52) 0%, rgba(226, 138, 62, 0.28) 32%, rgba(212, 148, 72, 0.10) 56%, transparent 74%)',
                                animationDuration: lantern.duration,
                                animationDelay: lantern.delay,
                            }}
                        />
                    </div>
                ))}

                {/* 3. DOOR: masked wrapper stays fixed, the door swings inside it */}
                <div
                    role="button"
                    tabIndex={0}
                    aria-label={pickText(landingContent.cta.doorAria, mode, lang)}
                    onClick={handleEnter}
                    onKeyDown={handleDoorKeyDown}
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    onFocus={() => setHovered(true)}
                    onBlur={() => setHovered(false)}
                    className="cta-door-wrap absolute z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)]"
                    style={{
                        left: `${SCENE.opening.left}%`,
                        top: `${SCENE.opening.top}%`,
                        width: `${SCENE.opening.width}%`,
                        height: `${SCENE.opening.height}%`,
                        perspective: '1400px',
                        ...MASK_STYLE,
                    }}
                >
                    {/* Gambar 1: Warm 2-floor tavern interior revealed behind opening door */}
                    <img
                        src="/landing/door/door-interior.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="pointer-events-none absolute inset-0 block h-full w-full object-cover object-center select-none"
                    />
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

                {/* Cool midnight wash darkening outer masonry while keeping doorway & lanterns warm */}
                <div
                    aria-hidden="true"
                    className="cta-night-wash pointer-events-none absolute inset-0 z-[36]"
                    style={{
                        background:
                            'radial-gradient(ellipse 64% 68% at 50% 52%, rgba(12, 14, 28, 0.04) 0%, rgba(11, 13, 28, 0.42) 60%, rgba(8, 9, 20, 0.72) 100%)',
                    }}
                />

                {/* Subtle bottom seam blending cobblestones smoothly into Footer */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-[37] h-[10%]"
                    style={{
                        background:
                            'linear-gradient(to top, rgba(12, 8, 8, 0.62) 0%, transparent 100%)',
                    }}
                />
                </div>

                {/* 5. MULAI button over the cobblestones (tablet and desktop) */}
                <div
                    className="absolute z-50 hidden -translate-x-1/2 -translate-y-1/2 md:block"
                    style={{ left: `${SCENE.button.x}%`, top: `${SCENE.button.y}%` }}
                >
                    {mulaiButton}
                </div>
            </div>

            {/* MULAI button on mobile: directly under the scene, where a 48px tap target fits */}
            <div className="relative z-50 flex justify-center pb-10 pt-6 md:hidden">{mulaiButton}</div>
        </section>
    );
}
