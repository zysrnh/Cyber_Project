import { useCallback, useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useActiveSection } from '@/hooks/useActiveSection';
import { Navbar } from '@/Components/Landing/Navbar';
import { TeleportLoader } from '@/Components/Landing/TeleportLoader';
import { CloudEntranceOverlay } from '@/Components/Landing/CloudEntranceOverlay';
import { Hero } from '@/Components/Landing/Hero';
import { Features } from '@/Components/Landing/Features';
import { CardCarousel } from '@/Components/Landing/CardCarousel';
import { FinalCta } from '@/Components/Landing/FinalCta';
import { Footer } from '@/Components/Landing/Footer';
import { NightFlashlight } from '@/Components/Landing/NightFlashlight';
import type { LandingLang, LandingMode, LandingTime } from '@/Pages/Landing/landingContent';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'features', 'classes', 'cta'];

export default function Landing() {
    const [mode, setMode] = useState<LandingMode>('rpg');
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
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);
    const [portalDone, setPortalDone] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const activeSection = useActiveSection(SECTION_IDS);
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

    const handlePortalComplete = useCallback(() => {
        setPortalDone(true);
    }, []);

    useEffect(() => {
        document.documentElement.classList.add('landing-scroll-root');
        return () => {
            document.documentElement.classList.remove('landing-scroll-root');
        };
    }, []);

    useEffect(() => {
        if (reducedMotion) {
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
    }, [reducedMotion]);

    useEffect(() => {
        if (!lenisRef.current || reducedMotion) return;
        if (portalDone) {
            lenisRef.current.start();
        } else {
            lenisRef.current.stop();
        }
    }, [portalDone, reducedMotion]);

    const handleNavigate = (sectionId: string) => {
        const target = document.getElementById(sectionId);
        if (!target) return;

        if (lenisRef.current && !reducedMotion) {
            lenisRef.current.scrollTo(target, { duration: 1.1 });
            return;
        }

        target.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const toggleTime = () => {
        setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'));
    };

    return (
        <>
            <Head title="CyberTavern" />

            <div className={`landing-theme ${timeMode === 'night' ? 'landing-night' : ''} min-h-screen w-full overflow-x-hidden font-sans`}>
                <NightFlashlight active={timeMode === 'night' && portalDone} reducedMotion={reducedMotion} />
                <TeleportLoader mode={mode} lang={lang} onComplete={handlePortalComplete} />
                <CloudEntranceOverlay active={portalDone} />
                <Navbar
                    mode={mode}
                    lang={lang}
                    timeMode={timeMode}
                    onChangeLang={setLang}
                    onToggleMode={toggleMode}
                    onToggleTime={toggleTime}
                    activeSection={activeSection}
                    onNavigate={handleNavigate}
                />

                <main>
                    <Hero mode={mode} lang={lang} isNight={timeMode === 'night'} reducedMotion={reducedMotion} entranceReady={portalDone} />
                    <Features mode={mode} lang={lang} />
                    <CardCarousel mode={mode} lang={lang} />
                    <div className="md:min-h-screen flex flex-col">
                        <FinalCta mode={mode} lang={lang} />
                        <Footer mode={mode} lang={lang} onNavigate={handleNavigate} />
                    </div>
                </main>
            </div>
        </>
    );
}
