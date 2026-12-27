import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { Fireflies } from './Fireflies';
import { Petals } from './Petals';
import { WoodButton } from './WoodButton';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

gsap.registerPlugin(ScrollTrigger);

export interface HeroProps {
    mode: LandingMode;
    lang?: LandingLang;
    isNight?: boolean;
    reducedMotion: boolean;
    entranceReady?: boolean;
    skipEntrance?: boolean;
}

export const NIGHT_STARS = [
    { left: '8%', top: '8%', size: 2, delay: '0s', dur: '3.2s' },
    { left: '14%', top: '14%', size: 1.5, delay: '-1.1s', dur: '2.8s' },
    { left: '22%', top: '7%', size: 2.2, delay: '-0.6s', dur: '3.9s' },
    { left: '28%', top: '19%', size: 1.5, delay: '-2.2s', dur: '3.1s' },
    { left: '33%', top: '11%', size: 2, delay: '-1.5s', dur: '4.2s' },
    { left: '39%', top: '6%', size: 2.5, delay: '-0.4s', dur: '3.6s' },
    { left: '44%', top: '16%', size: 1.5, delay: '-2.8s', dur: '2.9s' },
    { left: '49%', top: '9%', size: 2, delay: '-1.8s', dur: '3.8s' },
    { left: '54%', top: '13%', size: 1.8, delay: '-0.9s', dur: '4.4s' },
    { left: '58%', top: '6%', size: 2.2, delay: '-2.4s', dur: '3.3s' },
    { left: '63%', top: '18%', size: 1.5, delay: '-1.3s', dur: '3.0s' },
    { left: '68%', top: '10%', size: 2.4, delay: '-0.2s', dur: '4.0s' },
    { left: '79%', top: '8%', size: 2, delay: '-2.1s', dur: '3.5s' },
    { left: '84%', top: '14%', size: 1.5, delay: '-0.7s', dur: '2.7s' },
    { left: '89%', top: '9%', size: 2.2, delay: '-1.9s', dur: '4.1s' },
    { left: '94%', top: '17%', size: 1.8, delay: '-1.0s', dur: '3.4s' },
    { left: '46%', top: '24%', size: 1.6, delay: '-2.5s', dur: '3.7s' },
    { left: '61%', top: '25%', size: 1.8, delay: '-1.4s', dur: '3.2s' },
    { left: '82%', top: '23%', size: 1.5, delay: '-0.5s', dur: '3.9s' },
    { left: '19%', top: '23%', size: 1.6, delay: '-2.0s', dur: '3.3s' },
] as const;

const MIDGROUND_NIGHT_LIGHTS = [
    // Upper tower dormer & glowing slit windows
    { x: 14.2, y: 29.8, width: '2.4vw', height: '2.4vw', alpha: 0.65, delay: '0s', dur: '3.1s' },
    { x: 14.8, y: 36.8, width: '3.2vw', height: '3.6vw', alpha: 0.8, delay: '-1.1s', dur: '2.9s' },
    // Lower-left glowing cottage windows
    { x: 12.6, y: 51.2, width: '3.0vw', height: '3.0vw', alpha: 0.78, delay: '-1.8s', dur: '3.3s' },
    // Right timber bay dormer & balcony windows
    { x: 18.8, y: 44.5, width: '2.8vw', height: '3.0vw', alpha: 0.72, delay: '-0.8s', dur: '3.7s' },
    { x: 18.8, y: 51.2, width: '3.4vw', height: '3.0vw', alpha: 0.75, delay: '-2.3s', dur: '3.0s' },
    // Arched tavern doorway & entrance lanterns
    { x: 13.8, y: 53.5, width: '5.4vw', height: '5.8vw', alpha: 0.9, delay: '-0.3s', dur: '2.7s' },
    // Stone Toro lantern on the right riverbank
    { x: 80.2, y: 71.3, width: '5.8vw', height: '5.8vw', alpha: 0.92, delay: '-1.4s', dur: '2.8s' },
    // Gentle moonlight shimmer across the pond under the arch
    { x: 47.0, y: 81.5, width: '16vw', height: '6vw', alpha: 0.24, delay: '-1.9s', dur: '4.2s' },
] as const;

