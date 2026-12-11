import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FinalCtaProps {
    mode: LandingMode;
}

type DoorState = 'idle' | 'opening' | 'entering';

export function FinalCta({ mode }: FinalCtaProps) {
    const sectionRef = useRef<HTMLElement | null>(null);
    const buildingParallaxRef = useRef<HTMLDivElement | null>(null);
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
            if (buildingParallaxRef.current) buildingParallaxRef.current.style.transform = '';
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

            if (buildingParallaxRef.current) {
                buildingParallaxRef.current.style.transform = `translate3d(${(-curX * 6).toFixed(2)}px, ${(-curY * 4).toFixed(2)}px, 0)`;
            }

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

    const doorRotateY = doorState === 'idle' ? (hovered ? 16 : 0) : 78;

    return (
        <section
            id="cta"
            ref={sectionRef}
            className="relative flex-1 min-h-[calc(100vh-56px)] w-full overflow-hidden snap-start flex items-end justify-center pt-16"
            style={{ backgroundColor: '#1E110F' }}
        >
            {/* Full-bleed dark brick backdrop */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <img
                    src="/landing/door/tavern-wall.jpg"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover brightness-[0.62] select-none"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 75% 80% at 50% 55%, rgba(16, 8, 6, 0.12) 0%, rgba(14, 7, 5, 0.68) 72%, rgba(12, 6, 4, 0.94) 100%)',
                    }}
                />
            </div>

            {/* True 16:9 Tavern Facade Stage (explicit viewport-safe sizing, never collapses to 0) */}
            <div
                className="relative z-10 w-[min(96vw,calc((100vh-110px)*1.7778))] max-w-[1200px] aspect-[16/9] shrink-0 transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                    transformOrigin: '50% 55%',
                    transform: doorState === 'entering' ? 'scale(1.24)' : 'scale(1)',
                }}
            >
                <div
                    ref={buildingParallaxRef}
                    className="relative h-full w-full will-change-transform"
                >
                    {/* Layer 1: Warm Tavern Interior Glow behind the arched doorway */}
                    <div
                        aria-hidden="true"
                        className="absolute left-[36.2%] top-[24%] w-[27.6%] h-[56%] rounded-t-[48%] overflow-hidden"
                        style={{
                            background:
                                'radial-gradient(ellipse at 50% 55%, #F7D475 0%, #D97E32 45%, #3B1A12 100%)',
                        }}
                    />

                    {/* Warm interior light spill brightening on hover & open */}
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-[35%] top-[22%] w-[30%] h-[60%] rounded-full transition-opacity duration-300 mix-blend-screen ${
                            doorState !== 'idle'
                                ? 'opacity-90'
                                : hovered
                                  ? 'opacity-45'
                                  : 'opacity-15'
                        }`}
                        style={{
                            background:
                                'radial-gradient(ellipse at 50% 55%, rgba(247, 212, 117, 0.6) 0%, rgba(226, 120, 47, 0.25) 48%, transparent 74%)',
                        }}
                    />

                    {/* Layer 2: Interactive hinged wooden tavern door (hinged on the left) */}
                    <div
                        className="pointer-events-none absolute left-[35.6%] top-[23.6%] w-[28.8%] h-[56.8%] overflow-visible"
                        style={{ perspective: '1400px' }}
                    >
                        <div
                            className="h-full w-full transition-[transform,opacity] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                            style={{
                                transformOrigin: 'left center',
                                transform: `rotateY(${doorRotateY}deg)`,
                                opacity: doorState === 'entering' ? 0.18 : 1,
                            }}
                        >
                            <img
                                src="/landing/door/tavern-door.png"
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-fill select-none"
                            />
                        </div>
                    </div>

                    {/* Layer 3: CYBERTAVERN timber archway, lanterns, vines & stone steps */}
                    <img
                        src="/landing/door/tavern-arch.png"
                        alt="Gerbang CYBERTAVERN"
                        loading="lazy"
                        decoding="async"
                        className="pointer-events-none relative z-10 h-full w-full object-contain select-none"
                    />

                    {/* Subtle warm glow on left & right hanging lanterns */}
                    <div
                        aria-hidden="true"
                        className="landing-candle-glow pointer-events-none absolute left-[30.4%] top-[46%] -translate-x-1/2 -translate-y-1/2 z-20 h-[18%] w-[11%] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(247, 212, 117, 0.42) 0%, rgba(226, 120, 47, 0.14) 48%, transparent 74%)',
                            animationDuration: '3.2s',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="landing-candle-glow pointer-events-none absolute left-[69.6%] top-[46%] -translate-x-1/2 -translate-y-1/2 z-20 h-[18%] w-[11%] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(247, 212, 117, 0.42) 0%, rgba(226, 120, 47, 0.14) 48%, transparent 74%)',
                            animationDuration: '3.9s',
                            animationDelay: '-1.4s',
                        }}
                    />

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
                        className={`absolute left-[36%] top-[24%] w-[28%] h-[56%] z-30 rounded-t-full cursor-pointer transition-shadow duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] ${
                            hovered && doorState === 'idle'
                                ? 'shadow-[inset_0_0_26px_rgba(247,212,117,0.32)]'
                                : ''
                        }`}
                    />
                </div>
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
