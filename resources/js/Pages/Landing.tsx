import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head } from '@inertiajs/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useActiveSection } from '@/hooks/useActiveSection';
import { Navbar } from '@/Components/Landing/Navbar';
import { NormalLandingView } from '@/Components/Landing/NormalLandingView';
import { TeleportLoader } from '@/Components/Landing/TeleportLoader';
import { CloudEntranceOverlay } from '@/Components/Landing/CloudEntranceOverlay';
import { Hero } from '@/Components/Landing/Hero';
import { Features } from '@/Components/Landing/Features';
import { CardCarousel } from '@/Components/Landing/CardCarousel';
import { FinalCta } from '@/Components/Landing/FinalCta';
import { Footer } from '@/Components/Landing/Footer';
import { NightFlashlight } from '@/Components/Landing/NightFlashlight';
import { WoodButton } from '@/Components/Landing/WoodButton';
import type { LandingLang, LandingMode, LandingTime } from '@/Pages/Landing/landingContent';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'features', 'classes', 'cta'];

function buildInkPolygon(cx: number, cy: number, baseRadius: number, seed: number): string {
    const points = 48;
    const coords: string[] = [];
    for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const wobble =
            1 +
            0.22 * Math.sin(angle * 5 + seed) +
            0.14 * Math.cos(angle * 9 - seed * 1.7) +
            0.09 * Math.sin(angle * 13 + seed * 2.3);
        const r = Math.max(0, baseRadius * wobble);
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        coords.push(`${px.toFixed(1)}px ${py.toFixed(1)}px`);
    }
    return `polygon(${coords.join(', ')})`;
}

