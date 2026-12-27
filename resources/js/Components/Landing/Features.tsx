import { useEffect, useRef, useState } from 'react';
import { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import { QuestBoardPreview } from './QuestBoardPreview';

export interface FeaturesProps {
    mode: LandingMode;
    lang?: LandingLang;
}

export function Features({ mode, lang = 'id' }: FeaturesProps) {
    const [inView, setInView] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const sectionElRef = useRef<HTMLElement | null>(null);
    const wallLayerRef = useRef<HTMLDivElement | null>(null);
    const boardLayerRef = useRef<HTMLDivElement | null>(null);
    const frameLayerRef = useRef<HTMLDivElement | null>(null);
    const [wallError, setWallError] = useState(false);

    useEffect(() => {
        const section = sectionElRef.current;
        if (!section) return;

        const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const desktopMq = window.matchMedia('(min-width: 768px)');

        const resetTransforms = () => {
            if (wallLayerRef.current) wallLayerRef.current.style.transform = '';
            if (boardLayerRef.current) boardLayerRef.current.style.transform = '';
            if (frameLayerRef.current) frameLayerRef.current.style.transform = '';
        };

        let rafId = 0;
        let isVisible = false;

        let targetMouseX = 0;
        let targetMouseY = 0;
        let targetScroll = 0;

        let curMouseX = 0;
        let curMouseY = 0;
        let curScroll = 0;

        const updateScrollTarget = () => {
            const rect = section.getBoundingClientRect();
            const vh = window.innerHeight || 1;
            const centerOffset = rect.top + rect.height / 2 - vh / 2;
            targetScroll = Math.max(-1, Math.min(1, centerOffset / vh));
        };

        const tick = () => {
            if (!isVisible || reducedMotionMq.matches || !desktopMq.matches) {
                rafId = 0;
                return;
            }

            const ease = 0.08;
            curMouseX += (targetMouseX - curMouseX) * ease;
            curMouseY += (targetMouseY - curMouseY) * ease;
            curScroll += (targetScroll - curScroll) * ease;

            if (wallLayerRef.current) {
                const wx = -curMouseX * 8;
                const wy = -curMouseY * 6 + curScroll * 22;
                wallLayerRef.current.style.transform = `translate3d(${wx.toFixed(2)}px, ${wy.toFixed(2)}px, 0)`;
            }

            if (boardLayerRef.current) {
                const bx = curMouseX * 14;
                const by = curMouseY * 9 + curScroll * 10;
                boardLayerRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0)`;
            }

            if (frameLayerRef.current) {
                const fx = curMouseX * 20;
                const fy = curMouseY * 13 + curScroll * 3;
                frameLayerRef.current.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0)`;
            }

            const settled =
                Math.abs(targetMouseX - curMouseX) < 0.001 &&
                Math.abs(targetMouseY - curMouseY) < 0.001 &&
                Math.abs(targetScroll - curScroll) < 0.001;
            if (settled) {
                rafId = 0;
                return;
            }

            rafId = window.requestAnimationFrame(tick);
        };

        const startLoop = () => {
            if (reducedMotionMq.matches || !desktopMq.matches) {
                resetTransforms();
                return;
            }
            if (!rafId && isVisible) {
                updateScrollTarget();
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
            targetMouseX = (event.clientX / (window.innerWidth || 1) - 0.5) * 2;
            targetMouseY = (event.clientY / (window.innerHeight || 1) - 0.5) * 2;
            if (!rafId) rafId = window.requestAnimationFrame(tick);
        };

        const handleScroll = () => {
            if (!isVisible || reducedMotionMq.matches || !desktopMq.matches) return;
            updateScrollTarget();
            if (!rafId) rafId = window.requestAnimationFrame(tick);
        };

        const handleEnvChange = () => {
            if (reducedMotionMq.matches) {
                setInView(true);
            }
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
                if (reducedMotionMq.matches || entry.intersectionRatio >= 0.25) {
                    setInView(true);
                } else if (!entry.isIntersecting) {
                    setInView(false);
                }
            },
            { threshold: [0, 0.25] }
        );

        observer.observe(section);
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('scroll', handleScroll, { passive: true });
        reducedMotionMq.addEventListener('change', handleEnvChange);
        desktopMq.addEventListener('change', handleEnvChange);

        return () => {
            stopLoop();
            observer.disconnect();
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
            reducedMotionMq.removeEventListener('change', handleEnvChange);
            desktopMq.removeEventListener('change', handleEnvChange);
        };
    }, []);

    return (
        <section
            id="features"
            ref={sectionElRef}
            className="relative md:min-h-screen w-full overflow-hidden snap-start flex flex-col justify-center py-20 sm:py-24 md:pt-20 md:pb-8 px-4 sm:px-6 md:px-0"
            style={{ backgroundColor: 'var(--l-seam-hero)' }}
        >
            {/* Layer 1: Dark red brick wall background + darkening + vignette + top/bottom seam blends */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    ref={wallLayerRef}
                    className="absolute inset-0 will-change-transform"
                >
                    {!wallError ? (
                        <img
                            src="/landing/board/wall.webp"
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => setWallError(true)}
                            className="features-wall-img h-full w-full object-cover scale-[1.08] brightness-[0.80] select-none"
                        />
                    ) : (
                        <div
                            className="h-full w-full"
                            style={{
                                background:
                                    'radial-gradient(ellipse 80% 70% at 50% 45%, #4F261D 0%, #3A1D17 65%, #241412 100%)',
                            }}
                        />
                    )}
                </div>

                {/* Soft vignette darkening corners and edges */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 76% 74% at 50% 50%, rgba(16, 8, 6, 0.14) 0%, rgba(16, 8, 6, 0.56) 66%, rgba(12, 6, 4, 0.90) 100%)',
                    }}
                />

                {/* Deeper night shadow tightening outer wall when Mode Malam is active */}
                <div
                    className="features-night-vignette absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 68% 64% at 50% 52%, rgba(18, 12, 18, 0.08) 0%, rgba(10, 7, 14, 0.54) 64%, rgba(7, 5, 11, 0.86) 100%)',
                    }}
                />

                {/* Top gradient blending seamlessly from Hero's bottom seam (--l-seam-hero) */}
                <div
                    className="absolute inset-x-0 top-0 h-[30%]"
                    style={{
                        background:
                            'linear-gradient(to bottom, var(--l-seam-hero) 0%, color-mix(in srgb, var(--l-seam-hero) 62%, transparent) 40%, transparent 100%)',
                    }}
                />

                {/* Bottom seam blending smoothly into Tavern Table (--l-seam-board-table) */}
                <div
                    className="absolute inset-x-0 bottom-0 h-[24%]"
                    style={{
                        background:
                            'linear-gradient(to top, var(--l-seam-board-table) 0%, color-mix(in srgb, var(--l-seam-board-table) 58%, transparent) 44%, transparent 100%)',
                    }}
                />

                {/* Left & Right edge soft amber candle glows with slow flicker (outer wrapper keeps vertical center intact) */}
                <div className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2">
                    <div
                        className="features-candle-glow landing-candle-glow h-[420px] w-[340px] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(226, 166, 92, 0.34) 0%, rgba(212, 161, 90, 0.12) 45%, transparent 72%)',
                            animationDuration: '3.4s',
                        }}
                    />
                </div>
                <div className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2">
                    <div
                        className="features-candle-glow landing-candle-glow h-[420px] w-[340px] rounded-full mix-blend-screen"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(226, 166, 92, 0.34) 0%, rgba(212, 161, 90, 0.12) 45%, transparent 72%)',
                            animationDuration: '4.1s',
                            animationDelay: '-1.5s',
                        }}
                    />
                </div>
            </div>

            {/* Foreground: Wide Centered Quest Board */}
            <div
                className={`relative z-10 w-full mx-auto transition-[transform,opacity] ${
                    inView
                        ? 'duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                        : 'duration-200 ease-out'
                } motion-reduce:transition-none ${
                    inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-7 scale-[0.96]'
                }`}
            >
                <QuestBoardPreview
                    mode={mode}
                    lang={lang}
                    entered={inView}
                    boardLayerRef={boardLayerRef}
                    frameLayerRef={frameLayerRef}
                />
            </div>
        </section>
    );
}
