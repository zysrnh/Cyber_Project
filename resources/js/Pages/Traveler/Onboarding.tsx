import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Dices, MessageSquareText, ShieldAlert, Sparkles, X } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { FlipCard } from '@/Components/Landing/FlipCard';
import { TavernTableBackground } from '@/Components/Landing/TavernTableBackground';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { DIVISION_NPCS, DivisionKey, NpcSpotlightMeta } from '@/data/divisionNpcs';
import { SceneLayout } from '@/Layouts/SceneLayout';
import {
    ClassCardItem,
    LandingLang,
    LandingMode,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';

export interface OnboardingClassLineItem {
    id: number;
    lineNumber: number;
    slug: string;
    division: DivisionKey;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

interface OnboardingProps {
    classLines: OnboardingClassLineItem[];
    guildName: string | null;
    periodName: string | null;
}

type GachaPhase = 'idle' | 'rolling' | 'revealing' | 'revealed';

const KEEPER_DIVISION_COMMENTS: Record<
    NpcSpotlightMeta['id'],
    { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } }
> = {
    'npc-dkv': {
        id: {
            rpg: 'Itu Illusionist di meja pojok kiri! Cocok kalau kamu ingin menempa jalur visual, ilustrasi, tipografi, atau desain UI/UX.',
            normal: 'Itu pembimbing Divisi DKV — cocok kalau minatmu di desain grafis, UI/UX, branding, atau media kreatif.',
        },
        en: {
            rpg: 'That Illusionist at the corner table guides DKV — ideal if you craft illustrations, brand identity, or UI/UX.',
            normal: 'That is the Visual Design (DKV) lead — great if you focus on graphic design, UI/UX, or motion.',
        },
    },
    'npc-dm': {
        id: {
            rpg: 'Di bangku bar itu sang Bard! Kalau kamu jago meramu kata, membaca tren audiens, SEO, atau strategi iklan, temui dia.',
            normal: 'Itu pembimbing Digital Marketer — cocok buat kamu yang suka copywriting, sosial media, iklan digital, dan analitik pasar.',
        },
        en: {
            rpg: 'Sitting at the counter is the Bard — talk to them if copywriting, SEO, campaigns, and audience strategy are your forte.',
            normal: 'That is the Digital Marketing lead — suited for copywriting, social media growth, paid ads, and analytics.',
        },
    },
    'npc-prog': {
        id: {
            rpg: 'Di balkon atas ada dua Artificer! Tempatnya para perakit kode — dari frontend, backend, mobile, DevOps, sampai keamanan siber.',
            normal: 'Di lantai atas itu pembimbing Programmer — mencakup jalur fullstack web, frontend, backend, DevOps, keamanan siber, hingga real-time app.',
        },
        en: {
            rpg: 'Up on the balcony are our two Artificers — guiding web, frontend, backend, DevOps, cybersecurity, and real-time engineers.',
            normal: 'Up on the balcony are the Engineering leads — covering fullstack, frontend, backend, DevOps, security, and real-time apps.',
        },
    },
};

export default function Onboarding({ classLines, guildName, periodName }: OnboardingProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });

    const [selectedNpcId, setSelectedNpcId] = useState<NpcSpotlightMeta['id'] | null>(null);
    const [hoveredZone, setHoveredZone] = useState<NpcSpotlightMeta['id'] | 'keeper' | null>(null);
    const [keeperDialogOpen, setKeeperDialogOpen] = useState(true);
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [exiting, setExiting] = useState(false);

    // Gacha modal state (reuses Landing Page FlipCard + TavernTableBackground)
    const [gachaOpen, setGachaOpen] = useState(false);
    const [gachaPhase, setGachaPhase] = useState<GachaPhase>('idle');
    const [gachaIndex, setGachaIndex] = useState(0);
    const [gachaRevealingId, setGachaRevealingId] = useState<string | null>(null);
    const [gachaRevealedMap, setGachaRevealedMap] = useState<Record<string, boolean>>({});
    const gachaTimersRef = useRef<number[]>([]);

    const form = useForm<{ division: string; rpg_class_line_id: number | '' }>({
        division: '',
        rpg_class_line_id: '',
    });

    const clearGachaTimers = useCallback(() => {
        gachaTimersRef.current.forEach((id) => window.clearTimeout(id));
        gachaTimersRef.current = [];
    }, []);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        const preloadUrls = [
            '/landing/login/bard-bar-bg.webp',
            '/landing/login/prog-balcony-bg.webp',
            '/landing/login/dkv-frieren-bg.webp',
            '/landing/login/npc/tavern-keeper.webp',
            '/landing/tavern/table-clean.webp',
            ...classLines.map((c) => `/landing/cards/${c.slug}.webp`),
        ];
        preloadUrls.forEach((src) => {
            const img = new Image();
            img.src = src;
        });
    }, [classLines]);

    useEffect(() => clearGachaTimers, [clearGachaTimers]);

    const activeNpc = DIVISION_NPCS.find((npc) => npc.id === selectedNpcId) ?? null;

    const divisionClasses = useMemo(() => {
        if (!activeNpc) return [];
        return classLines.filter((c) => c.division === activeNpc.division);
    }, [activeNpc, classLines]);

    // Map each DB class line to full Landing Page ClassCardItem (for FlipCard & localized copy)
    const landingCardBySlug = useMemo(() => {
        const map = new Map<string, ClassCardItem>();
        landingContent.classes.items.forEach((item) => {
            map.set(item.id, item);
        });
        return map;
    }, []);

    const divisionCards = useMemo(() => {
        return divisionClasses.map((cls) => {
            const matched = landingCardBySlug.get(cls.slug);
            if (matched) {
                return { cls, card: matched };
            }
            const fallbackCard: ClassCardItem = {
                id: cls.slug,
                lineId: cls.lineNumber,
                rank: 'C',
                name: {
                    rpg: cls.rankCName.toUpperCase(),
                    normal: cls.rankCName.toUpperCase(),
                    rpgEn: cls.rankCName.toUpperCase(),
                    normalEn: cls.rankCName.toUpperCase(),
                },
                tier: {
                    rpg: `${cls.rankCName} → ${cls.rankSName}`,
                    normal: cls.domainFocus,
                    rpgEn: `${cls.rankCName} → ${cls.rankSName}`,
                    normalEn: cls.domainFocus,
                },
                summary: {
                    rpg: cls.descriptionRpg,
                    normal: cls.descriptionNormal,
                    rpgEn: cls.descriptionRpg,
                    normalEn: cls.descriptionNormal,
                },
                imageFront: `/landing/cards/${cls.slug}.webp`,
            };
            return { cls, card: fallbackCard };
        });
    }, [divisionClasses, landingCardBySlug]);

    const selectedClass = useMemo(() => {
        return divisionClasses.find((c) => c.id === selectedClassId) ?? divisionClasses[0] ?? null;
    }, [divisionClasses, selectedClassId]);

    const resolveLocalizedSummary = (cls: OnboardingClassLineItem): string => {
        const matched = landingCardBySlug.get(cls.slug);
        if (lang === 'en' && matched) {
            return pickText(matched.summary, mode, 'en');
        }
        return mode === 'rpg' ? cls.descriptionRpg : cls.descriptionNormal;
    };

    const transitionToNpc = (nextId: NpcSpotlightMeta['id'] | null) => {
        if (nextId === selectedNpcId) return;
        clearGachaTimers();
        setGachaOpen(false);
        setGachaPhase('idle');
        setGachaRevealingId(null);
        setGachaRevealedMap({});
        setHoveredZone(null);
        setExiting(true);

        window.setTimeout(() => {
            setSelectedNpcId(nextId);
            if (nextId) {
                const npc = DIVISION_NPCS.find((n) => n.id === nextId);
                const firstInDivision = npc
                    ? classLines.find((c) => c.division === npc.division)
                    : undefined;
                setSelectedClassId(firstInDivision?.id ?? null);
                form.setData({
                    division: npc?.division ?? '',
                    rpg_class_line_id: firstInDivision?.id ?? '',
                });
            } else {
                setSelectedClassId(null);
                form.setData({ division: '', rpg_class_line_id: '' });
            }
            window.requestAnimationFrame(() => setExiting(false));
        }, 210);
    };

    const startGachaDraw = useCallback(() => {
        if (divisionCards.length === 0 || gachaPhase === 'rolling' || gachaPhase === 'revealing') {
            return;
        }
        clearGachaTimers();
        setGachaRevealedMap({});
        setGachaRevealingId(null);
        setGachaOpen(true);
        setGachaPhase('rolling');

        const count = divisionCards.length;
        const startIdx = Math.floor(Math.random() * count);
        const targetIdx = Math.floor(Math.random() * count);
        const minSpins = count >= 6 ? 12 : 10;
        const remainder = (targetIdx - startIdx + count) % count;
        const totalSteps = minSpins + remainder;

        setGachaIndex(startIdx);

        // Smooth slot-reel deceleration before locking on chosen card & auto-breaking seal
        let elapsed = 260;
        for (let step = 1; step <= totalSteps; step++) {
            const progress = step / totalSteps;
            const interval = Math.round(95 + Math.pow(progress, 2.2) * 290);
            elapsed += interval;
            const nextSlot = (startIdx + step) % count;
            const timerId = window.setTimeout(() => {
                setGachaIndex(nextSlot);
            }, elapsed);
            gachaTimersRef.current.push(timerId);
        }

        const pickedEntry = divisionCards[targetIdx];
        const revealTimer = window.setTimeout(() => {
            setGachaPhase('revealing');
            setSelectedClassId(pickedEntry.cls.id);
            form.setData({
                division: pickedEntry.cls.division,
                rpg_class_line_id: pickedEntry.cls.id,
            });
            setGachaRevealingId(pickedEntry.card.id);
        }, elapsed + 420);
        gachaTimersRef.current.push(revealTimer);
    }, [clearGachaTimers, divisionCards, form, gachaPhase]);

    const handleGachaRevealComplete = useCallback((cardId: string) => {
        setGachaRevealedMap((prev) => ({ ...prev, [cardId]: true }));
        setGachaRevealingId(null);
        setGachaPhase('revealed');
    }, []);

    const closeGachaStage = useCallback(() => {
        if (gachaPhase === 'rolling' || gachaPhase === 'revealing') return;
        clearGachaTimers();
        setGachaOpen(false);
        setGachaPhase('idle');
    }, [clearGachaTimers, gachaPhase]);

    useEffect(() => {
        if (!selectedNpcId && !gachaOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            if (gachaOpen) {
                closeGachaStage();
            } else if (selectedNpcId) {
                transitionToNpc(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedNpcId, gachaOpen, closeGachaStage]);

    const selectClassManually = (item: OnboardingClassLineItem) => {
        setSelectedClassId(item.id);
        form.setData({
            division: item.division,
            rpg_class_line_id: item.id,
        });
    };

    const submitSelectedClass = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!activeNpc || !selectedClass) return;
        if (gachaOpen && gachaPhase !== 'revealed') return;

        form.transform(() => ({
            division: activeNpc.division,
            rpg_class_line_id: selectedClass.id,
        }));

        form.post('/traveler/onboarding', {
            onSuccess: () => setExiting(true),
        });
    };

    const handleLogout = () => {
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';
    const activeSceneBg = activeNpc?.sceneBgSrc;
    const hoveredNpc =
        hoveredZone && hoveredZone !== 'keeper'
            ? DIVISION_NPCS.find((n) => n.id === hoveredZone) ?? null
            : null;

    // Illuminate hovered NPC, OR illuminate Tavern Keeper while his greeting dialogue is speaking
    const highlightedLayerKeys: string[] = (() => {
        if (activeSceneBg) return [];
        if (hoveredZone === 'keeper') return ['tavern-keeper'];
        if (hoveredNpc) return hoveredNpc.layerKeys;
        if (keeperDialogOpen) return ['tavern-keeper'];
        return [];
    })();

    const spotlightStyle = hoveredNpc
        ? {
              background: `radial-gradient(ellipse ${
                  hoveredNpc.id === 'npc-prog' ? '30%' : '26%'
              } ${
                  hoveredNpc.id === 'npc-prog' ? '34%' : '42%'
              } at ${hoveredNpc.spotX} ${hoveredNpc.spotY}, rgba(255, 214, 138, 0.09) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.54) 86%)`,
          }
        : undefined;

    const topHudInfo = hoveredNpc
        ? {
              eyebrow: hoveredNpc.eyebrow[lang][mode],
              title:
                  hoveredNpc.id === 'npc-dkv'
                      ? isRpg
                          ? 'DKV · Illusionist'
                          : 'Divisi DKV'
                      : hoveredNpc.id === 'npc-dm'
                        ? isRpg
                            ? 'Digital · Bard'
                            : 'Digital Marketing'
                        : isRpg
                          ? 'Programmer · Artificer'
                          : 'Divisi Programmer',
              hint: isEn
                  ? `Click to choose (${hoveredNpc.badge.en})`
                  : `Klik untuk memilih (${hoveredNpc.badge.id})`,
          }
        : {
              eyebrow: `${auth.user?.name ?? 'Traveler'}${guildName ? ` · ${guildName}` : ''}${periodName ? ` · ${periodName}` : ''}`,
              title: isEn
                  ? isRpg
                      ? 'Choose Your Division'
                      : 'Select Division'
                  : isRpg
                    ? 'Pilih Divisi Petualang'
                    : 'Pilih Divisi PKL',
              hint: isEn
                  ? 'Select one of the 3 Division Seniors in the hall'
                  : 'Pilih salah satu dari 3 Senior Divisi di aula',
          };

    const keeperDialogueText = (() => {
        if (hoveredNpc) {
            return KEEPER_DIVISION_COMMENTS[hoveredNpc.id][lang][mode];
        }
        const travelerName = auth.user?.name ?? 'Traveler';
        if (isEn) {
            return isRpg
                ? `Welcome, Traveler ${travelerName}! Your invitation seal is recorded in my ledger. Before entering your room, speak with one of the three Division Seniors — Illusionist (DKV) at the left table, Bard (Digital) by the bar, or the Artificers (Programmer) up on the balcony.`
                : `Welcome, ${travelerName}! Your registration is complete. Select one of the three Division Leads in this hall (Visual Design left, Digital Marketing center, or Engineering balcony) to pick or roll your PKL specialty.`;
        }
        return isRpg
            ? `Selamat datang, Pengelana ${travelerName}! Segel undanganmu sudah kucatatkan di kitab Tavern. Sebelum masuk kamarmu, hampiri salah satu dari 3 Senior Divisi — Illusionist (DKV) di meja kiri, Bard (Digital) di depan bar, atau para Artificer (Programmer) di balkon atas!`
            : `Selamat datang, ${travelerName}! Akunmu sudah aktif. Pilih salah satu dari 3 Pembimbing Divisi di ruangan ini (DKV di kiri, Digital Marketer di tengah, atau Programmer di balkon atas) untuk menentukan jalur PKL kamu.`;
    })();

    const gachaCurrentEntry = divisionCards[gachaIndex] ?? null;

    const getCircularOffset = (index: number) => {
        const len = divisionCards.length;
        let offset = index - gachaIndex;
        if (offset > len / 2) offset -= len;
        if (offset < -len / 2) offset += len;
        return offset;
    };

    return (
        <>
            <Head
                title={
                    isEn
                        ? 'Choose Division & Class — CyberTavern'
                        : 'Pilih Divisi & Class — CyberTavern'
                }
            />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={() => setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'))}
                exiting={exiting}
                backgroundSrc={activeSceneBg}
                highlightedLayerKeys={highlightedLayerKeys}
                hideGuestLinks
                onLogout={handleLogout}
                fullStage
            >
                {/* Dynamic Hover Spotlight on Tavern Hall */}
                {!activeSceneBg && (
                    <div
                        aria-hidden="true"
                        className={`pointer-events-none fixed inset-0 z-20 transition-opacity duration-300 ${
                            hoveredNpc ? 'opacity-100' : 'opacity-0'
                        }`}
                        style={spotlightStyle}
                    />
                )}

                {/* Unboxed Top-Left HUD below CYBERTAVERN */}
                {!activeNpc && (
                    <div
                        aria-live="polite"
                        className="pointer-events-none fixed top-[74px] left-4 sm:left-6 md:left-12 z-40 max-w-lg transition-all duration-200"
                    >
                        <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            {topHudInfo.eyebrow}
                        </p>
                        <p className="mt-0.5 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.98)]">
                            {topHudInfo.title}
                        </p>
                        <p className="mt-1 font-sans text-xs sm:text-[13px] font-medium text-[#F5EFE6]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            {topHudInfo.hint}
                        </p>
                    </div>
                )}

                {/* Interactive Hitboxes for the 3 Division Seniors */}
                {!activeNpc &&
                    DIVISION_NPCS.map((npc) => (
                        <button
                            key={npc.id}
                            type="button"
                            onMouseEnter={() => setHoveredZone(npc.id)}
                            onMouseLeave={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onFocus={() => setHoveredZone(npc.id)}
                            onBlur={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onClick={() => transitionToNpc(npc.id)}
                            aria-label={npc.eyebrow[lang][mode]}
                            className={`fixed ${npc.hitboxClass} z-30 cursor-pointer focus:outline-none`}
                        />
                    ))}

                {/* Tavern Keeper Interactive Hitbox — click to re-open Tavern Master Dialogue */}
                {!activeNpc && (
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredZone('keeper')}
                        onMouseLeave={() =>
                            setHoveredZone((prev) => (prev === 'keeper' ? null : prev))
                        }
                        onClick={() => setKeeperDialogOpen((prev) => !prev)}
                        aria-label="Tavern Keeper Dialogue"
                        className="fixed left-[73%] top-[33%] w-[18%] h-[36%] z-30 cursor-pointer focus:outline-none"
                    />
                )}

                {/* Tavern Keeper RPG Dialogue Box at bottom of Hall */}
                {!activeNpc && !gachaOpen && (
                    <div className="pointer-events-none fixed bottom-3 sm:bottom-5 inset-x-3 sm:inset-x-6 z-40 flex flex-col items-center gap-2">
                        {/* Mobile quick division picker strip */}
                        <div className="md:hidden pointer-events-auto flex flex-wrap items-center justify-center gap-2">
                            {DIVISION_NPCS.map((npc) => (
                                <WoodButton
                                    key={npc.id}
                                    variant="compact"
                                    onClick={() => transitionToNpc(npc.id)}
                                >
                                    {npc.division === 'dkv'
                                        ? 'DKV'
                                        : npc.division === 'digital_marketer'
                                          ? 'Digital'
                                          : 'Programmer'}
                                </WoodButton>
                            ))}
                        </div>

                        {keeperDialogOpen ? (
                            <div
                                role="region"
                                aria-label="Tavern Keeper Guide"
                                className="pointer-events-auto relative w-full max-w-3xl rounded-[3px] border-2 border-[#C89448]/85 bg-[#140B07]/96 p-1.5 shadow-[0_24px_56px_rgba(0,0,0,0.95)] desk-paper-enter"
                            >
                                {/* Brass Corner Diamond Rivets */}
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

                                <div className="relative border border-[#6E4427]/85 bg-[#1B100A]/98 px-4 sm:px-5 py-3.5 sm:py-4">
                                    <div className="flex items-end sm:items-center gap-4 sm:gap-5">
                                        {/* Tavern Keeper Portrait Card perched smoothly on left */}
                                        <div className="hidden sm:flex shrink-0 flex-col -mt-12">
                                            <div className="relative w-[112px] aspect-[3/4] rounded-[4px] border-2 border-[#D4A15A] bg-[#24140D] shadow-[0_14px_30px_rgba(0,0,0,0.92)] overflow-hidden">
                                                {/* Subtle arcane compass crest behind character */}
                                                <svg
                                                    viewBox="0 0 120 120"
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-x-0 top-2 w-full text-[#D8B165]/20"
                                                >
                                                    <circle
                                                        cx="60"
                                                        cy="60"
                                                        r="42"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.2"
                                                        strokeDasharray="4 4"
                                                    />
                                                    <circle
                                                        cx="60"
                                                        cy="60"
                                                        r="30"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1"
                                                    />
                                                </svg>

                                                <img
                                                    src="/landing/login/npc/tavern-keeper.webp"
                                                    alt="Tavern Keeper Portrait"
                                                    draggable={false}
                                                    className="relative z-10 h-full w-full object-contain object-bottom pt-1.5 drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
                                                />

                                                {/* Inner hairline filigree */}
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-1 border border-[#F0BE6E]/30 rounded-[2px] z-20"
                                                />

                                                <div className="absolute inset-x-0 bottom-0 z-20 border-t border-[#D4A15A]/75 bg-[#140B07]/95 py-0.5 text-center">
                                                    <span className="font-cinzel text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                                        {isRpg ? 'Keeper' : 'Koordinator'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Dialogue Header, Body & Action Cue */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#6E4427]/65">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#D4A15A]/80 bg-[#7A2A14] px-3 py-0.5 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#FFF3DC]">
                                                        <MessageSquareText className="h-3 w-3 text-[#F6E3B0]" />
                                                        <span>
                                                            {isRpg
                                                                ? 'Tavern Keeper'
                                                                : 'Koordinator CyberTavern'}
                                                        </span>
                                                    </span>
                                                    <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F0BE6E]/85">
                                                        {hoveredNpc
                                                            ? hoveredNpc.eyebrow[lang][mode]
                                                            : isEn
                                                              ? 'Main Bar · Traveler Guide'
                                                              : 'Meja Bar · Pemandu Pengelana'}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setKeeperDialogOpen(false)}
                                                    aria-label={isEn ? 'Hide dialogue' : 'Tutup dialog'}
                                                    className="rounded-[2px] border border-[#6E4427]/60 bg-[#26160D] p-1 text-[#D9C7B0]/85 hover:text-[#FFF3DC] hover:border-[#D4A15A] cursor-pointer transition-colors"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>

                                            <p className="font-sans text-[13px] sm:text-[14px] leading-relaxed text-[#FAF2E6]">
                                                {keeperDialogueText}
                                            </p>

                                            <div className="mt-2.5 flex items-center justify-end gap-1.5">
                                                <span className="h-1.5 w-1.5 rotate-45 bg-[#F0BE6E]" />
                                                <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#D9A85A]/90">
                                                    {isEn
                                                        ? 'Click a Division Senior to proceed'
                                                        : 'Klik salah satu Senior Divisi untuk lanjut'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setKeeperDialogOpen(true)}
                                className="pointer-events-auto inline-flex items-center gap-2 rounded-[3px] border border-[#D4A15A]/60 bg-[#1B100A]/88 px-3.5 py-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0] shadow-[0_8px_20px_rgba(0,0,0,0.7)] hover:border-[#F0BE6E] cursor-pointer"
                            >
                                <MessageSquareText className="h-3.5 w-3.5" />
                                <span>
                                    {isEn ? 'Talk to Tavern Keeper' : 'Panggil Tavern Keeper'}
                                </span>
                            </button>
                        )}
                    </div>
                )}

                {/* Close-Up Division Class Picker (Clean Grid + Gacha Summon Trigger) */}
                {activeNpc && !gachaOpen && (
                    <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between px-4 sm:px-8 pt-[80px] pb-4 overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => transitionToNpc(null)}
                                className="pointer-events-auto inline-flex items-center gap-2 rounded-[3px] border border-[#D4A15A]/60 bg-[#1B100A]/88 px-4 py-2 font-cinzel text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0] shadow-[0_8px_20px_rgba(0,0,0,0.68)] hover:border-[#F0BE6E] hover:bg-[#26160D] cursor-pointer transition-colors"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Change Division' : 'Ganti Divisi'}</span>
                            </button>
                        </div>

                        <div className="my-auto flex w-full justify-center md:justify-end md:pr-[2%] pt-3 pb-2">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-label={activeNpc.eyebrow[lang][mode]}
                                className="pointer-events-auto w-full max-w-[640px] desk-paper-enter"
                            >
                                <FantasyScrollPanel compact className="w-full shadow-2xl">
                                    <form onSubmit={submitSelectedClass} className="space-y-3">
                                        <div className="flex flex-wrap items-start justify-between gap-2.5">
                                            <div>
                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                    {activeNpc.eyebrow[lang][mode]}
                                                </p>
                                                <h2 className="mt-0.5 font-cinzel text-lg sm:text-[21px] font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                    {isEn
                                                        ? 'Choose Your Class Path'
                                                        : 'Pilih Jalur Class Kamu'}
                                                </h2>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={divisionCards.length === 0}
                                                onClick={startGachaDraw}
                                                className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#7A3415] bg-[#6E2511] px-3.5 py-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFF3DC] shadow-[0_4px_12px_rgba(60,20,8,0.3)] hover:bg-[#8A3018] disabled:opacity-60 cursor-pointer shrink-0 transition-colors"
                                            >
                                                <Dices className="h-3.5 w-3.5" />
                                                <span>
                                                    {isEn ? 'Random Roll (Gacha)' : 'Gacha / Pilih Acak'}
                                                </span>
                                            </button>
                                        </div>

                                        <p className="font-sans text-[12px] leading-snug text-[#3F2414]">
                                            {isEn
                                                ? 'Pick a class card directly below or trigger Gacha Fate Summon to roll automatically.'
                                                : 'Klik kartu class di bawah untuk memilih sendiri, atau klik Gacha / Pilih Acak untuk undian takdir otomatis.'}
                                        </p>

                                        {/* Balanced non-overlapping card grid */}
                                        <div
                                            className={`grid gap-2.5 ${
                                                divisionClasses.length > 4
                                                    ? 'grid-cols-2 sm:grid-cols-3'
                                                    : 'grid-cols-2 sm:grid-cols-4'
                                            }`}
                                        >
                                            {divisionClasses.map((cls) => {
                                                const isPicked = selectedClass?.id === cls.id;
                                                return (
                                                    <button
                                                        key={cls.id}
                                                        type="button"
                                                        onClick={() => selectClassManually(cls)}
                                                        className={`group flex flex-col items-center rounded-[4px] border p-2 text-center transition-all cursor-pointer min-w-0 ${
                                                            isPicked
                                                                ? 'border-[#8B2C16] bg-[#8B2C16]/14 ring-2 ring-[#C6862C]/85'
                                                                : 'border-[#6E4728]/45 bg-[#FFFDF7]/65 hover:border-[#8B2C16]/80 hover:bg-[#FFF8EB]'
                                                        }`}
                                                    >
                                                        <div className="w-full max-w-[82px] aspect-[3/4] overflow-hidden rounded-[2px] border border-[#5A361D]/40 bg-[#1B100B]">
                                                            <img
                                                                src={`/landing/cards/${cls.slug}.webp`}
                                                                alt={cls.rankCName}
                                                                className="h-full w-full object-cover"
                                                                draggable={false}
                                                            />
                                                        </div>
                                                        <span className="mt-1.5 w-full truncate font-cinzel text-[10px] font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                            {cls.rankCName}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Selected Class Inspector */}
                                        {selectedClass && (
                                            <div className="rounded-[3px] border border-[#6E4728]/45 bg-[#FFF9ED]/85 px-3.5 py-2.5">
                                                <p className="font-cinzel text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A2A14]">
                                                    {selectedClass.rankCName} → {selectedClass.rankBName} → {selectedClass.rankAName} → {selectedClass.rankSName}
                                                </p>
                                                <p className="mt-0.5 font-sans text-[12px] font-bold text-[#2D180C]">
                                                    {selectedClass.domainFocus}
                                                </p>
                                                <p className="mt-0.5 font-sans text-[11.5px] leading-snug text-[#3F2414]">
                                                    {resolveLocalizedSummary(selectedClass)}
                                                </p>
                                            </div>
                                        )}

                                        {(form.errors.division || form.errors.rpg_class_line_id) && (
                                            <p
                                                role="alert"
                                                className="flex items-center gap-1.5 font-sans text-[12px] font-semibold text-[#9E1B1B]"
                                            >
                                                <ShieldAlert className="h-4 w-4 shrink-0" />
                                                <span>
                                                    {form.errors.division ??
                                                        form.errors.rpg_class_line_id}
                                                </span>
                                            </p>
                                        )}

                                        <div className="pt-1 flex justify-center sm:justify-end">
                                            <WoodButton
                                                variant="secondary"
                                                type="submit"
                                                disabled={form.processing || !selectedClass}
                                            >
                                                {form.processing
                                                    ? isEn
                                                        ? 'Locking...'
                                                        : 'Mengunci...'
                                                    : isEn
                                                      ? 'Lock Class & Enter Room'
                                                      : 'Kunci Class & Masuk Kamar'}
                                            </WoodButton>
                                        </div>
                                    </form>
                                </FantasyScrollPanel>
                            </div>
                        </div>
                    </div>
                )}

                {/* Fullscreen Landing-Style Tarot Gacha Auto-Roll Stage */}
                {activeNpc && gachaOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={isEn ? 'Fate Card Gacha' : 'Undian Kartu Class'}
                        className="landing-theme fixed inset-0 z-40 overflow-y-auto bg-[#160e0b] flex flex-col justify-center pt-[84px] pb-10 px-4 md:px-12 scene-fade-in"
                    >
                        <TavernTableBackground />

                        {/* Back to manual division scroll (disabled during active roll spin) */}
                        <div className="fixed top-[80px] left-4 sm:left-6 md:left-12 z-50">
                            <button
                                type="button"
                                disabled={gachaPhase === 'rolling' || gachaPhase === 'revealing'}
                                onClick={closeGachaStage}
                                className="inline-flex items-center gap-2 rounded-[3px] border border-[#D4A15A]/60 bg-[#1B100A]/88 px-4 py-2 font-cinzel text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0] shadow-[0_8px_20px_rgba(0,0,0,0.68)] hover:border-[#F0BE6E] disabled:opacity-40 cursor-pointer transition-colors"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Back to Scroll' : 'Kembali ke Gulungan'}</span>
                            </button>
                        </div>

                        <div className="relative z-10 w-full max-w-6xl mx-auto">
                            <header className="text-center mb-6 space-y-1.5">
                                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#F0BE6E]">
                                    {activeNpc.eyebrow[lang][mode]}
                                </p>
                                <h2
                                    className="font-cinzel font-semibold uppercase text-white tracking-[0.08em] leading-[1.08]"
                                    style={{ fontSize: 'clamp(24px, 3.6vw, 42px)' }}
                                >
                                    {gachaPhase === 'rolling'
                                        ? isEn
                                            ? 'FATE CARDS SPINNING...'
                                            : 'MENGUNDI TAKDIR CLASS...'
                                        : gachaPhase === 'revealing'
                                          ? isEn
                                              ? 'BREAKING THE CLASS SEAL...'
                                              : 'MEMBUKA SEGEL TAKDIR...'
                                          : isEn
                                            ? 'YOUR DESTINED CLASS IS SUMMONED!'
                                            : 'TAKDIR CLASSMU TELAH TERBUKA!'}
                                </h2>
                            </header>

                            {/* 3D Tarot Carousel Stage identical to Landing Page */}
                            <div className="relative flex items-center justify-center py-3 sm:py-5">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -inset-x-[10%] -inset-y-[16%]"
                                    style={{
                                        background:
                                            'radial-gradient(ellipse 56% 52% at 50% 54%, rgba(12, 6, 3, 0.62) 0%, rgba(12, 6, 3, 0.28) 54%, transparent 80%)',
                                    }}
                                />

                                <svg
                                    viewBox="0 0 960 420"
                                    aria-hidden="true"
                                    className="classes-altar-svg pointer-events-none absolute left-1/2 top-1/2 w-[96%] max-w-[940px] -translate-x-1/2 -translate-y-1/2 text-[#D8B165]"
                                >
                                    <defs>
                                        <radialGradient id="gachaAltarMask" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="white" stopOpacity="0.95" />
                                            <stop offset="65%" stopColor="white" stopOpacity="0.55" />
                                            <stop offset="100%" stopColor="white" stopOpacity="0" />
                                        </radialGradient>
                                        <mask id="gachaAltarFadeMask">
                                            <rect width="960" height="420" fill="url(#gachaAltarMask)" />
                                        </mask>
                                    </defs>
                                    <g mask="url(#gachaAltarFadeMask)">
                                        <line
                                            x1="40"
                                            y1="210"
                                            x2="920"
                                            y2="210"
                                            stroke="currentColor"
                                            strokeOpacity="0.22"
                                            strokeWidth="1"
                                        />
                                        <circle
                                            cx="480"
                                            cy="210"
                                            r="186"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeOpacity="0.18"
                                            strokeWidth="1.2"
                                            strokeDasharray="6 8"
                                        />
                                        <circle
                                            cx="480"
                                            cy="210"
                                            r="154"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeOpacity="0.26"
                                            strokeWidth="1.2"
                                        />
                                        <polygon
                                            points="480,32 658,210 480,388 302,210"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeOpacity="0.14"
                                            strokeWidth="1"
                                        />
                                    </g>
                                </svg>

                                <div
                                    className="landing-card-stage relative z-10 w-full h-[380px] sm:h-[365px] md:h-[420px] overflow-visible"
                                    style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
                                >
                                    {divisionCards.map(({ card }, index) => {
                                        const offset = getCircularOffset(index);
                                        const isCenter = offset === 0;
                                        const isAdjacent = Math.abs(offset) <= 1;
                                        const isCardRevealed = Boolean(gachaRevealedMap[card.id]);

                                        const slotTransform = isCenter
                                            ? 'translate3d(-50%, -50%, 90px) scale(1) rotateY(0deg)'
                                            : offset < 0
                                              ? 'translate3d(calc(-50% - var(--card-spread)), -50%, 0px) scale(0.84) rotateY(15deg)'
                                              : 'translate3d(calc(-50% + var(--card-spread)), -50%, 0px) scale(0.84) rotateY(-15deg)';

                                        return (
                                            <div
                                                key={card.id}
                                                className={`absolute left-1/2 top-1/2 transition-[transform,opacity,filter] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                                    isCenter
                                                        ? 'z-30 opacity-100 brightness-100'
                                                        : isAdjacent
                                                          ? 'z-20 opacity-85 brightness-75'
                                                          : 'z-10 opacity-0 pointer-events-none'
                                                }`}
                                                style={{
                                                    transform: slotTransform,
                                                    transformStyle: 'preserve-3d',
                                                }}
                                            >
                                                <FlipCard
                                                    card={card}
                                                    mode={mode}
                                                    lang={lang}
                                                    isCenter={isCenter}
                                                    revealed={isCardRevealed}
                                                    flipped={isCenter ? isCardRevealed : false}
                                                    isRevealing={gachaRevealingId === card.id}
                                                    onRevealComplete={handleGachaRevealComplete}
                                                    onClick={() => {}}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Bottom Reveal Info + Confirm CTA */}
                            <div
                                aria-live="polite"
                                className="mt-4 min-h-[110px] flex flex-col items-center justify-center text-center px-2 space-y-3"
                            >
                                {gachaPhase === 'revealed' && gachaCurrentEntry ? (
                                    <div className="max-w-xl space-y-3 scene-fade-in">
                                        <div className="space-y-1">
                                            <p className="inline-flex items-center gap-1.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E]">
                                                <Sparkles className="h-3.5 w-3.5" />
                                                <span>
                                                    {gachaCurrentEntry.cls.rankCName} →{' '}
                                                    {gachaCurrentEntry.cls.rankBName} →{' '}
                                                    {gachaCurrentEntry.cls.rankAName} →{' '}
                                                    {gachaCurrentEntry.cls.rankSName}
                                                </span>
                                            </p>
                                            <p className="text-sm font-bold text-[#FFF8F1]">
                                                {gachaCurrentEntry.cls.domainFocus}
                                            </p>
                                            <p className="text-xs sm:text-sm text-[#EEDFCB] leading-relaxed">
                                                {resolveLocalizedSummary(gachaCurrentEntry.cls)}
                                            </p>
                                        </div>

                                        <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                                            <WoodButton
                                                variant="primary"
                                                pulse
                                                disabled={form.processing}
                                                onClick={() => submitSelectedClass()}
                                            >
                                                {form.processing
                                                    ? isEn
                                                        ? 'LOCKING...'
                                                        : 'MENGUNCI...'
                                                    : isEn
                                                      ? 'LOCK CLASS & ENTER ROOM'
                                                      : 'KUNCI CLASS & MASUK KAMAR'}
                                            </WoodButton>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="font-cinzel text-xs uppercase tracking-[0.2em] text-[#F6E3B0]/85 animate-pulse">
                                        {isEn
                                            ? 'Drawing from the Division Tarot Deck...'
                                            : 'Mengocok Kartu Tarot Divisi...'}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