export function resolveHeroLayerFilterClass(key: string): string {
    if (key === 'sky') return 'hero-layer-img hero-layer-img--sky';
    if (key === 'sun') return 'hero-layer-img hero-layer-img--sun';
    if (key === 'clouds') return 'hero-layer-img hero-layer-img--clouds';
    if (key === 'forest') return 'hero-layer-img hero-layer-img--forest';
    if (key === 'midground') return 'hero-layer-img hero-layer-img--midground';
    if (key === 'bridge') return 'hero-layer-img hero-layer-img--bridge';
    return 'hero-layer-img hero-layer-img--mountain';
}

export interface LayerAssetConfig {
    key: string;
    src: string;
    alt: string;
    scrollFactor: number;
    mouseFactor: number;
    scrollX?: number;
    scrollY: number;
    scrollScale: number;
    entranceY: number;
    entranceScale: number;
    entranceDelay?: number;
    eager?: boolean;
    highPriority?: boolean;
    filter?: string;
}

export const HERO_LAYERS: LayerAssetConfig[] = [
    {
        key: 'sky',
        src: '/landing/hero-sky.webp?v=1',
        alt: 'Langit senja',
        scrollFactor: 0.02,
        mouseFactor: -0.55,
        scrollX: 0,
        scrollY: 75,
        scrollScale: 0.96,
        entranceY: 0,
        entranceScale: 1.03,
        entranceDelay: 0,
        eager: true,
        highPriority: true,
    },
    {
        key: 'sun',
        src: '/landing/hero-sun.webp?v=1',
        alt: 'Matahari senja',
        scrollFactor: 0.04,
        mouseFactor: -0.48,
        scrollX: 12,
        scrollY: 95,
        scrollScale: 0.98,
        entranceY: -10,
        entranceScale: 1.02,
        entranceDelay: 0.03,
        eager: true,
    },
    {
        key: 'clouds',
        src: '/landing/hero-clouds.webp?v=1',
        alt: 'Awan senja',
        scrollFactor: 0.07,
        mouseFactor: -0.40,
        scrollX: -24,
        scrollY: 68,
        scrollScale: 1.01,
        entranceY: 4,
        entranceScale: 1.04,
        entranceDelay: 0.06,
        eager: true,
    },
    {
        key: 'mountain-center',
        src: '/landing/hero-mountain-center.webp?v=1',
        alt: 'Puncak gunung salju tengah',
        scrollFactor: 0.10,
        mouseFactor: -0.32,
        scrollX: 0,
        scrollY: 60,
        scrollScale: 0.97,
        entranceY: 8,
        entranceScale: 1.03,
        entranceDelay: 0.10,
        eager: true,
    },
    {
        key: 'mountain-left',
        src: '/landing/hero-mountain-left.webp?v=1',
        alt: 'Puncak gunung salju kiri',
        scrollFactor: 0.13,
        mouseFactor: -0.18,
        scrollX: -42,
        scrollY: 44,
        scrollScale: 1.01,
        entranceY: 14,
        entranceScale: 1.03,
        entranceDelay: 0.13,
        eager: true,
    },
    {
        key: 'mountain-right',
        src: '/landing/hero-mountain-right.webp?v=1',
        alt: 'Puncak gunung salju kanan',
        scrollFactor: 0.16,
        mouseFactor: -0.05,
        scrollX: 48,
        scrollY: 34,
        scrollScale: 1.02,
        entranceY: 16,
        entranceScale: 1.04,
        entranceDelay: 0.16,
        eager: true,
    },
    {
        key: 'ridge-left',
        src: '/landing/hero-ridge-left.webp?v=1',
        alt: 'Lereng batu kiri',
        scrollFactor: 0.19,
        mouseFactor: 0.12,
        scrollX: -36,
        scrollY: -8,
        scrollScale: 1.03,
        entranceY: 20,
        entranceScale: 1.04,
        entranceDelay: 0.19,
        eager: true,
    },
    {
        key: 'forest',
        src: '/landing/hero-forest.webp?v=1',
        alt: 'Hutan pinus lembah',
        scrollFactor: 0.23,
        mouseFactor: 0.36,
        scrollX: 0,
        scrollY: -28,
        scrollScale: 1.045,
        entranceY: 24,
        entranceScale: 1.04,
        entranceDelay: 0.22,
        eager: true,
    },
    {
        key: 'midground',
        src: '/landing/hero-midground.webp?v=1',
        alt: 'Kastil, tangga batu, kolam bangau, dan lentera',
        scrollFactor: 0.28,
        mouseFactor: 0.72,
        scrollX: 0,
        scrollY: -64,
        scrollScale: 1.07,
        entranceY: 32,
        entranceScale: 1.06,
        entranceDelay: 0.26,
        eager: true,
    },
    {
        key: 'bridge',
        src: '/landing/hero-bridge-wood-eu.png?v=4',
        alt: 'Jembatan kayu ek bergaya Eropa abad pertengahan',
        scrollFactor: 0.28,
        mouseFactor: 0.72,
        scrollX: 0,
        scrollY: -64,
        scrollScale: 1.07,
        entranceY: 32,
        entranceScale: 1.06,
        entranceDelay: 0.26,
        eager: true,
    },
];

