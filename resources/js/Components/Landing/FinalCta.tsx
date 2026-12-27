import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { router } from '@inertiajs/react';
import { WoodButton } from './WoodButton';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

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
    topFadeColor: 'var(--l-seam-table-door)',
    openRotateDeg: 72,
    hoverRotateDeg: 6,
    navigateDelayMs: 1150,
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
    const sectionRef = useRef<HTMLElement | null>(null);
    const timerRef = useRef<number | null>(null);
    const [hovered, setHovered] = useState(false);
    const [open, setOpen] = useState(false);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry) setInView(entry.isIntersecting);
            },
            { threshold: 0.01 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        };
    }, []);

    const handleEnter = () => {
        if (open) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            router.visit('/enter');
            return;
        }

        setOpen(true);
        timerRef.current = window.setTimeout(() => {
            router.visit('/enter');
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
    const spillOpacity = open ? 1 : hovered ? 0.28 : 0;

    const doorHint =
        lang === 'en'
            ? mode === 'rpg'
                ? 'Knock & Open the Door'
                : 'Click Door to Enter'
            : mode === 'rpg'
              ? 'Ketuk Pintu untuk Masuk'
              : 'Klik Pintu untuk Masuk';

    return (
        <section
            id="cta"
            ref={sectionRef}
            className={`rpg-section relative flex-1 w-full snap-start flex flex-col justify-center pt-[64px] sm:pt-[72px] ${inView ? '' : 'rpg-offscreen'}`}
            style={{ backgroundColor: SCENE.topFadeColor }}
        >
            <h2 className="sr-only">{pickText(landingContent.cta.heading, mode, lang)}</h2>

            <div className="relative w-full overflow-hidden aspect-[4/5] max-h-[460px] sm:max-h-none sm:aspect-[2720/1530]">
                <div
                    className="absolute inset-y-0 left-1/2 -translate-x-1/2 h-full aspect-[2720/1530] sm:inset-0 sm:left-0 sm:translate-x-0 sm:w-full sm:h-full [container-type:inline-size]"
                >
                <div
                    className="absolute inset-0 motion-reduce:transform-none motion-reduce:transition-none"
                    style={{
                        transformOrigin: '50% 56%',
                        transform: open ? 'scale(1.16)' : 'scale(1)',
                        transition: 'transform 1.15s cubic-bezier(.42, .05, .2, 1)',
                    }}
                >
                    {/* 1. BASE: one complete facade picture */}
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

                    {/* 2. LANTERN GLOWS */}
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

                    {/* 3. DOOR: clicking swings door open and enters the Tavern gateway (/enter) */}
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

                        {/* Subtle diegetic golden glint on door emblem when closed */}
                        {!open && (
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                            >
                                <span className="relative flex items-center justify-center">
                                    <span className="study-hotspot-ring absolute h-7 w-7 sm:h-10 sm:w-10 rounded-full border border-[#F6E3B0]/70" />
                                    <span className="study-hotspot-pulse h-2 w-2 sm:h-2.5 sm:w-2.5 rotate-45 bg-[#FFF3CC] shadow-[0_0_12px_rgba(255,224,140,0.95)]" />
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Unboxed floating door hint on hover (MULAI button removed) */}
                    {!open && (
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1/2 top-[87%] -translate-x-1/2 z-40 transition-all duration-300 ${
                                hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
                            }`}
                        >
                            <span
                                className="inline-flex items-center gap-3 whitespace-nowrap font-cinzel text-sm sm:text-base md:text-lg font-bold uppercase tracking-[0.2em] text-[#FFF8F1]"
                                style={{
                                    textShadow:
                                        '0 3px 14px rgba(0,0,0,0.98), 0 1px 4px rgba(0,0,0,0.95)',
                                }}
                            >
                                <span className="h-2 w-2 rotate-45 bg-[#F0BE6E] shadow-[0_2px_8px_rgba(0,0,0,0.9)]" />
                                {doorHint}
                                <span className="h-2 w-2 rotate-45 bg-[#F0BE6E] shadow-[0_2px_8px_rgba(0,0,0,0.9)]" />
                            </span>
                        </div>
                    )}

                    {/* 4. LIGHT SPILL over the doorway and steps */}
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

                    {/* Light vignette */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[35]"
                        style={{
                            background:
                                'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.3) 100%)',
                        }}
                    />

                    {/* Night wash */}
                    <div
                        aria-hidden="true"
                        className="cta-night-wash pointer-events-none absolute inset-0 z-[36]"
                        style={{
                            background:
                                'radial-gradient(ellipse 64% 68% at 50% 52%, rgba(12, 14, 28, 0.04) 0%, rgba(11, 13, 28, 0.42) 60%, rgba(8, 9, 20, 0.72) 100%)',
                        }}
                    />

                    {/* Bottom seam into Footer */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-[37] h-[10%]"
                        style={{
                            background:
                                'linear-gradient(to bottom, transparent 0%, rgba(22, 12, 7, 0.65) 100%)',
                        }}
                    />
                </div>
                </div>
            </div>

            {/* Mobile-friendly tap CTA beneath the 16:9 tavern facade */}
            <div className="sm:hidden relative z-30 px-4 pt-6 pb-10 flex flex-col items-center text-center gap-3.5">
                <p className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F0BE6E]">
                    {pickText(landingContent.cta.heading, mode, lang)}
                </p>
                <WoodButton variant="compact" onClick={handleEnter}>
                    {doorHint}
                </WoodButton>
            </div>
        </section>
    );
}
