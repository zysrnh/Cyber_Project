import { useEffect, useRef, useState } from 'react';
import { Globe, Monitor, Apple, Terminal, Smartphone, Tablet } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { LandingMode } from '@/Pages/Landing/landingContent';
import { QuestBoardPreview } from './QuestBoardPreview';

export interface FeaturesProps {
    mode: LandingMode;
}

const PLATFORMS = [
    { name: 'Web', Icon: Globe },
    { name: 'Windows', Icon: Monitor },
    { name: 'macOS', Icon: Apple },
    { name: 'Linux', Icon: Terminal },
    { name: 'iPhone', Icon: Smartphone },
    { name: 'Android', Icon: Smartphone },
    { name: 'iPad', Icon: Tablet },
];

export function Features({ mode }: FeaturesProps) {
    const { ref: inViewRef, inView } = useInView<HTMLElement>(0.16);
    const sectionElRef = useRef<HTMLElement | null>(null);
    const wallLayerRef = useRef<HTMLDivElement | null>(null);
    const boardLayerRef = useRef<HTMLDivElement | null>(null);
    const frameLayerRef = useRef<HTMLDivElement | null>(null);
    const [wallError, setWallError] = useState(false);

    const assignSectionRef = (node: HTMLElement | null) => {
        sectionElRef.current = node;
        inViewRef.current = node;
    };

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
        };

        const handleScroll = () => {
            if (!isVisible || reducedMotionMq.matches || !desktopMq.matches) return;
            updateScrollTarget();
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
            ref={assignSectionRef}
            className="relative min-h-screen w-full overflow-hidden snap-start flex flex-col justify-center pt-20 pb-8 px-4 sm:px-6 md:px-10"
            style={{ backgroundColor: '#3A1D17' }}
        >
            {/* Layer 1: Dark red brick wall background + darkening + vignette + top Hero blend */}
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
                            className="h-full w-full object-cover scale-[1.08] brightness-[0.80] select-none"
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

                {/* Top gradient blending seamlessly from Hero's bottom color (--l-night) */}
                <div
                    className="absolute inset-x-0 top-0 h-[28%]"
                    style={{
                        background:
                            'linear-gradient(to bottom, var(--l-night) 0%, rgba(36, 27, 28, 0.62) 38%, transparent 100%)',
                    }}
                />

                {/* Subtle bottom seam darkening into next section */}
                <div
                    className="absolute inset-x-0 bottom-0 h-[18%]"
                    style={{
                        background:
                            'linear-gradient(to top, rgba(20, 11, 8, 0.68) 0%, transparent 100%)',
                    }}
                />

                {/* Left & Right edge soft amber candle glows with slow flicker */}
                <div
                    className="landing-candle-glow absolute -left-24 top-1/2 -translate-y-1/2 h-[420px] w-[340px] rounded-full mix-blend-screen"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(212, 161, 90, 0.28) 0%, rgba(212, 161, 90, 0.10) 44%, transparent 72%)',
                        animationDuration: '3.4s',
                    }}
                />
                <div
                    className="landing-candle-glow absolute -right-24 top-1/2 -translate-y-1/2 h-[420px] w-[340px] rounded-full mix-blend-screen"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(212, 161, 90, 0.28) 0%, rgba(212, 161, 90, 0.10) 44%, transparent 72%)',
                        animationDuration: '4.1s',
                        animationDelay: '-1.5s',
                    }}
                />
            </div>

            {/* Foreground: Wide Centered Quest Board + Detail Panel + Muted Platform Row */}
            <div
                className={`relative z-10 w-full max-w-[1360px] mx-auto transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
            >
                <QuestBoardPreview
                    mode={mode}
                    boardLayerRef={boardLayerRef}
                    frameLayerRef={frameLayerRef}
                />

                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-white/55">
                    {PLATFORMS.map(({ name, Icon }) => (
                        <div key={name} className="inline-flex items-center gap-1.5">
                            <Icon className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
                            <span>{name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
