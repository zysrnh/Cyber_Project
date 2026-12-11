import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface TeleportLoaderProps {
    mode: LandingMode;
    lang?: LandingLang;
    onComplete: () => void;
}

/**
 * 2-second fantasy teleportation loader shown on every Landing page load/refresh,
 * then hands off cleanly to CloudEntranceOverlay mist parting.
 */
export function TeleportLoader({ mode, lang = 'id', onComplete }: TeleportLoaderProps) {
    const [mounted, setMounted] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    const rootRef = useRef<HTMLDivElement | null>(null);
    const outerRingRef = useRef<SVGGElement | null>(null);
    const innerRingRef = useRef<SVGGElement | null>(null);
    const coreRef = useRef<HTMLDivElement | null>(null);
    const progressRef = useRef<HTMLDivElement | null>(null);
    const labelRef = useRef<HTMLDivElement | null>(null);
    const flashRef = useRef<HTMLDivElement | null>(null);
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    useEffect(() => {
        if (!mounted) {
            onCompleteRef.current();
            return;
        }

        const root = rootRef.current;
        if (!root) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                onComplete: () => {
                    onCompleteRef.current();
                    setMounted(false);
                },
            });

            // 0.0s -> 1.65s: Portal seal spins up concentrically around SVG center (100, 100)
            tl.to(
                outerRingRef.current,
                {
                    rotation: 135,
                    duration: 1.75,
                    ease: 'power2.inOut',
                    svgOrigin: '100 100',
                },
                0
            )
                .to(
                    innerRingRef.current,
                    {
                        rotation: -180,
                        duration: 1.75,
                        ease: 'power2.inOut',
                        svgOrigin: '100 100',
                    },
                    0
                )
                .fromTo(
                    progressRef.current,
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        duration: 1.6,
                        ease: 'power2.inOut',
                        transformOrigin: 'left center',
                    },
                    0.05
                )
                .fromTo(
                    coreRef.current,
                    { scale: 0.9, opacity: 0 },
                    {
                        scale: 1,
                        opacity: 1,
                        duration: 0.45,
                        ease: 'power2.out',
                    },
                    0
                )
                // 1.62s -> 2.0s: Teleport aperture burst & dissolve into sunset mist
                .to(
                    labelRef.current,
                    {
                        opacity: 0,
                        y: -8,
                        duration: 0.25,
                        ease: 'power2.in',
                    },
                    1.58
                )
                .to(
                    coreRef.current,
                    {
                        scale: 1.45,
                        opacity: 0,
                        duration: 0.4,
                        ease: 'power3.in',
                    },
                    1.6
                )
                .fromTo(
                    flashRef.current,
                    { opacity: 0, scale: 0.4 },
                    {
                        opacity: 0.55,
                        scale: 1.5,
                        duration: 0.22,
                        ease: 'power2.out',
                    },
                    1.62
                )
                .to(
                    flashRef.current,
                    {
                        opacity: 0,
                        duration: 0.22,
                        ease: 'power2.out',
                    },
                    1.82
                )
                .to(
                    root,
                    {
                        opacity: 0,
                        duration: 0.34,
                        ease: 'power2.out',
                    },
                    1.68
                );
        }, root);

        return () => ctx.revert();
    }, [mounted]);

    if (!mounted) return null;

    const statusText = pickText(landingContent.loader.status, mode, lang);

    return (
        <div
            ref={rootRef}
            role="status"
            aria-live="polite"
            aria-label={statusText}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[var(--l-night)] text-[#FFF8F1] select-none"
        >
            {/* Subtle portal radial glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 50% 48%, rgba(226,120,47,0.22) 0%, rgba(74,35,14,0.34) 36%, rgba(36,27,28,0.98) 72%)',
                }}
            />

            {/* Teleport burst highlight */}
            <div
                ref={flashRef}
                aria-hidden="true"
                className="pointer-events-none absolute h-80 w-80 rounded-full opacity-0"
                style={{
                    background:
                        'radial-gradient(circle, rgba(247,212,117,0.85) 0%, rgba(240,181,105,0.32) 45%, transparent 72%)',
                }}
            />

            {/* Concentric Arcane Astrolabe Seal */}
            <div ref={coreRef} className="relative z-10 flex flex-col items-center">
                <svg
                    viewBox="0 0 200 200"
                    className="h-44 w-44 sm:h-52 sm:w-52"
                    aria-hidden="true"
                >
                    {/* Outer rotating rune ring */}
                    <g ref={outerRingRef}>
                        <circle
                            cx="100"
                            cy="100"
                            r="86"
                            fill="none"
                            stroke="var(--l-gold)"
                            strokeOpacity="0.55"
                            strokeWidth="1.2"
                            strokeDasharray="6 6"
                        />
                        <circle
                            cx="100"
                            cy="100"
                            r="78"
                            fill="none"
                            stroke="var(--l-amber)"
                            strokeOpacity="0.85"
                            strokeWidth="1.5"
                        />
                        {/* 4 cardinal diamond markers */}
                        <polygon points="100,10 105,18 100,26 95,18" fill="var(--l-gold)" />
                        <polygon points="100,174 105,182 100,190 95,182" fill="var(--l-gold)" />
                        <polygon points="10,100 18,95 26,100 18,105" fill="var(--l-gold)" />
                        <polygon points="174,100 182,95 190,100 182,105" fill="var(--l-gold)" />
                    </g>

                    {/* Counter-rotating inner octagonal sigil */}
                    <g ref={innerRingRef}>
                        <polygon
                            points="100,34 147,53 166,100 147,147 100,166 53,147 34,100 53,53"
                            fill="none"
                            stroke="var(--l-gold)"
                            strokeOpacity="0.78"
                            strokeWidth="1.4"
                        />
                        <polygon
                            points="100,48 152,100 100,152 48,100"
                            fill="none"
                            stroke="var(--l-amber)"
                            strokeOpacity="0.7"
                            strokeWidth="1.3"
                        />
                    </g>

                    {/* Stationary center CyberTavern crest */}
                    <circle
                        cx="100"
                        cy="100"
                        r="24"
                        fill="var(--l-night)"
                        stroke="var(--l-gold)"
                        strokeWidth="1.6"
                    />
                    <polygon
                        points="100,82 114,100 100,118 86,100"
                        fill="none"
                        stroke="#FFF8F1"
                        strokeWidth="1.6"
                    />
                    <circle cx="100" cy="100" r="3.5" fill="var(--l-gold)" />
                </svg>

                <div ref={labelRef} className="mt-5 flex flex-col items-center gap-3">
                    <p className="font-cinzel text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-[#FFF8F1]">
                        {statusText}
                    </p>

                    <div className="h-[2px] w-44 sm:w-52 overflow-hidden rounded-full bg-[#FFF8F1]/15">
                        <div
                            ref={progressRef}
                            className="h-full w-full bg-gradient-to-r from-[var(--l-amber)] via-[var(--l-gold)] to-[#FFF8F1]"
                            style={{ transform: 'scaleX(0)' }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