export default function Landing() {
    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [modeConfirmOpen, setModeConfirmOpen] = useState(false);
    const modeOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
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

    const requestModeToggle = (event?: React.MouseEvent<HTMLButtonElement>) => {
        if (event?.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect();
            modeOriginRef.current = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
            };
        } else {
            modeOriginRef.current = {
                x: window.innerWidth - 64,
                y: 36,
            };
        }
        setModeConfirmOpen(true);
    };

    const confirmModeSwitch = () => {
        const targetMode: LandingMode = mode === 'rpg' ? 'normal' : 'rpg';
        setModeConfirmOpen(false);

        const applySwitch = () => {
            if (targetMode === 'rpg') {
                setPortalDone(true);
            }
            setMode(targetMode);
            window.scrollTo({ top: 0, behavior: 'auto' });
        };

        const doc = document as Document & {
            startViewTransition?: (cb: () => void) => {
                ready: Promise<void>;
                finished: Promise<void>;
            };
        };

        if (reducedMotion || typeof doc.startViewTransition !== 'function') {
            applySwitch();
            return;
        }

        const { x, y } = modeOriginRef.current;
        const maxRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );

        document.documentElement.classList.add('ink-mode-transition');
        const transition = doc.startViewTransition(() => {
            flushSync(() => {
                applySwitch();
            });
        });

        transition.ready
            .then(() => {
                const seed = targetMode === 'normal' ? 1.4 : 3.9;
                const keyframes: Keyframe[] = [
                    { clipPath: buildInkPolygon(x, y, 0, seed), offset: 0 },
                    { clipPath: buildInkPolygon(x, y, maxRadius * 0.22, seed + 0.6), offset: 0.25 },
                    { clipPath: buildInkPolygon(x, y, maxRadius * 0.56, seed + 1.3), offset: 0.58 },
                    { clipPath: buildInkPolygon(x, y, maxRadius * 0.92, seed + 1.9), offset: 0.84 },
                    { clipPath: buildInkPolygon(x, y, maxRadius * 1.32, seed + 2.4), offset: 1 },
                ];

                document.documentElement.animate(keyframes, {
                    duration: 950,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    fill: 'forwards',
                    pseudoElement: '::view-transition-new(root)',
                });
            })
            .catch(() => {
                document.documentElement.classList.remove('ink-mode-transition');
            });

        transition.finished.finally(() => {
            document.documentElement.classList.remove('ink-mode-transition');
        });
    };

    const toggleTime = () => {
        setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'));
    };

    const isEn = lang === 'en';
    const nextModeLabel =
        mode === 'rpg'
            ? isEn
                ? 'Normal Mode'
                : 'Mode Normal'
            : isEn
              ? 'RPG Mode'
              : 'Mode RPG';

    return (
        <>
            <Head title="CyberTavern" />

            {mode === 'normal' ? (
                <NormalLandingView
                    lang={lang}
                    onChangeLang={setLang}
                    onRequestModeSwitch={requestModeToggle}
                    onNavigate={handleNavigate}
                />
            ) : (
                <div className={`landing-theme ${timeMode === 'night' ? 'landing-night' : ''} min-h-screen w-full overflow-x-hidden font-sans`}>
                    <NightFlashlight active={timeMode === 'night' && portalDone} reducedMotion={reducedMotion} />
                    <TeleportLoader mode={mode} lang={lang} onComplete={handlePortalComplete} />
                    <CloudEntranceOverlay active={portalDone} />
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
                        <Hero mode={mode} lang={lang} isNight={timeMode === 'night'} reducedMotion={reducedMotion} entranceReady={portalDone} />
                        <Features mode={mode} lang={lang} />
                        <CardCarousel mode={mode} lang={lang} />
                        <div className="md:min-h-screen flex flex-col">
                            <FinalCta mode={mode} lang={lang} />
                            <Footer mode={mode} lang={lang} onNavigate={handleNavigate} />
                        </div>
                    </main>
                </div>
            )}

            {modeConfirmOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={isEn ? 'Confirm Mode Switch' : 'Konfirmasi Ganti Mode'}
                    onClick={() => setModeConfirmOpen(false)}
                    className="fixed inset-0 z-[90] flex items-center justify-center bg-[#090402]/82 backdrop-blur-xs p-4 cursor-pointer"
                >
                    {mode === 'rpg' ? (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="landing-theme relative w-full max-w-md rounded-[4px] border-2 border-[#C89448]/80 bg-[#1B110B] p-6 text-[#FFF8F1] shadow-[0_24px_60px_rgba(0,0,0,0.85)] cursor-default space-y-4"
                        >
                            <div className="space-y-1.5">
                                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E]">
                                    {isEn ? 'Interface Mode' : 'Mode Antarmuka'}
                                </p>
                                <h2 className="font-cinzel text-lg font-bold uppercase tracking-[0.06em] text-[#FFF8F1]">
                                    {isEn
                                        ? `Switch to ${nextModeLabel}?`
                                        : `Beralih ke ${nextModeLabel}?`}
                                </h2>
                                <p className="text-xs sm:text-sm leading-relaxed text-[#EEDFCB]/90">
                                    {isEn
                                        ? 'The landing page will switch to a clean, standard layout without RPG visuals. You can switch back anytime.'
                                        : 'Tampilan halaman akan berubah menjadi antarmuka standar yang formal tanpa visual RPG. Kamu bisa kembali ke Mode RPG kapan saja.'}
                                </p>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setModeConfirmOpen(false)}
                                    className="tavern-frame-btn !min-h-[36px] !px-4 !text-[10.5px]"
                                >
                                    <span>{isEn ? 'Cancel' : 'Batal'}</span>
                                </button>
                                <WoodButton variant="primary" onClick={confirmModeSwitch}>
                                    {isEn ? 'Switch Now' : 'Ya, Ganti Mode'}
                                </WoodButton>
                            </div>
                        </div>
                    ) : (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-md rounded-[2px] border border-[#D8D2C5] bg-[#FFFFFF] p-6 text-[#1C1917] shadow-2xl cursor-default space-y-4"
                        >
                            <div className="space-y-1.5">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A351E]">
                                    {isEn ? 'Interface Mode' : 'Mode Antarmuka'}
                                </p>
                                <h2 className="text-lg font-bold text-[#1C1917]">
                                    {isEn
                                        ? `Return to ${nextModeLabel}?`
                                        : `Kembali ke ${nextModeLabel}?`}
                                </h2>
                                <p className="text-sm leading-relaxed text-[#57534E]">
                                    {isEn
                                        ? 'The landing page will return to the interactive CyberTavern RPG theme.'
                                        : 'Tampilan halaman akan kembali ke tema interaktif CyberTavern RPG.'}
                                </p>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setModeConfirmOpen(false)}
                                    className="rounded-[2px] border border-[#D8D2C5] bg-[#F5F3EE] px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#EAE5DA] cursor-pointer transition-colors"
                                >
                                    {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmModeSwitch}
                                    className="rounded-[2px] bg-[#7A351E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E2715] cursor-pointer transition-colors"
                                >
                                    {isEn ? 'Switch to RPG' : 'Ya, Kembali ke RPG'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
