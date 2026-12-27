import type React from 'react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head } from '@inertiajs/react';
import { NormalCardCarousel } from '@/Components/Landing/NormalCardCarousel';
import { NormalLandingView } from '@/Components/Landing/NormalLandingView';
import { useCardSelection } from '@/hooks/useCardSelection';
import { landingContent, type LandingLang, type LandingMode } from '@/Pages/Landing/landingContent';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark, useIndonesiaTimeMode } from '@/lib/timeOfDay';

const loadRpgLandingView = () => import('@/Components/Landing/RpgLandingView');
const RpgLandingView = lazy(loadRpgLandingView);

const SECTION_IDS: string[] = landingContent.nav.links.map((item) => item.id);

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
    const [timeMode, toggleTime] = useIndonesiaTimeMode();

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    const [portalDone, setPortalDone] = useState<boolean>(true);
    const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });
    const [dark, toggleDarkTheme] = useIndonesiaNormalDark();
    const [activeSlide, setActiveSlide] = useState(0);
    const rpgActiveSectionRef = useRef<string>('hero');
    const selection = useCardSelection();

    const handleRpgSectionChange = useCallback((sectionId: string) => {
        rpgActiveSectionRef.current = sectionId;
    }, []);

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

    const runLandingTransition = (
        event: React.MouseEvent<HTMLButtonElement> | undefined,
        applySwitch: () => void,
        duration: number,
        shape: 'ink' | 'circle' = 'ink',
    ) => runInkViewTransition(event, applySwitch, duration, shape, reducedMotion);

    const requestModeToggle = async (event?: React.MouseEvent<HTMLButtonElement>) => {
        const sectionId = mode === 'rpg' ? rpgActiveSectionRef.current : SECTION_IDS[activeSlide];
        const switchingToRpg = mode === 'normal';

        // Capture button reference BEFORE any await (React clears event.currentTarget after handler yields)
        const buttonEl = event?.currentTarget ?? null;
        const syntheticSnapshot = buttonEl
            ? ({ currentTarget: buttonEl, clientX: event?.clientX ?? 0, clientY: event?.clientY ?? 0 } as React.MouseEvent<HTMLButtonElement>)
            : undefined;

        // Preload RPG chunk before flushSync + ViewTransition so React.lazy never suspends mid-transition
        if (switchingToRpg) {
            try {
                await loadRpgLandingView();
            } catch {
                // If chunk hash changed after a fresh deploy/build, reload cleanly into RPG mode
                window.localStorage.setItem('landing_mode', 'rpg');
                window.location.reload();
                return;
            }
        }

        const applySwitch = () => {
            flushSync(() => {
                setActiveSlide(Math.max(0, SECTION_IDS.indexOf(sectionId)));
                setShowIntro(false);
                setPortalDone(true);
                setMode(switchingToRpg ? 'rpg' : 'normal');
            });
            if (switchingToRpg) {
                window.setTimeout(() => {
                    document.getElementById(sectionId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
                }, 40);
            }
        };
        void runLandingTransition(syntheticSnapshot, applySwitch, 1550);
    };

    const toggleNormalTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
        void runLandingTransition(
            event,
            () => {
                flushSync(() => toggleDarkTheme());
            },
            850,
            'circle',
        );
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
                    carousel={
                        <NormalCardCarousel
                            lang={lang}
                            selection={selection}
                            active={SECTION_IDS[activeSlide] === 'classes'}
                            passed={activeSlide >= 2}
                        />
                    }
                />
            ) : (
                <Suspense fallback={null}>
                    <RpgLandingView
                        lang={lang}
                        onChangeLang={setLang}
                        timeMode={timeMode}
                        onToggleTime={toggleTime}
                        onRequestModeSwitch={requestModeToggle}
                        reducedMotion={reducedMotion}
                        showIntro={showIntro}
                        portalDone={portalDone}
                        selection={selection}
                        onActiveSectionChange={handleRpgSectionChange}
                    />
                </Suspense>
            )}
        </>
    );
}
