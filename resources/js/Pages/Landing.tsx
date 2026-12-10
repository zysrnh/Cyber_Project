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
import type { LandingMode } from '@/Pages/Landing/landingContent';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'features', 'classes', 'cta'];

export default function Landing() {
    const [mode, setMode] = useState<LandingMode>('rpg');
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

        return () => {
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

    return (
        <>
            <Head title="Cyber_Project" />

            <div className="landing-theme min-h-screen w-full overflow-x-hidden font-sans">
                <TeleportLoader mode={mode} onComplete={handlePortalComplete} />
                <CloudEntranceOverlay active={portalDone} />
                <Navbar
                    mode={mode}
                    onToggleMode={toggleMode}
                    activeSection={activeSection}
                    onNavigate={handleNavigate}
                />

                <main>
                    <Hero mode={mode} reducedMotion={reducedMotion} entranceReady={portalDone} />
                    <Features mode={mode} />
                    <CardCarousel mode={mode} />
                    <FinalCta mode={mode} />
                </main>

                <Footer mode={mode} onNavigate={handleNavigate} />
            </div>
        </>
    );
}
