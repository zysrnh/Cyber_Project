import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, MessageSquareText, Sparkles, X } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { NormalEnterView } from '@/Components/Auth/NormalEnterView';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { ClassPosterPicker } from '@/Components/Traveler/ClassPosterPicker';
import { DIVISION_NPCS } from '@/data/divisionNpcs';
import { pickSeniorDialogue } from '@/data/seniorDialogues';
import { SceneLayout } from '@/Layouts/SceneLayout';
import { runInkViewTransition } from '@/lib/inkTransition';
import {
    LandingLang,
    LandingMode,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';
import type { OnboardingClassLineItem } from '@/Pages/Traveler/Onboarding';

type FocusedZone = 'keeper' | 'npc-dkv' | 'npc-dm' | 'npc-prog' | null;

type MobileStageId = 'keeper' | 'npc-dkv' | 'npc-dm' | 'npc-prog';

const MOBILE_STAGE_ORDER: MobileStageId[] = ['keeper', 'npc-dkv', 'npc-dm', 'npc-prog'];

export default function Enter() {
    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [focusedZone, setFocusedZone] = useState<FocusedZone>(null);
    const [hoveredZone, setHoveredZone] = useState<FocusedZone>(null);
    const [mobileStageId, setMobileStageId] = useState<MobileStageId>('keeper');
    const [exiting, setExiting] = useState(false);
    const [seniorDialogOpen, setSeniorDialogOpen] = useState(true);
    const [focusedClassSlug, setFocusedClassSlug] = useState<string | null>(null);
    const [classVisitCounts, setClassVisitCounts] = useState<Record<string, number>>({});
    const [seniorDialogueTick, setSeniorDialogueTick] = useState(0);
    const prevFocusedSlugRef = useRef<string | null>(null);
    const mobileSwipeStartX = useRef<number | null>(null);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    // Preload close-up RPG NPC & Register scene images ONLY when in RPG mode (saves ~2 MB in Normal mode)
    useEffect(() => {
        if (mode !== 'rpg') return;
        const preloadUrls = [
            '/landing/login/register-bar-bg.webp',
            '/landing/login/register-parchment.webp',
            '/landing/login/dm-strategist-bg.webp',
            '/landing/login/prog-balcony-bg.webp',
            '/landing/login/dkv-scholar-bg.webp',
            '/landing/login/npc/prog-artificer.webp',
            '/landing/login/npc/prog-architect.webp',
            '/landing/login/npc/dkv-scholar.webp',
            '/landing/login/npc/dm-strategist.webp',
        ];
        preloadUrls.forEach((src) => {
            const img = new Image();
            img.src = src;
        });
    }, [mode]);

    const transitionToZone = (nextZone: FocusedZone) => {
        if (nextZone === focusedZone) return;
        setHoveredZone(null);
        setFocusedClassSlug(null);
        setClassVisitCounts({});
        prevFocusedSlugRef.current = null;
        setSeniorDialogOpen(true);
        setExiting(true);
        window.setTimeout(() => {
            setFocusedZone(nextZone);
            window.requestAnimationFrame(() => {
                setExiting(false);
            });
        }, 210);
    };

    useEffect(() => {
        if (!focusedZone) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') transitionToZone(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [focusedZone]);

    const toggleMode = (event?: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => {
                    setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
                });
            },
            1550,
            'ink',
            reducedMotion,
        );
    };

    const proceedTo = (url: string) => {
        setExiting(true);
        window.setTimeout(() => {
            router.visit(url);
        }, 180);
    };

    const isRpg = mode === 'rpg';
    const isEn = lang === 'en';
    const mobileStages = useMemo(() => {
        const dkv = DIVISION_NPCS.find((n) => n.id === 'npc-dkv')!;
        const dm = DIVISION_NPCS.find((n) => n.id === 'npc-dm')!;
        const prog = DIVISION_NPCS.find((n) => n.id === 'npc-prog')!;
        return [
            {
                id: 'keeper' as const,
                tab: 'Keeper',
                eyebrow: isEn ? 'Main Bar Counter' : 'Meja Bar Utama',
                title: 'Tavern Keeper',
                desc: isEn
                    ? 'Sign in to your account or register using your school invite seal.'
                    : 'Masuk ke akunmu atau daftar menggunakan segel undangan sekolah.',
                cta: isEn ? 'Login / Register' : 'Masuk / Daftar',
                bg: '/landing/login/register-bar-bg.webp',
                bgPos: 'object-[50%_20%]',
            },
            {
                id: 'npc-dkv' as const,
                tab: 'DKV',
                eyebrow: dkv.eyebrow[lang].rpg,
                title: 'DKV · Illusionist',
                desc: isEn
                    ? 'Craft visual identity, UI/UX, typography, and captivating creative media.'
                    : 'Ubah ide menjadi karya visual, UI/UX, tipografi, dan media kreatif.',
                cta: isEn ? 'Inspect DKV Classes' : 'Lihat Kelas DKV',
                bg: dkv.sceneBgSrc,
                bgPos: 'object-[34%_24%]',
            },
            {
                id: 'npc-dm' as const,
                tab: 'Digital',
                eyebrow: dm.eyebrow[lang].rpg,
                title: 'Digital · Bard',
                desc: isEn
                    ? 'Master copywriting, analytics, social media, SEO, and growth campaigns.'
                    : 'Kuasai copywriting, analitik tren, media sosial, SEO, dan strategi kampanye.',
                cta: isEn ? 'Inspect Digital Classes' : 'Lihat Kelas Digital',
                bg: dm.sceneBgSrc,
                bgPos: 'object-[34%_24%]',
            },
            {
                id: 'npc-prog' as const,
                tab: 'Prog',
                eyebrow: prog.eyebrow[lang].rpg,
                title: 'Programmer · Artificer',
                desc: isEn
                    ? 'Build web architecture, backend logic, and modern interactive interfaces.'
                    : 'Bangun arsitektur web, logika sistem, dan antarmuka interaktif modern.',
                cta: isEn ? 'Inspect Programmer' : 'Lihat Kelas Prog',
                bg: prog.sceneBgSrc,
                bgPos: 'object-[24%_20%]',
            },
        ];
    }, [isEn, lang]);

    const activeMobileStage =
        mobileStages.find((s) => s.id === mobileStageId) ?? mobileStages[0];

    const stepMobileStage = (delta: number) => {
        const idx = MOBILE_STAGE_ORDER.indexOf(mobileStageId);
        const next = (idx + delta + MOBILE_STAGE_ORDER.length) % MOBILE_STAGE_ORDER.length;
        setMobileStageId(MOBILE_STAGE_ORDER[next]);
    };

    const activeHighlight = focusedZone ?? hoveredZone;
    const activeNpc = DIVISION_NPCS.find((n) => n.id === focusedZone) ?? null;
    const activeNpcSceneBg = activeNpc?.sceneBgSrc;

    const previewClasses = useMemo<OnboardingClassLineItem[]>(() => {
        if (!activeNpc) return [];
        return activeNpc.classDetails.map((cls, idx) => {
            const slug = cls.name.toLowerCase();
            const tiers = cls.path.split(' → ');
            const matchedLanding = landingContent.classes.items.find((item) => item.id === slug);
            return {
                id: idx + 1,
                lineNumber: matchedLanding?.lineId ?? idx + 1,
                slug,
                division: activeNpc.division,
                rankCName: tiers[0] ?? cls.name,
                rankBName: tiers[1] ?? '',
                rankAName: tiers[2] ?? '',
                rankSName: tiers[3] ?? '',
                domainFocus: cls.focus[lang],
                descriptionRpg: matchedLanding
                    ? pickText(matchedLanding.summary, 'rpg', lang)
                    : activeNpc.desc[lang].rpg,
                descriptionNormal: matchedLanding
                    ? pickText(matchedLanding.summary, 'normal', lang)
                    : activeNpc.desc[lang].normal,
            };
        });
    }, [activeNpc, lang]);

    const handleActiveClassChange = useCallback((cls: OnboardingClassLineItem) => {
        if (prevFocusedSlugRef.current === cls.slug) return;
        prevFocusedSlugRef.current = cls.slug;
        setFocusedClassSlug(cls.slug);
        setClassVisitCounts((prev) => ({
            ...prev,
            [cls.slug]: (prev[cls.slug] ?? 0) + 1,
        }));
        setSeniorDialogueTick((t) => t + 1);
    }, []);

    const activeSeniorClass =
        (focusedClassSlug
            ? previewClasses.find((c) => c.slug === focusedClassSlug)
            : null) ??
        previewClasses[0] ??
        null;
    const activeSeniorSlug = activeSeniorClass?.slug ?? null;
    const activeSeniorDialogue = activeSeniorSlug
        ? pickSeniorDialogue(activeSeniorSlug, classVisitCounts[activeSeniorSlug] ?? 1)
        : null;

    // Illuminate the actual separated PNG silhouette(s) when cursor hovers or focuses!
    const highlightedLayerKeys: string[] = (() => {
        if (!activeHighlight) return [];
        if (activeHighlight === 'keeper') return ['tavern-keeper'];
        const npc = DIVISION_NPCS.find((n) => n.id === activeHighlight);
        return npc ? npc.layerKeys : [];
    })();

    const getSpotlightCoords = (zone: FocusedZone): { x: string; y: string; rx: string; ry: string } | null => {
        if (zone === 'keeper') return { x: '85%', y: '56%', rx: '34%', ry: '50%' };
        const npc = DIVISION_NPCS.find((n) => n.id === zone);
        if (npc) {
            return {
                x: npc.spotX,
                y: npc.spotY,
                rx: npc.id === 'npc-prog' ? '30%' : '26%',
                ry: npc.id === 'npc-prog' ? '34%' : '42%',
            };
        }
        return null;
    };

    const spot = getSpotlightCoords(activeHighlight);
    const spotlightStyle = spot
        ? {
              background: focusedZone
                  ? `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 206, 128, 0.12) 0%, rgba(14, 8, 5, 0.58) 46%, rgba(8, 4, 3, 0.88) 84%)`
                  : `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 214, 138, 0.08) 0%, rgba(16, 9, 5, 0.22) 48%, rgba(8, 4, 3, 0.52) 86%)`,
          }
        : undefined;

    const hoveredHudInfo: { eyebrow: string; title: string; hint: string } | null = (() => {
        if (focusedZone || !hoveredZone) return null;
        if (hoveredZone === 'keeper') {
            return {
                eyebrow: isEn
                    ? isRpg
                        ? 'Main Bar Counter'
                        : 'Account Access'
                    : isRpg
                      ? 'Meja Bar Utama'
                      : 'Akses Akun',
                title: isEn
                    ? isRpg
                        ? 'Tavern Keeper · Enter / Register'
                        : 'Login / Register'
                    : isRpg
                      ? 'Tavern Keeper · Masuk / Daftar'
                      : 'Masuk / Daftar',
                hint: isEn
                    ? 'Click to sign in or register with a seal'
                    : 'Klik untuk masuk atau daftar dengan segel',
            };
        }
        const npc = DIVISION_NPCS.find((n) => n.id === hoveredZone);
        if (!npc) return null;
        return {
            eyebrow: npc.eyebrow[lang][mode],
            title:
                npc.id === 'npc-dkv'
                    ? isRpg
                        ? 'DKV · Illusionist'
                        : 'Divisi DKV'
                    : npc.id === 'npc-dm'
                      ? isRpg
                          ? 'Digital · Bard'
                          : 'Digital Marketing'
                      : isRpg
                        ? 'Programmer · Artificer'
                        : 'Divisi Programmer',
            hint: isEn
                ? `Click to inspect ${npc.badge.en}`
                : `Klik untuk melihat info ${npc.badge.id}`,
        };
    })();

    if (!isRpg) {
        return (
            <>
                <Head
                    title={
                        isEn
                            ? 'Internship Divisions — CyberTavern'
                            : 'Lobi Divisi PKL — CyberTavern'
                    }
                />
                <NormalEnterView
                    lang={lang}
                    onChangeLang={setLang}
                    onRequestModeSwitch={toggleMode}
                />
            </>
        );
    }

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? 'CyberTavern Hall'
                            : 'Choose Access — CyberTavern'
                        : isRpg
                          ? 'Aula CyberTavern'
                          : 'Pilih Akses CyberTavern'
                }
            />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
                backgroundSrc={activeNpcSceneBg}
                highlightedLayerKeys={activeNpcSceneBg ? [] : highlightedLayerKeys}
                fullStage
            >
                <h1 className="sr-only">
                    {isEn
                        ? isRpg
                            ? 'Choose Login Table, Register Bar Counter, or Meet Division Seniors'
                            : 'Choose Login or Register'
                        : isRpg
                          ? 'Pilih Meja Masuk, Meja Bar Daftar, atau Temui Senior Divisi'
                          : 'Pilih Masuk atau Daftar'}
                </h1>

                {/* Dynamic Spotlight Overlay: hidden when dedicated close-up NPC scene is active */}
                {!activeNpcSceneBg && (
                    <div
                        onClick={() => {
                            if (focusedZone) setFocusedZone(null);
                        }}
                        aria-hidden={!focusedZone}
                        className={`fixed inset-0 z-20 transition-all duration-400 ${
                            focusedZone
                                ? 'opacity-100 pointer-events-auto cursor-pointer'
                                : hoveredZone
                                  ? 'opacity-100 pointer-events-none'
                                  : 'opacity-0 pointer-events-none'
                        }`}
                        style={spotlightStyle}
                    />
                )}

                {/* Unboxed, bold RPG Hover Title right below CYBERTAVERN logo */}
                <div
                    aria-live="polite"
                    className={`pointer-events-none fixed top-[74px] left-4 sm:left-6 md:left-12 z-40 transition-all duration-200 ${
                        hoveredHudInfo
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 -translate-y-1'
                    }`}
                >
                    {hoveredHudInfo && (
                        <div>
                            <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {hoveredHudInfo.eyebrow}
                            </p>
                            <p className="mt-0.5 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.98)]">
                                {hoveredHudInfo.title}
                            </p>
                            <p className="mt-1 font-sans text-xs sm:text-[13px] font-medium text-[#F5EFE6]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {hoveredHudInfo.hint}
                            </p>
                        </div>
                    )}
                </div>

                {/* =================================================================
                    INVISIBLE DIEGETIC HITBOXES — CLEAN CHARACTER GLOW ONLY (NO FLOATING BOXES!)
                   ================================================================= */}
                {DIVISION_NPCS.map((npc) => {
                    const isNpcFocused = focusedZone === npc.id;
                    const isOtherFocused = focusedZone !== null && !isNpcFocused;

                    return (
                        <button
                            key={npc.id}
                            type="button"
                            onMouseEnter={() => {
                                if (!focusedZone) setHoveredZone(npc.id);
                            }}
                            onMouseLeave={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone(npc.id);
                            }}
                            onBlur={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onClick={() => transitionToZone(npc.id)}
                            aria-label={npc.eyebrow[lang][mode]}
                            className={`hidden md:block fixed ${npc.hitboxClass} cursor-pointer focus:outline-none ${
                                isOtherFocused ? 'pointer-events-none z-10' : 'z-30'
                            }`}
                        />
                    );
                })}

                {/* Direct Hitbox over Tavern Keeper → straight into Tavern Keeper Bar (/login with Masuk | Daftar tabs) */}
                <button
                    type="button"
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('keeper');
                    }}
                    onMouseLeave={() =>
                        setHoveredZone((prev) => (prev === 'keeper' ? null : prev))
                    }
                    onFocus={() => {
                        if (!focusedZone) setHoveredZone('keeper');
                    }}
                    onBlur={() =>
                        setHoveredZone((prev) => (prev === 'keeper' ? null : prev))
                    }
                    onClick={() => proceedTo('/login')}
                    aria-label={
                        isEn
                            ? 'Tavern Keeper — Login or Register'
                            : 'Tavern Keeper — Masuk atau Daftar'
                    }
                    className={`hidden md:block fixed left-[75%] top-[35%] w-[23%] h-[46%] cursor-pointer focus:outline-none ${
                        focusedZone ? 'pointer-events-none z-10' : 'z-30'
                    }`}
                />

                {/* Mobile Character Spotlight Lobby (Option A — full-bleed NPC close-ups with swipe) */}
                {!focusedZone && (
                    <div
                        className="md:hidden fixed inset-0 z-20 overflow-hidden bg-[#120A07]"
                        onTouchStart={(e) => {
                            mobileSwipeStartX.current = e.touches[0]?.clientX ?? null;
                        }}
                        onTouchEnd={(e) => {
                            if (mobileSwipeStartX.current === null) return;
                            const delta = (e.changedTouches[0]?.clientX ?? 0) - mobileSwipeStartX.current;
                            mobileSwipeStartX.current = null;
                            if (Math.abs(delta) < 40) return;
                            stepMobileStage(delta < 0 ? 1 : -1);
                        }}
                    >
                        {/* Cross-fading full-bleed close-up scenes (no zoom) */}
                        {mobileStages.map((stage) => {
                            const isCurrent = stage.id === activeMobileStage.id;
                            return (
                                <img
                                    key={stage.id}
                                    src={stage.bg}
                                    alt={stage.title}
                                    draggable={false}
                                    className={`pointer-events-none select-none absolute inset-0 h-full w-full object-cover ${stage.bgPos} transition-opacity duration-350 ease-out motion-reduce:transition-none ${
                                        isCurrent ? 'opacity-100' : 'opacity-0'
                                    }`}
                                />
                            );
                        })}

                        {/* Soft top vignette for navbar contrast */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#120A07]/85 via-[#120A07]/35 to-transparent"
                        />

                        {/* Deep warm bottom vignette merging scene into mobile controls */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0E0704] via-[#120A07]/82 to-transparent"
                        />

                        {/* Foreground character info + CTA + 4-tab switcher */}
                        <div className="relative z-10 flex h-full flex-col justify-end px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-20">
                            <div
                                key={activeMobileStage.id}
                                className="scene-fade-in mb-4 space-y-2"
                            >
                                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                    {activeMobileStage.eyebrow}
                                </p>
                                <h2 className="font-cinzel text-[26px] font-bold uppercase tracking-[0.06em] leading-[1.08] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                                    {activeMobileStage.title}
                                </h2>
                                <p className="font-sans text-[12.5px] leading-relaxed text-[#F3E3C3]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                                    {activeMobileStage.desc}
                                </p>

                                <div className="pt-2 flex justify-start">
                                    <WoodButton
                                        variant="compact"
                                        onClick={() => {
                                            if (activeMobileStage.id === 'keeper') {
                                                proceedTo('/login');
                                            } else {
                                                transitionToZone(activeMobileStage.id);
                                            }
                                        }}
                                        className="min-w-[205px] justify-center !px-6"
                                    >
                                        {activeMobileStage.cta}
                                    </WoodButton>
                                </div>
                            </div>

                            {/* Sleek 4-character tab switcher */}
                            <div
                                role="tablist"
                                aria-label={isEn ? 'Choose character' : 'Pilih karakter'}
                                className="grid grid-cols-4 gap-1 rounded-lg border border-[#C59B5F]/30 bg-[#140B07]/85 p-1 backdrop-blur-md"
                            >
                                {mobileStages.map((stage) => {
                                    const isActive = stage.id === activeMobileStage.id;
                                    return (
                                        <button
                                            key={stage.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={isActive}
                                            onClick={() => setMobileStageId(stage.id)}
                                            className={`relative rounded-md py-2 px-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.1em] transition-all duration-200 ${
                                                isActive
                                                    ? 'bg-gradient-to-b from-[#6B3219] to-[#4A1F0F] text-[#FFE8B0] border border-[#D9A85A]/60 shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                                                    : 'text-[#F3E3C3]/70 border border-transparent hover:text-[#FFF8F1]'
                                            }`}
                                        >
                                            {stage.tab}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* =================================================================
                    DEDICATED CLOSE-UP NPC SCENE + UNROLLING PARCHMENT SCROLL (Unified with Onboarding)
                   ================================================================= */}
                {activeNpc && activeNpc.sceneBgSrc && (
                    <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between gap-2.5 px-3 sm:px-8 pt-[68px] sm:pt-[72px] pb-4 pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto no-scrollbar">
                        {/* Click backdrop on left side to return to Tavern Hall */}
                        <div
                            onClick={() => transitionToZone(null)}
                            aria-hidden="true"
                            className="pointer-events-auto fixed inset-0 z-0 cursor-pointer"
                        />

                        <div className="relative z-50 flex flex-col items-start gap-1.5 shrink-0 md:fixed md:top-[74px] md:left-6 lg:left-12">
                            <p className="font-cinzel text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#FFF8F1] [text-shadow:0_2px_10px_rgba(0,0,0,0.98),0_0_4px_rgba(0,0,0,0.98),0_1px_2px_rgba(0,0,0,1)]">
                                {activeNpc.eyebrow[lang][mode]}
                            </p>
                            <button
                                type="button"
                                onClick={() => transitionToZone(null)}
                                className="pointer-events-auto tavern-frame-btn"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Back to Hall' : 'Kembali ke Aula'}</span>
                            </button>
                        </div>

                        <div className="relative z-10 my-auto flex w-full justify-center md:justify-end md:pr-[2%] lg:pr-[3.5%] py-1">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-label={activeNpc.title[lang][mode]}
                                className="pointer-events-auto w-full max-w-[500px] lg:max-w-[525px] desk-paper-enter"
                            >
                                <FantasyScrollPanel
                                    delayMs={40}
                                    compact
                                    className="w-full shadow-2xl"
                                    bodyClassName="!px-[11%] sm:!px-[13%] !pt-[11.5%] !pb-[6.5%] !min-h-0"
                                >
                                    <div className="space-y-2.5">
                                        <div>
                                            <h2 className="font-cinzel text-[15px] sm:text-[18px] font-bold uppercase tracking-[0.05em] text-[#241108] leading-tight">
                                                {activeNpc.title[lang][mode]}
                                            </h2>
                                            <p className="mt-1 font-sans text-[11.5px] leading-snug text-[#3F2414]">
                                                {activeNpc.desc[lang][mode]}
                                            </p>
                                        </div>

                                        <ClassPosterPicker
                                            classes={previewClasses}
                                            selectedClassId={null}
                                            divisionBadge={activeNpc.badge[lang]}
                                            mode={mode}
                                            lang={lang}
                                            readOnly
                                            onSelect={() => {}}
                                            onActiveClassChange={handleActiveClassChange}
                                            resolveSummary={(cls) =>
                                                mode === 'rpg'
                                                    ? cls.descriptionRpg
                                                    : cls.descriptionNormal
                                            }
                                        />

                                        <div className="hidden md:flex pt-0.5 justify-center">
                                            <WoodButton
                                                variant="compact"
                                                onClick={() => transitionToZone(null)}
                                                className="max-w-full !px-5 !text-[11px] sm:!text-[12px] !tracking-[0.13em]"
                                            >
                                                <span className="inline-flex items-center gap-1.5">
                                                    <ArrowLeft className="h-3.5 w-3.5" />
                                                    <span>
                                                        {isEn ? 'Back to Hall' : 'Kembali ke Aula'}
                                                    </span>
                                                </span>
                                            </WoodButton>
                                        </div>
                                    </div>
                                </FantasyScrollPanel>
                            </div>
                        </div>

                        {/* Mobile Compact Senior Banter Strip (inline below scroll so it never overlaps CTA) */}
                        {activeSeniorDialogue && (
                            <div className="md:hidden relative z-30 w-full max-w-[500px] mx-auto pb-1">
                                {seniorDialogOpen ? (
                                    <div
                                        role="region"
                                        aria-live="polite"
                                        aria-label={activeSeniorDialogue.speaker[lang]}
                                        className="pointer-events-auto rounded-[3px] border border-[#C89448]/80 bg-[#180E09]/95 px-3 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.85)]"
                                    >
                                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#6E4427]/60">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <img
                                                    src={activeSeniorDialogue.portraitSrc}
                                                    alt={activeSeniorDialogue.speaker[lang]}
                                                    draggable={false}
                                                    className="h-8 w-8 rounded-full object-cover object-top bg-[#24130A] border border-[#C89448]/60 shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFF3DC] truncate">
                                                        {activeSeniorDialogue.speaker[lang]}
                                                    </p>
                                                    <p className="font-cinzel text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#F0BE6E]/85 truncate">
                                                        {activeSeniorDialogue.role[lang]}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setSeniorDialogOpen(false)}
                                                aria-label={isEn ? 'Hide dialogue' : 'Tutup dialog'}
                                                className="tavern-frame-icon !h-7 !w-7 shrink-0"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-[#FFF9EE]">
                                            {activeSeniorDialogue.text[lang]}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex justify-center">
                                        <button
                                            type="button"
                                            onClick={() => setSeniorDialogOpen(true)}
                                            className="pointer-events-auto tavern-frame-btn !min-h-[34px] !px-3.5 !text-[10px]"
                                        >
                                            <MessageSquareText className="h-3.5 w-3.5" />
                                            <span>{activeSeniorDialogue.speaker[lang]}</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Reactive Division Senior RPG Banter Dialogue */}
                        {activeSeniorDialogue && (
                            <div className="hidden md:block fixed bottom-5 left-6 lg:left-12 z-40 w-[min(560px,calc(100vw-570px))] lg:w-[min(600px,calc(100vw-590px))]">
                                {seniorDialogOpen ? (
                                    <div
                                        role="region"
                                        aria-live="polite"
                                        aria-label={activeSeniorDialogue.speaker[lang]}
                                        className="pointer-events-auto relative rounded-[3px] border-2 border-[#C89448]/85 bg-[#140B07]/95 p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.92)] desk-paper-enter"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -top-1.5 -left-1.5 h-2.5 w-2.5 rotate-45 border border-[#F0BE6E] bg-[#6E2511]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -top-1.5 -right-1.5 h-2.5 w-2.5 rotate-45 border border-[#F0BE6E] bg-[#6E2511]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rotate-45 border border-[#F0BE6E] bg-[#6E2511]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rotate-45 border border-[#F0BE6E] bg-[#6E2511]"
                                        />

                                        <div className="relative border border-[#6E4427]/85 bg-[#1B100A]/98 px-4 pl-[154px] lg:pl-[176px] py-3.5 min-h-[124px] flex flex-col justify-between gap-2.5">
                                            <img
                                                key={activeSeniorDialogue.portraitSrc}
                                                src={activeSeniorDialogue.portraitSrc}
                                                alt={activeSeniorDialogue.speaker[lang]}
                                                draggable={false}
                                                className="pointer-events-none select-none absolute left-2.5 bottom-0 h-[168px] lg:h-[188px] w-auto object-contain object-bottom drop-shadow-[0_10px_22px_rgba(0,0,0,0.92)] z-20 scene-fade-in"
                                            />

                                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#6E4427]/65">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center gap-1.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFF3DC]">
                                                        <MessageSquareText className="h-3.5 w-3.5 text-[#F0BE6E]" />
                                                        <span>
                                                            {activeSeniorDialogue.speaker[lang]}
                                                        </span>
                                                    </span>
                                                    <span className="font-cinzel text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#F0BE6E]/90">
                                                        {activeSeniorDialogue.role[lang]}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setSeniorDialogOpen(false)}
                                                    aria-label={
                                                        isEn ? 'Hide dialogue' : 'Tutup dialog'
                                                    }
                                                    className="tavern-frame-icon"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>

                                            <p
                                                key={`${activeSeniorSlug}-${seniorDialogueTick}`}
                                                className="font-sans text-[13.5px] lg:text-[14.5px] font-medium leading-relaxed text-[#FFF9EE] scene-fade-in"
                                            >
                                                {activeSeniorDialogue.text[lang]}
                                            </p>

                                            {activeSeniorClass && (
                                                <div className="flex items-center justify-end gap-1.5 pt-0.5">
                                                    <span className="h-1.5 w-1.5 rotate-45 bg-[#F0BE6E]" />
                                                    <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#F0BE6E]/90">
                                                        {activeSeniorClass.rankCName} ·{' '}
                                                        {activeSeniorClass.domainFocus}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setSeniorDialogOpen(true)}
                                        className="pointer-events-auto tavern-frame-btn"
                                    >
                                        <MessageSquareText className="h-3.5 w-3.5" />
                                        <span>{activeSeniorDialogue.speaker[lang]}</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* =================================================================
                    SPOTLIGHT DIALOG — DIVISION SENIOR NPC (when no dedicated close-up scene yet)
                   ================================================================= */}
                {activeNpc && !activeNpc.sceneBgSrc && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className={`fixed z-40 top-1/2 -translate-y-1/2 w-[min(92vw,540px)] px-4 sm:px-0 desk-paper-enter ${
                            activeNpc.dialogSide === 'right'
                                ? 'left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[7%]'
                                : 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[7%]'
                        }`}
                    >
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
                            {/* Transparent Faceless Senior NPC Portrait(s) */}
                            <div className="relative flex items-end justify-center shrink-0">
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -inset-6"
                                    style={{
                                        background:
                                            'radial-gradient(closest-side, rgba(255, 214, 134, 0.32) 0%, transparent 100%)',
                                    }}
                                />
                                <div className="relative flex items-end -space-x-6">
                                    {activeNpc.portraits.map((portrait, idx) => (
                                        <img
                                            key={portrait.src}
                                            src={portrait.src}
                                            alt={portrait.alt}
                                            draggable={false}
                                            className={`relative object-contain select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] ${
                                                activeNpc.portraits.length > 1
                                                    ? idx === 0
                                                        ? 'h-44 sm:h-52 z-10'
                                                        : 'h-40 sm:h-48 opacity-95'
                                                    : 'h-48 sm:h-56'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Division Lore & Actions (Info-Only) */}
                            <div className="flex-1 text-center sm:text-left">
                                <div className="inline-flex items-center gap-1.5 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#D9A85A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                                    <Sparkles className="h-3 w-3" />
                                    <span>{activeNpc.eyebrow[lang][mode]}</span>
                                </div>

                                <h2 className="mt-1.5 font-cinzel text-xl sm:text-2xl font-bold uppercase tracking-[0.08em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                                    {activeNpc.title[lang][mode]}
                                </h2>

                                <div className="my-3 flex items-center justify-center sm:justify-start gap-2.5">
                                    <span className="h-[1px] w-12 bg-[#D4A15A]/70" />
                                    <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0]" />
                                    <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6E3B0]/85">
                                        {activeNpc.badge[lang]}
                                    </span>
                                </div>

                                <p className="font-sans text-[13.5px] leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                    {activeNpc.desc[lang][mode]}
                                </p>

                                <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-1.5">
                                    {activeNpc.classes.map((cls) => (
                                        <span
                                            key={cls}
                                            className="rounded-[3px] border border-[#D4A15A]/45 bg-[#1B100A]/80 px-2 py-0.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F6E3B0]"
                                        >
                                            {cls}
                                        </span>
                                    ))}
                                </div>

                                <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                                    <WoodButton
                                        variant="secondary"
                                        onClick={() => setFocusedZone(null)}
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            <ArrowLeft className="h-3.5 w-3.5" />
                                            <span>
                                                {isEn ? 'Back to Hall' : 'Kembali ke Aula'}
                                            </span>
                                        </span>
                                    </WoodButton>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
