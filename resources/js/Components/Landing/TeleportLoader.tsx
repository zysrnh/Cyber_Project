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
    const outerRingRef = useRef<HTMLImageElement | null>(null);
    const innerRingRef = useRef<HTMLImageElement | null>(null);
    const starRef = useRef<HTMLImageElement | null>(null);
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

            // 0.0s -> 1.65s: Back Card Par astrolabe seal spins concentrically around exact 50% 50% center
            tl.to(
                outerRingRef.current,
                {
                    rotation: 95,
                    duration: 1.75,
                    ease: 'power2.inOut',
                    transformOrigin: '50% 50%',
                },
                0
            )
                .to(
                    innerRingRef.current,
                    {
                        rotation: -135,
                        duration: 1.75,
                        ease: 'power2.inOut',
                        transformOrigin: '50% 50%',
                    },
                    0
                )
                .fromTo(
                    starRef.current,
                    { scale: 0.9, rotation: -12 },
                    {
                        scale: 1.04,
                        rotation: 0,
                        duration: 1.65,
                        ease: 'power2.out',
                        transformOrigin: '50% 50%',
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

            {/* Concentric Back Card Par Astrolabe Seal */}
            <div ref={coreRef} className="relative z-10 flex flex-col items-center">
                <div
                    aria-hidden="true"
                    className="relative -my-8 sm:-my-10 w-56 sm:w-68 aspect-[3/4] pointer-events-none select-none"
                >
                    <img
                        ref={outerRingRef}
                        src="/landing/cards/back/back-rays.webp"
                        alt=""
                        width={768}
                        height={1024}
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain will-change-transform opacity-90 drop-shadow-[0_0_16px_rgba(240,181,105,0.28)]"
                    />
                    <img
                        ref={innerRingRef}
                        src="/landing/cards/back/back-ring.webp"
                        alt=""
                        width={768}
                        height={1024}
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain will-change-transform drop-shadow-[0_2px_10px_rgba(10,5,3,0.75)]"
                    />
                    <img
                        ref={starRef}
                        src="/landing/cards/back/back-star.webp"
                        alt=""
                        width={768}
                        height={1024}
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain will-change-transform drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)]"
                    />
                </div>

                <div ref={labelRef} className="relative z-10 mt-2 flex flex-col items-center gap-3">
                    <p className="font-cinzel text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-[#F6E3B0] drop-shadow-[0_2px_6px_rgba(12,6,4,0.85)]">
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
