import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { useParallax } from '@/hooks/useParallax';
import { useActiveSection } from '@/hooks/useActiveSection';
import { Navbar } from '@/Components/Landing/Navbar';
import { Hero } from '@/Components/Landing/Hero';
import { Features } from '@/Components/Landing/Features';
import { CardCarousel } from '@/Components/Landing/CardCarousel';
import { FinalCta } from '@/Components/Landing/FinalCta';
import { Footer } from '@/Components/Landing/Footer';
import type { LandingMode } from '@/Pages/Landing/landingContent';

const SECTION_IDS = ['hero', 'features', 'classes', 'cta'];

export default function Landing() {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const parallax = useParallax();
    const activeSection = useActiveSection(SECTION_IDS);

    useEffect(() => {
        document.documentElement.classList.add('landing-scroll-root');
        return () => {
            document.documentElement.classList.remove('landing-scroll-root');
        };
    }, []);

    const handleNavigate = (sectionId: string) => {
        const target = document.getElementById(sectionId);
        if (!target) return;
        target.scrollIntoView({
            behavior: parallax.reducedMotion ? 'auto' : 'smooth',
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
                <Navbar
                    mode={mode}
                    onToggleMode={toggleMode}
                    activeSection={activeSection}
                    onNavigate={handleNavigate}
                />

                <main>
                    <Hero mode={mode} parallax={parallax} />
                    <Features mode={mode} />
                    <CardCarousel mode={mode} />
                    <FinalCta mode={mode} />
                </main>

                <Footer mode={mode} onNavigate={handleNavigate} />
            </div>
        </>
    );
}
