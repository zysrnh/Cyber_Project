import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head } from '@inertiajs/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useActiveSection } from '@/hooks/useActiveSection';
import { Navbar } from '@/Components/Landing/Navbar';
import { NormalLandingView } from '@/Components/Landing/NormalLandingView';
import { CloudEntranceOverlay } from '@/Components/Landing/CloudEntranceOverlay';
import { Hero } from '@/Components/Landing/Hero';
import { Features } from '@/Components/Landing/Features';
import { CardCarousel, useCardSelection } from '@/Components/Landing/CardCarousel';
import { FinalCta } from '@/Components/Landing/FinalCta';
import { Footer } from '@/Components/Landing/Footer';
import { NightFlashlight } from '@/Components/Landing/NightFlashlight';
import { landingContent, type LandingLang, type LandingMode, type LandingTime } from '@/Pages/Landing/landingContent';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS: string[] = landingContent.nav.links.map(item => item.id);

// Keep the same curve commands in each frame so the browser interpolates the ink edge.
function inkFrames(x: number, y: number): Keyframe[] {
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const size = Math.min(innerWidth, innerHeight);
    const samples = 256;

    return Array.from({ length: 13 }, (_, frame) => {
        const t = frame / 12;
        // Fade the ripples at both ends to start at a point and cover every corner.
        const amplitude = size * 0.075 * Math.sin(Math.PI * t);
        const points = Array.from({ length: samples }, (_, i) => {
            const a = (i / samples) * 2 * Math.PI;
            const ripple = Math.sin(9 * a + 5 * t) + 0.55 * Math.cos(23 * a - 8 * t)
                + 0.38 * Math.sin(47 * a + 11 * t) + 0.26 * Math.cos(89 * a - 14 * t);
            const r = (radius + 48) * t + amplitude * ripple;
            const angle = a + 0.035 * Math.sin(17 * a + 6 * t) * Math.sin(Math.PI * t);
            return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
        });

        const midpoint = (i: number) => {
            const [ax, ay] = points[i];
            const [bx, by] = points[(i + 1) % samples];
            return `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
        };
        const curves = points.map(([px, py], i) => `Q${px.toFixed(1)} ${py.toFixed(1)} ${midpoint(i)}`);
        return { clipPath: `path("M${midpoint(samples - 1)}${curves.join('')}Z")` };
    });
}

export default function Landing() {
    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [showIntro, setShowIntro] = useState(mode === 'rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [timeMode, setTimeMode] = useState<LandingTime>(() => {
        if (typeof window === 'undefined') return 'sunset';
        return window.localStorage.getItem('landing_time') === 'night' ? 'night' : 'sunset';
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    useEffect(() => {
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);
    const [portalDone, setPortalDone] = useState<boolean>(true);
    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [dark, setDark] = useState(() =>
        typeof window !== 'undefined' && window.localStorage.getItem('normal_theme') === 'dark'
    );
    const [activeSlide, setActiveSlide] = useState(0);
    const selection = useCardSelection();
    const activeSection = useActiveSection(SECTION_IDS, mode === 'rpg');
    const lenisRef = useRef<Lenis | null>(null);
    const portalDoneRef = useRef<boolean>(portalDone);

    useEffect(() => {
        portalDoneRef.current = portalDone;
    }, [portalDone]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const onChange = () => setReducedMotion(mediaQuery.matches);
        onChange();
        mediaQuery.addEventListener('change', onChange);
        return () => mediaQuery.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        document.documentElement.classList.add('landing-scroll-root');
        return () => {
            document.documentElement.classList.remove('landing-scroll-root');
        };
    }, []);

    useEffect(() => {
        if (reducedMotion || mode !== 'rpg') {
            lenisRef.current = null;
            return;
        }

        const desktopMq = window.matchMedia('(min-width: 768px)');
        if (!desktopMq.matches) {
            return;
        }

        const lenis = new Lenis({
            duration: 1.15,
            smoothWheel: true,
        });
        lenisRef.current = lenis;

        lenis.on('scroll', ScrollTrigger.update);

        const onTick = (time: number) => {
            lenis.raf(time * 1000);
        };
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        if (!portalDone) {
            lenis.stop();
        }

        let isSnapping = false;
        let lastSnapAt = 0;
        let snapUnlockTimer = 0;

        const getCurrentSectionIndex = (): number => {
            let bestIdx = 0;
            let bestDist = Infinity;
            SECTION_IDS.forEach((id, idx) => {
                const el = document.getElementById(id);
                if (!el) return;
                const dist = Math.abs(el.getBoundingClientRect().top);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestIdx = idx;
                }
            });
            return bestIdx;
        };

        const snapToIndex = (nextIndex: number) => {
            const clamped = Math.max(0, Math.min(SECTION_IDS.length - 1, nextIndex));
            const target = document.getElementById(SECTION_IDS[clamped]);
            if (!target) return;

            isSnapping = true;
            lastSnapAt = performance.now();
            window.clearTimeout(snapUnlockTimer);
            snapUnlockTimer = window.setTimeout(() => {
                isSnapping = false;
            }, 1100);

            lenis.scrollTo(target, {
                duration: 0.85,
                lock: true,
                onComplete: () => {
                    window.clearTimeout(snapUnlockTimer);
                    snapUnlockTimer = window.setTimeout(() => {
                        isSnapping = false;
                    }, 160);
                },
            });
        };

        const handleWheel = (event: WheelEvent) => {
            if (!desktopMq.matches || event.ctrlKey || event.metaKey) return;
            if (!portalDoneRef.current) {
                event.preventDefault();
                return;
            }

            event.preventDefault();

            if (isSnapping || performance.now() - lastSnapAt < 900) return;
            if (Math.abs(event.deltaY) < 8) return;

            const cur = getCurrentSectionIndex();
            const dir = event.deltaY > 0 ? 1 : -1;
            const next = Math.max(0, Math.min(SECTION_IDS.length - 1, cur + dir));
            if (next !== cur) {
                snapToIndex(next);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (!desktopMq.matches || !portalDoneRef.current) return;
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const tag = (event.target as HTMLElement | null)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (event.key === 'ArrowDown' || event.key === 'PageDown') {
                event.preventDefault();
                if (!isSnapping) snapToIndex(getCurrentSectionIndex() + 1);
            } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
                event.preventDefault();
                if (!isSnapping) snapToIndex(getCurrentSectionIndex() - 1);
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.clearTimeout(snapUnlockTimer);
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('keydown', handleKeyDown);
            gsap.ticker.remove(onTick);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [reducedMotion, mode]);

    useEffect(() => {
        if (!lenisRef.current || reducedMotion || mode !== 'rpg') return;
        if (portalDone) {
            lenisRef.current.start();
        } else {
            lenisRef.current.stop();
        }
    }, [portalDone, reducedMotion, mode]);

    const handleNavigate = (sectionId: string) => {
        const target = document.getElementById(sectionId);
        if (!target) return;

        if (lenisRef.current && !reducedMotion && mode === 'rpg') {
            lenisRef.current.scrollTo(target, { duration: 1.1 });
            return;
        }

        target.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    const runLandingTransition = async (
        event: React.MouseEvent<HTMLButtonElement> | undefined,
        applySwitch: () => void,
        duration: number,
        shape: 'ink' | 'circle' = 'ink',
    ) => {
        const root = document.documentElement;
        if (root.classList.contains('ink-mode-transition')) return;

        if (reducedMotion || !document.startViewTransition) {
            applySwitch();
            return;
        }

        const rect = event?.currentTarget.getBoundingClientRect();
        const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 64;
        const y = rect ? rect.top + rect.height / 2 : 36;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
        const frames = shape === 'ink' ? inkFrames(x, y) : [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
        ];

        root.classList.add('ink-mode-transition');
        const transition = document.startViewTransition(applySwitch);
        let reveal: Animation | undefined;
        try {
            await transition.ready;
            reveal = root.animate(frames, {
                duration,
                easing: 'cubic-bezier(0.32, 0.08, 0.24, 1)',
                fill: 'forwards',
                pseudoElement: '::view-transition-new(root)',
            });
        } catch {
            // A skipped transition still runs the DOM update.
            transition.skipTransition();
        } finally {
            await transition.finished.catch(() => {});
            reveal?.cancel();
            root.classList.remove('ink-mode-transition');
        }
    };

    const requestModeToggle = (event?: React.MouseEvent<HTMLButtonElement>) => {
        const sectionId = mode === 'rpg' ? activeSection : SECTION_IDS[activeSlide];
        const applySwitch = () => {
            flushSync(() => {
                setActiveSlide(SECTION_IDS.indexOf(sectionId));
                setShowIntro(false);
                setPortalDone(true);
                setMode(mode === 'rpg' ? 'normal' : 'rpg');
            });
            if (mode === 'normal') {
                document.getElementById(sectionId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
            }
        };
        void runLandingTransition(event, applySwitch, 1550);
    };

    const toggleNormalTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
        void runLandingTransition(event, () => {
            flushSync(() => setDark(!dark));
            window.localStorage.setItem('normal_theme', dark ? 'light' : 'dark');
        }, 850, 'circle');
    };

    const toggleTime = () => {
        setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'));
    };

    return (
        <>
            <Head title="CyberTavern" />

            {mode === 'normal' ? (
                <NormalLandingView
                    lang={lang}
                    onChangeLang={setLang}
                    onRequestModeSwitch={requestModeToggle}
                    dark={dark}
                    onToggleTheme={toggleNormalTheme}
                    activeSlide={activeSlide}
                    setActiveSlide={setActiveSlide}
                    carousel={<CardCarousel mode={mode} lang={lang} selection={selection} active={SECTION_IDS[activeSlide] === 'classes'} />}
                />
            ) : (
                <div className={`landing-theme ${timeMode === 'night' ? 'landing-night' : ''} min-h-screen w-full overflow-x-hidden font-sans`}>
                    <NightFlashlight active={timeMode === 'night' && portalDone} reducedMotion={reducedMotion} />
                    {showIntro && <CloudEntranceOverlay active={portalDone} />}
                    <Navbar
                        mode={mode}
                        lang={lang}
                        timeMode={timeMode}
                        onChangeLang={setLang}
                        onToggleMode={requestModeToggle}
                        onToggleTime={toggleTime}
                        activeSection={activeSection}
                        onNavigate={handleNavigate}
                    />

                    <main>
                        <Hero mode={mode} lang={lang} isNight={timeMode === 'night'} reducedMotion={reducedMotion} entranceReady={portalDone} skipEntrance={!showIntro} />
                        <Features mode={mode} lang={lang} />
                        <CardCarousel mode={mode} lang={lang} selection={selection} active={activeSection === 'classes'} />
                        <div className="md:min-h-screen flex flex-col">
                            <FinalCta mode={mode} lang={lang} />
                            <Footer mode={mode} lang={lang} onNavigate={handleNavigate} />
                        </div>
                    </main>
                </div>
            )}
        </>
    );
}
