import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FinalCtaProps {
    mode: LandingMode;
}

type DoorState = 'idle' | 'opening' | 'entering';

export function FinalCta({ mode }: FinalCtaProps) {
    const sectionRef = useRef<HTMLElement | null>(null);
    const backdropRef = useRef<HTMLDivElement | null>(null);
    const doorParallaxRef = useRef<HTMLDivElement | null>(null);
    const archwayRef = useRef<HTMLDivElement | null>(null);
    const canopyRef = useRef<HTMLDivElement | null>(null);
    const foregroundRef = useRef<HTMLDivElement | null>(null);
    const timersRef = useRef<number[]>([]);

    const [hovered, setHovered] = useState(false);
    const [doorState, setDoorState] = useState<DoorState>('idle');

    useEffect(() => {
        return () => {
            timersRef.current.forEach((id) => window.clearTimeout(id));
            timersRef.current = [];
        };
    }, []);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;

        const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const desktopMq = window.matchMedia('(min-width: 768px)');

        const resetTransforms = () => {
            [backdropRef, doorParallaxRef, archwayRef, canopyRef, foregroundRef].forEach((ref) => {
                if (ref.current) ref.current.style.transform = '';
            });
        };

        let rafId = 0;
        let isVisible = false;
        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;

        const tick = () => {
            if (!isVisible || reducedMotionMq.matches || !desktopMq.matches) {
                rafId = 0;
                return;
            }

            const ease = 0.08;
            curX += (targetX - curX) * ease;
            curY += (targetY - curY) * ease;

            const apply = (ref: React.RefObject<HTMLDivElement | null>, mx: number, my: number) => {
                if (!ref.current) return;
                ref.current.style.transform = `translate3d(${(curX * mx).toFixed(2)}px, ${(curY * my).toFixed(2)}px, 0)`;
            };

            apply(backdropRef, -6, -4);
            apply(doorParallaxRef, -9, -6);
            apply(archwayRef, -10, -7);
            apply(canopyRef, 12, 8);
            apply(foregroundRef, 18, 12);

            rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
            if (reducedMotionMq.matches || !desktopMq.matches) {
                resetTransforms();
                return;
            }
            if (!rafId && isVisible) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const stopLoop = () => {
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
        };

        const handleMouseMove = (event: MouseEvent) => {
            if (!isVisible || reducedMotionMq.matches || !desktopMq.matches) return;
            targetX = (event.clientX / (window.innerWidth || 1) - 0.5) * 2;
            targetY = (event.clientY / (window.innerHeight || 1) - 0.5) * 2;
        };

        const handleEnvChange = () => {
            if (reducedMotionMq.matches || !desktopMq.matches) {
                stopLoop();
                resetTransforms();
            } else if (isVisible) {
                startLoop();
            }
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry) return;
                isVisible = entry.isIntersecting;
                if (isVisible) {
                    startLoop();
                } else {
                    stopLoop();
                }
            },
            { threshold: 0 }
        );

        observer.observe(section);
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        reducedMotionMq.addEventListener('change', handleEnvChange);
        desktopMq.addEventListener('change', handleEnvChange);

        return () => {
            stopLoop();
            observer.disconnect();
            window.removeEventListener('mousemove', handleMouseMove);
            reducedMotionMq.removeEventListener('change', handleEnvChange);
            desktopMq.removeEventListener('change', handleEnvChange);
        };
    }, []);

    const handleOpenDoor = () => {
        if (doorState !== 'idle') return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            router.visit('/login');
            return;
        }

        setDoorState('opening');

        const enterTimer = window.setTimeout(() => {
            setDoorState('entering');
        }, 320);

        const navTimer = window.setTimeout(() => {
            router.visit('/login');
        }, 900);

        timersRef.current.push(enterTimer, navTimer);
    };

    const doorRotateY =
        doorState === 'idle' ? (hovered ? 14 : 0) : 78;

    return (
        <section
            id="cta"
            ref={sectionRef}
            className="relative flex-1 w-full overflow-hidden snap-start flex items-center justify-center"
            style={{ backgroundColor: 'var(--l-night)' }}
        >
            {/* 16:9 aligned stage so all 5 layers and hinge coordinates stay pixel-locked across viewports */}
            <div
                className="relative w-[max(100%,177.78vh)] h-[max(100%,56.25vw)] shrink-0 transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                    transformOrigin: '50% 57%',
                    transform: doorState === 'entering' ? 'scale(1.22)' : 'scale(1.03)',
                }}
            >
                {/* Layer 1: Brick wall & warm tavern interior behind the door */}
                <div ref={backdropRef} className="pointer-events-none absolute inset-0 will-change-transform">
                    <img
                        src="/landing/door/backdrop.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-fill select-none"
                    />
                </div>

                {/* Warm interior light spill brightening on hover & open */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-[38%] top-[28%] w-[24%] h-[58%] rounded-full transition-opacity duration-300 mix-blend-screen ${
                        doorState !== 'idle'
                            ? 'opacity-90'
                            : hovered
                              ? 'opacity-45'
                              : 'opacity-15'
                    }`}
                    style={{
                        background:
                            'radial-gradient(ellipse at 50% 55%, rgba(247, 212, 117, 0.55) 0%, rgba(226, 120, 47, 0.24) 48%, transparent 74%)',
                    }}
                />

                {/* Layer 2: Interactive hinged wooden tavern door */}
                <div
                    ref={doorParallaxRef}
                    className="pointer-events-none absolute inset-0 will-change-transform"
                    style={{ perspective: '1400px' }}
                >
                    <div
                        className="h-full w-full transition-[transform,opacity] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                        style={{
                            transformOrigin: '41.18% 57.2%',
                            transform: `rotateY(${doorRotateY}deg)`,
                            opacity: doorState === 'entering' ? 0.15 : 1,
                        }}
                    >
                        <img
                            src="/landing/door/door.webp"
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-fill select-none"
                        />
                    </div>
                </div>

                {/* Layer 3: Archway & stone steps */}
                <div ref={archwayRef} className="pointer-events-none absolute inset-0 will-change-transform">
                    <img
                        src="/landing/door/archway.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-fill select-none"
                    />
                </div>

                {/* Layer 4: Timber canopy & carved CYBERTAVERN sign */}
                <div ref={canopyRef} className="pointer-events-none absolute inset-0 will-change-transform">
                    <img
                        src="/landing/door/canopy.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-fill select-none"
                    />
                </div>

                {/* Layer 5: Foreground ivy & glowing wall lanterns */}
                <div ref={foregroundRef} className="pointer-events-none absolute inset-0 will-change-transform">
                    <div
                        aria-hidden="true"
                        className="landing-candle-glow absolute left-[30.5%] top-[43.5%] -translate-x-1/2 -translate-y-1/2 h-[22%] w-[14%] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(247, 212, 117, 0.34) 0%, rgba(226, 120, 47, 0.12) 45%, transparent 72%)',
                            animationDuration: '3.2s',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="landing-candle-glow absolute left-[69.5%] top-[43.5%] -translate-x-1/2 -translate-y-1/2 h-[22%] w-[14%] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(247, 212, 117, 0.34) 0%, rgba(226, 120, 47, 0.12) 45%, transparent 72%)',
                            animationDuration: '3.9s',
                            animationDelay: '-1.4s',
                        }}
                    />
                    <img
                        src="/landing/door/foreground.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="relative h-full w-full object-fill select-none"
                    />
                </div>

                {/* Clickable hitbox aligned cleanly over the arched door */}
                <button
                    type="button"
                    onClick={handleOpenDoor}
                    onMouseEnter={() => setHovered(true)}
                    onMouseLeave={() => setHovered(false)}
                    onFocus={() => setHovered(true)}
                    onBlur={() => setHovered(false)}
                    disabled={doorState !== 'idle'}
                    aria-label={pickText(landingContent.cta.button, mode)}
                    className={`absolute left-[41.18%] top-[31.24%] w-[17.57%] h-[51.90%] z-30 rounded-t-full cursor-pointer transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] ${
                        hovered && doorState === 'idle'
                            ? 'shadow-[inset_0_0_24px_rgba(247,212,117,0.28)]'
                            : ''
                    }`}
                />
            </div>

            {/* Top edge blend from #classes tavern table */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20"
                style={{
                    background:
                        'linear-gradient(to bottom, rgba(24, 14, 10, 0.72) 0%, transparent 100%)',
                }}
            />

            {/* Smooth fade-to-dark veil when stepping through the open door into /login */}
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-[520ms] ease-in-out ${
                    doorState === 'entering' ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ backgroundColor: 'var(--l-night)' }}
            />
        </section>
    );
}