// Wide overscan covering ±54px pointer shifts, parting scroll mountains, and -110px foreground surge
const HERO_LAYER_OVERSCAN = { top: '-7%', left: '-6%', right: '-6%', bottom: '-10%' } as const;

export function Hero({ mode, lang = 'id', isNight = false, reducedMotion, entranceReady = true, skipEntrance = false }: HeroProps) {
    const [missingLayers, setMissingLayers] = useState<Record<string, boolean>>({});
    const [heroReady, setHeroReady] = useState<boolean>(() => reducedMotion || skipEntrance);
    const sectionRef = useRef<HTMLElement | null>(null);
    const worldZoomRef = useRef<HTMLDivElement | null>(null);
    const titleZoomRef = useRef<HTMLDivElement | null>(null);
    const titleParallaxRef = useRef<HTMLDivElement | null>(null);
    const veilRef = useRef<HTMLDivElement | null>(null);
    const textRef = useRef<HTMLDivElement | null>(null);
    const scrollLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const entranceLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const mouseLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
    const cloudsDriftRef = useRef<HTMLDivElement | null>(null);
    const sunPulseRef = useRef<HTMLDivElement | null>(null);
    const mistRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (reducedMotion) {
            setHeroReady(true);
            return;
        }

        let cancelled = false;
        const reveal = () => {
            if (!cancelled) setHeroReady(true);
        };

        const fallbackTimer = window.setTimeout(reveal, 300);

        if (typeof document !== 'undefined' && 'fonts' in document) {
            document.fonts.ready.then(() => {
                window.requestAnimationFrame(reveal);
            });
        } else {
            reveal();
        }

        return () => {
            cancelled = true;
            window.clearTimeout(fallbackTimer);
        };
    }, [reducedMotion]);

    useEffect(() => {
        const worldEl = worldZoomRef.current;
        const titleEl = titleZoomRef.current;
        if (!worldEl) return;

        if (reducedMotion || skipEntrance) {
            gsap.set(worldEl, { scale: 1 });
            HERO_LAYERS.forEach((_, index) => {
                const el = entranceLayerRefs.current[index];
                if (el) gsap.set(el, { scale: 1, y: 0 });
            });
            if (titleEl) gsap.set(titleEl, { scale: 1, opacity: 1 });
            return;
        }

        if (!entranceReady) {
            gsap.set(worldEl, { scale: 0.96, transformOrigin: '50% 54%' });
            HERO_LAYERS.forEach((layer, index) => {
                const el = entranceLayerRefs.current[index];
                if (el) gsap.set(el, { scale: layer.entranceScale, y: layer.entranceY });
            });
            if (titleEl) gsap.set(titleEl, { scale: 0.88, opacity: 0 });
            return;
        }

        const ctx = gsap.context(() => {
            gsap.fromTo(
                worldEl,
                { scale: 0.96, transformOrigin: '50% 54%' },
                {
                    scale: 1,
                    duration: 2.0,
                    ease: 'power3.out',
                }
            );

            HERO_LAYERS.forEach((layer, index) => {
                const el = entranceLayerRefs.current[index];
                if (!el) return;
                gsap.fromTo(
                    el,
                    { scale: layer.entranceScale, y: layer.entranceY },
                    {
                        scale: 1,
                        y: 0,
                        duration: 2.0,
                        delay: layer.entranceDelay ?? index * 0.05,
                        ease: 'power3.out',
                    }
                );
            });

            if (titleEl) {
                gsap.fromTo(
                    titleEl,
                    { scale: 0.88, opacity: 0 },
                    {
                        scale: 1,
                        opacity: 1,
                        duration: 1.5,
                        delay: 0.22,
                        ease: 'power3.out',
                    }
                );
            }
        }, sectionRef);

        return () => ctx.revert();
    }, [entranceReady, reducedMotion, skipEntrance]);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section || reducedMotion) {
            return;
        }

        let cloudsTween: gsap.core.Tween | null = null;
        let sunTween: gsap.core.Tween | null = null;
        let mistTween: gsap.core.Tween | null = null;
        let heroInView = true;

        const ctx = gsap.context(() => {
            HERO_LAYERS.forEach((layer, index) => {
                const el = scrollLayerRefs.current[index];
                if (!el) return;

                // Multi-axis fly-through scroll depth: side peaks part open while foreground surges & scales
                gsap.to(el, {
                    x: layer.scrollX ?? 0,
                    y: layer.scrollY,
                    scale: layer.scrollScale,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top top',
                        end: 'bottom top',
                        scrub: 0.6,
                    },
                });
            });

            if (cloudsDriftRef.current) {
                cloudsTween = gsap.fromTo(
                    cloudsDriftRef.current,
                    { x: -24 },
                    {
                        x: 24,
                        duration: 22,
                        yoyo: true,
                        repeat: -1,
                        ease: 'sine.inOut',
                    }
                );
            }

            if (sunPulseRef.current) {
                sunTween = gsap.fromTo(
                    sunPulseRef.current,
                    { scale: 1, opacity: 0.92, transformOrigin: '71.5% 22.4%' },
                    {
                        scale: 1.04,
                        opacity: 1,
                        duration: 7,
                        yoyo: true,
                        repeat: -1,
                        ease: 'sine.inOut',
                    }
                );
            }

            if (mistRef.current) {
                mistTween = gsap.fromTo(
                    mistRef.current,
                    { x: -24, opacity: 0.28 },
                    {
                        x: 24,
                        opacity: 0.48,
                        duration: 14,
                        yoyo: true,
                        repeat: -1,
                        ease: 'sine.inOut',
                    }
                );
            }

            if (veilRef.current) {
                gsap.fromTo(
                    veilRef.current,
                    { opacity: 0 },
                    {
                        opacity: 0.65,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: section,
                            start: 'top top',
                            end: 'bottom top',
                            scrub: true,
                        },
                    }
                );
            }

            if (textRef.current) {
                gsap.to(textRef.current, {
                    y: -115,
                    scale: 0.94,
                    opacity: 0,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top top',
                        end: '75% top',
                        scrub: 0.6,
                    },
                });
            }
        }, section);

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry) return;
                if (entry.isIntersecting) {
                    heroInView = true;
                    cloudsTween?.resume();
                    sunTween?.resume();
                    mistTween?.resume();
                } else {
                    heroInView = false;
                    cloudsTween?.pause();
                    sunTween?.pause();
                    mistTween?.pause();
                }
            },
            { threshold: 0 }
        );
        observer.observe(section);

        const xSetters = HERO_LAYERS.map((layer, index) => {
            const el = mouseLayerRefs.current[index];
            return el
                ? {
                      factor: layer.mouseFactor,
                      xTo: gsap.quickTo(el, 'x', { duration: 0.75, ease: 'power3.out' }),
                      yTo: gsap.quickTo(el, 'y', { duration: 0.75, ease: 'power3.out' }),
                  }
                : null;
        });

        const titleEl = titleParallaxRef.current;
        const titleXTo = titleEl ? gsap.quickTo(titleEl, 'x', { duration: 0.85, ease: 'power3.out' }) : null;
        const titleYTo = titleEl ? gsap.quickTo(titleEl, 'y', { duration: 0.85, ease: 'power3.out' }) : null;

        const handleMouseMove = (event: MouseEvent) => {
            if (!heroInView) return;
            const normX = event.clientX / window.innerWidth - 0.5;
            const normY = event.clientY / window.innerHeight - 0.5;
            const maxShiftX = 80;
            const maxShiftY = 38;

            xSetters.forEach((setter) => {
                if (!setter) return;
                setter.xTo(normX * maxShiftX * setter.factor);
                setter.yTo(normY * maxShiftY * setter.factor);
            });

            if (titleXTo && titleYTo) {
                titleXTo(normX * maxShiftX * 0.3);
                titleYTo(normY * maxShiftY * 0.3);
            }
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });

        return () => {
            observer.disconnect();
            window.removeEventListener('mousemove', handleMouseMove);
            ctx.revert();
        };
    }, [reducedMotion]);

    // Pause Hero's off-screen CSS particle/glow animations when scrolled past Hero
    const [heroInView, setHeroInView] = useState(true);
    useEffect(() => {
        const el = sectionRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry) setHeroInView(entry.isIntersecting);
            },
            { threshold: 0.01 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <section
            id="hero"
            ref={sectionRef}
            className={`rpg-section relative min-h-[100svh] w-full overflow-hidden snap-start flex items-center ${heroInView ? '' : 'rpg-offscreen'}`}
            style={{
                background:
                    'linear-gradient(180deg, var(--l-sky-top) 0%, var(--l-sky-mid) 48%, var(--l-sky-low) 100%)',
            }}
        >
            {/* Diagonal sunlight from top-left */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 35%, transparent 62%)',
                }}
            />

            {/* Thin horizontal clouds near navbar */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 inset-x-0 h-20 opacity-45"
                style={{
                    background:
                        'radial-gradient(ellipse 40% 45% at 22% 50%, rgba(255,255,255,0.55), transparent 70%), radial-gradient(ellipse 48% 40% at 72% 40%, rgba(255,255,255,0.45), transparent 72%)',
                }}
            />

            {/* 10 Custom Full-HD WebP Parallax Illustration Layers inside camera zoom-in stage */}
            <div ref={worldZoomRef} className="pointer-events-none absolute inset-0">
                {HERO_LAYERS.map((layer, index) => (
                    <Fragment key={layer.key}>
                        <div
                            ref={(el) => {
                                scrollLayerRefs.current[index] = el;
                            }}
                            className="pointer-events-none absolute will-change-transform"
                            style={HERO_LAYER_OVERSCAN}
                        >
                            <div
                                ref={(el) => {
                                    entranceLayerRefs.current[index] = el;
                                }}
                                className="h-full w-full"
                            >
                                <div
                                    ref={(el) => {
                                        mouseLayerRefs.current[index] = el;
                                    }}
                                    className="h-full w-full will-change-transform"
                                >
                                    {!missingLayers[layer.key] ? (
                                        <div
                                            ref={
                                                layer.key === 'clouds'
                                                    ? cloudsDriftRef
                                                    : layer.key === 'sun'
                                                      ? sunPulseRef
                                                      : undefined
                                            }
                                            className={`h-full w-full${
                                                layer.key === 'clouds' || layer.key === 'sun'
                                                    ? ' will-change-transform'
                                                    : ''
                                            }`}
                                        >
                                            <picture className="block h-full w-full">
                                                <img
                                                    src={layer.src}
                                                    alt={layer.alt}
                                                    loading={layer.eager ? 'eager' : 'lazy'}
                                                    decoding="async"
                                                    fetchPriority={layer.highPriority ? 'high' : undefined}
                                                    onError={() =>
                                                        setMissingLayers((prev) => ({ ...prev, [layer.key]: true }))
                                                    }
                                                    className={`block h-full w-full object-cover object-center select-none ${resolveHeroLayerFilterClass(layer.key)}`}
                                                    style={layer.filter ? { filter: layer.filter } : undefined}
                                                />
                                            </picture>

                                            {layer.key === 'midground' && (
                                                <div
                                                    aria-hidden="true"
                                                    className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video min-h-full min-w-full transition-opacity duration-700 ${
                                                        isNight ? 'opacity-100' : 'opacity-0'
                                                    }`}
                                                >
                                                    {MIDGROUND_NIGHT_LIGHTS.map((light, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="hero-night-glow absolute rounded-full mix-blend-screen"
                                                            style={{
                                                                left: `${light.x}%`,
                                                                top: `${light.y}%`,
                                                                width: light.width,
                                                                height: light.height,
                                                                opacity: light.alpha,
                                                                animationDuration: light.dur,
                                                                animationDelay: light.delay,
                                                                background:
                                                                    'radial-gradient(ellipse closest-side at 50% 50%, rgba(255, 224, 145, 0.92) 0%, rgba(242, 165, 72, 0.45) 45%, transparent 100%)',
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <HeroLayerSvgFallback layerKey={layer.key} />
                                    )}
                                </div>
                            </div>
                        </div>

                        {layer.key === 'clouds' && (
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
                                    isNight ? 'opacity-100' : 'opacity-0'
                                }`}
                            >
                                {/* Deep midnight zenith tint */}
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, rgba(11, 14, 34, 0.72) 0%, rgba(21, 24, 52, 0.42) 48%, transparent 82%)',
                                    }}
                                />
                                {/* Pale crescent moon halo floating cleanly above peaks */}
                                <div
                                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                                    style={{
                                        left: '67%',
                                        top: '11.5%',
                                        width: '260px',
                                        height: '260px',
                                        background:
                                            'radial-gradient(circle, rgba(235, 242, 255, 0.24) 0%, rgba(185, 206, 255, 0.08) 42%, transparent 72%)',
                                    }}
                                />
                                {/* Crisp SVG crescent moon */}
                                <svg
                                    viewBox="0 0 24 24"
                                    className="absolute -translate-x-1/2 -translate-y-1/2 h-9 w-9 text-[#F4F7FF] drop-shadow-[0_0_16px_rgba(220,232,255,0.65)]"
                                    style={{ left: '67%', top: '11.5%' }}
                                >
                                    <path
                                        d="M16.2 14.8A6.8 6.8 0 0 1 9.4 4.1a7.8 7.8 0 1 0 9.9 9.9 6.8 6.8 0 0 1-3.1.8Z"
                                        fill="currentColor"
                                    />
                                </svg>
                                {/* Twinkling starfield */}
                                {NIGHT_STARS.map((star, sIdx) => (
                                    <span
                                        key={sIdx}
                                        className="hero-night-star absolute rounded-full bg-[#F6F8FF]"
                                        style={{
                                            left: star.left,
                                            top: star.top,
                                            width: `${star.size}px`,
                                            height: `${star.size}px`,
                                            boxShadow: '0 0 6px rgba(232, 240, 255, 0.85)',
                                            animationDuration: star.dur,
                                            animationDelay: star.delay,
                                        }}
                                    />
                                ))}
                            </div>
                        )}

                        {layer.key === 'ridge-left' && (
                            <div
                                ref={mistRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-[16%] h-[28%] opacity-35 will-change-transform"
                                style={{
                                    background:
                                        'radial-gradient(ellipse 65% 55% at 52% 60%, rgba(247,212,117,0.22) 0%, rgba(226,120,47,0.10) 48%, transparent 80%)',
                                }}
                            />
                        )}
                    </Fragment>
                ))}
            </div>

            {/* 14 drifting sakura petals (subtle at night so fireflies lead) */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-700 ${
                    isNight ? 'opacity-35' : 'opacity-100'
                }`}
            >
                <Petals />
            </div>

            {/* Golden fireflies rising at night */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-700 ${
                    isNight ? 'opacity-95' : 'opacity-0'
                }`}
            >
                <Fireflies />
            </div>

            {/* Soft golden-hour or moonlit night atmospheric glaze */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-700"
                style={{
                    background: isNight
                        ? 'radial-gradient(ellipse 85% 75% at 72% 20%, rgba(160,185,245,0.08) 0%, rgba(18,22,48,0.24) 55%, rgba(12,12,24,0.40) 100%)'
                        : 'radial-gradient(ellipse 85% 75% at 72% 24%, rgba(247,212,117,0.10) 0%, rgba(226,120,47,0.05) 48%, rgba(74,35,14,0.08) 100%)',
                }}
            />

            {/* Bottom seam vignette fusing hero pond/banks cleanly into Features (--l-seam-hero) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24"
                style={{
                    background:
                        'linear-gradient(to top, var(--l-seam-hero) 0%, color-mix(in srgb, var(--l-seam-hero) 55%, transparent) 46%, transparent 100%)',
                }}
            />

            {/* Darkening veil when scrolling out toward --l-seam-hero */}
            <div
                ref={veilRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                    backgroundColor: 'var(--l-seam-hero)',
                    opacity: 0,
                }}
            />

            {/* Hero Title & CTA Block (Centered in upper sky area above mountain peaks) */}
            <div className="relative z-30 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 -mt-24 sm:-mt-20 md:-mt-20 flex justify-center">
                <div
                    ref={textRef}
                    className="relative w-full max-w-2xl text-center flex flex-col items-center will-change-transform"
                >
                    <div ref={titleParallaxRef} className="w-full will-change-transform">
                        <div
                            ref={titleZoomRef}
                            className={`w-full flex flex-col items-center transition-opacity duration-500 ease-out ${
                                heroReady ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                        <h1
                            className="font-cinzel font-bold uppercase text-[#FFF8F1] tracking-[0.08em] sm:tracking-[0.14em] leading-none drop-shadow-[0_4px_18px_rgba(36,27,28,0.58)]"
                            style={{
                                fontSize: 'clamp(26px, 6.6vw, 84px)',
                                textShadow: '0 2px 16px rgba(36, 27, 28, 0.48)',
                            }}
                        >
                            {landingContent.hero.title}
                        </h1>
                        <p className="md:hidden mt-3 inline-flex items-center gap-2 rounded-full border border-[#F6E3B0]/30 bg-[#1B100C]/55 px-4 py-1.5 backdrop-blur-[3px] font-cinzel text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F6E3B0] shadow-[0_4px_14px_rgba(12,6,4,0.45)]">
                            {pickText(landingContent.hero.subtitle, mode, lang)}
                        </p>
                        <div className="md:hidden mt-4">
                            <WoodButton variant="compact" href="/enter">
                                {pickText(landingContent.hero.cta, mode, lang)}
                            </WoodButton>
                        </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile scroll cue */}
            <button
                type="button"
                onClick={() => {
                    document.getElementById('features')?.scrollIntoView({
                        behavior: reducedMotion ? 'auto' : 'smooth',
                        block: 'start',
                    });
                }}
                aria-label={lang === 'en' ? 'Scroll to Quest Board' : 'Gulir ke Papan Quest'}
                className="md:hidden absolute bottom-5 left-1/2 -translate-x-1/2 z-30 inline-flex flex-col items-center gap-1 text-[#F6E3B0]/90 hover:text-[#FFF8F1] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] rounded-full px-3 py-1.5"
                style={{ textShadow: '0 2px 8px rgba(10, 5, 3, 0.9)' }}
            >
                <span className="font-cinzel text-[9.5px] font-semibold uppercase tracking-[0.2em]">
                    {lang === 'en' ? 'Explore' : 'Jelajahi'}
                </span>
                <ChevronDown className="h-4 w-4 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
            </button>
        </section>
    );
}

export function HeroLayerSvgFallback({ layerKey }: { layerKey: string }) {
    switch (layerKey) {
        case 'sky':
            return null;
        case 'mountain-center':
        case 'mountain-left':
        case 'mountain-right':
        case 'ridge-left':
        case 'mountains':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <polygon points="180,900 620,460 1040,900" fill="#766058" fillOpacity="0.65" />
                    <polygon points="620,460 720,565 610,550 560,590" fill="#F0B569" fillOpacity="0.45" />
                    <polygon points="740,920 1240,390 1740,920" fill="#4F484F" fillOpacity="0.7" />
                    <polygon points="1240,390 1350,505 1235,485 1170,530" fill="#F0B569" fillOpacity="0.5" />
                </svg>
            );
        case 'forest':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <path
                        d="M0,1080 L0,760 L120,700 L240,770 L360,690 L480,760 L640,730 L820,780 L1020,740 L1200,775 L1400,710 L1580,765 L1760,705 L1920,750 L1920,1080 Z"
                        fill="#403314"
                        fillOpacity="0.6"
                    />
                </svg>
            );
        case 'midground':
        case 'temple':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    {/* Left stone hill + tall spire fantasy castle silhouette (P2 stones + P1 wood/lantern) */}
                    <path d="M0,1080 L0,690 Q240,650 470,830 L640,1080 Z" fill="#3D3539" fillOpacity="0.92" />
                    {/* Left steep wing */}
                    <rect x="135" y="575" width="75" height="110" fill="#4F484F" />
                    <polygon points="125,575 172,505 220,575" fill="#3D3539" />
                    {/* Central tall tower & steep spire with twin finials */}
                    <rect x="210" y="455" width="66" height="230" fill="#766058" />
                    <polygon points="200,455 243,315 286,455" fill="#3D3539" />
                    <line x1="238" y1="318" x2="238" y2="282" stroke="#241B1C" strokeWidth="2.5" />
                    <line x1="248" y1="318" x2="248" y2="282" stroke="#241B1C" strokeWidth="2.5" />
                    {/* Right timber overhanging gable & chimney */}
                    <rect x="276" y="535" width="85" height="150" fill="#4A230E" />
                    <polygon points="270,535 318,455 368,535" fill="#872408" />
                    <rect x="305" y="425" width="16" height="50" fill="#4F484F" />
                    {/* Arched wooden doorway & warm lantern */}
                    <path d="M226,685 L226,635 A17,17 0 0,1 260,635 L260,685 Z" fill="#4A230E" />
                    <rect x="236" y="485" width="14" height="24" rx="4" fill="#F7D475" fillOpacity="0.9" />
                    <circle cx="272" cy="642" r="6" fill="#F0B569" fillOpacity="0.95" />
                </svg>
            );
        case 'bridge':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    {/* Pond + wooden arch bridge (P1 Sienna/Cocoa Brown) */}
                    <ellipse cx="980" cy="960" rx="520" ry="70" fill="#766058" fillOpacity="0.35" />
                    <path
                        d="M680,910 Q960,835 1240,910 L1240,930 Q960,858 680,930 Z"
                        fill="#872408"
                        fillOpacity="0.92"
                    />
                </svg>
            );
        case 'cranes':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <ellipse cx="860" cy="952" rx="14" ry="8" fill="#FFF8F1" fillOpacity="0.85" />
                    <path d="M866,948 L874,926 L882,928" stroke="#FFF8F1" strokeWidth="3" fill="none" />
                    <ellipse cx="920" cy="962" rx="12" ry="7" fill="#FFF8F1" fillOpacity="0.8" />
                    <path d="M914,958 L906,938 L899,940" stroke="#FFF8F1" strokeWidth="2.5" fill="none" />
                </svg>
            );
        case 'foreground':
            return (
                <svg
                    viewBox="0 0 1920 1080"
                    preserveAspectRatio="xMidYMax slice"
                    className="h-full w-full"
                    aria-hidden="true"
                >
                    <path d="M0,1080 L0,900 Q180,870 360,960 L540,1080 Z" fill="#241B1C" />
                    <path d="M1920,1080 L1920,870 Q1710,850 1520,970 L1380,1080 Z" fill="#241B1C" />
                    {/* Stone lantern on right (P2 Kurobeni/Shiny Rubber/Olden Amber) */}
                    <rect x="1690" y="835" width="26" height="55" fill="#3D3539" />
                    <rect x="1684" y="810" width="38" height="28" fill="#4F484F" />
                    <rect x="1694" y="817" width="18" height="14" fill="#F0B569" fillOpacity="0.92" />
                    <polygon points="1674,810 1703,790 1732,810" fill="#241B1C" />
                </svg>
            );
        default:
            return null;
    }
}
