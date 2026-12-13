import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import gsap from 'gsap';
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Dices,
    MessageSquareText,
    ShieldAlert,
    Sparkles,
    X,
} from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { FlipCard } from '@/Components/Landing/FlipCard';
import { TavernTableBackground } from '@/Components/Landing/TavernTableBackground';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { ClassPosterPicker } from '@/Components/Traveler/ClassPosterPicker';
import { DIVISION_NPCS, DivisionKey, NpcSpotlightMeta } from '@/data/divisionNpcs';
import { pickSeniorDialogue } from '@/data/seniorDialogues';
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

const MAX_GACHA_ROLLS = 2;

function secureRandomInt(maxExclusive: number): number {
    if (maxExclusive <= 1) return 0;
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] % maxExclusive;
    }
    return Math.floor(Math.random() * maxExclusive);
}

function shuffleArray<T>(items: readonly T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

interface PersistedGachaState {
    npcId: NpcSpotlightMeta['id'];
    rollsUsed: number;
    classId: number;
    cardSlug: string;
}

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
    const [seniorDialogOpen, setSeniorDialogOpen] = useState(true);
    const [focusedClassSlug, setFocusedClassSlug] = useState<string | null>(null);
    const [classVisitCounts, setClassVisitCounts] = useState<Record<string, number>>({});
    const [seniorDialogueTick, setSeniorDialogueTick] = useState(0);
    const prevFocusedSlugRef = useRef<string | null>(null);
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [exiting, setExiting] = useState(false);

    // Gacha & manual lock confirmation state
    const [gachaConfirmOpen, setGachaConfirmOpen] = useState(false);
    const [lockConfirmOpen, setLockConfirmOpen] = useState(false);
    const [gachaOpen, setGachaOpen] = useState(false);
    const [gachaPhase, setGachaPhase] = useState<GachaPhase>('idle');
    const [gachaRollsUsed, setGachaRollsUsed] = useState(0);
    const [gachaIndex, setGachaIndex] = useState(0);
    const [gachaRevealingId, setGachaRevealingId] = useState<string | null>(null);
    const [gachaRevealedMap, setGachaRevealedMap] = useState<Record<string, boolean>>({});
    const [gachaDeck, setGachaDeck] = useState<
        Array<{ cls: OnboardingClassLineItem; card: ClassCardItem }>
    >([]);
    const [gachaHighlightId, setGachaHighlightId] = useState<number | null>(null);
    const [gachaHighlightKey, setGachaHighlightKey] = useState(0);
    const gachaTimersRef = useRef<number[]>([]);
    const gachaTweenRef = useRef<gsap.core.Tween | null>(null);
    const gachaAltarTweenRef = useRef<gsap.core.Tween | null>(null);
    const cardScrollBodyRef = useRef<HTMLDivElement | null>(null);
    const cardScrollTweenRef = useRef<gsap.core.Tween | null>(null);
    const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([]);
    const gachaAltarRef = useRef<SVGSVGElement | null>(null);
    const gachaStorageKey = `ctv_gacha_lock_${auth.user?.id ?? 'guest'}`;

    const form = useForm<{ division: string; rpg_class_line_id: number | '' }>({
        division: '',
        rpg_class_line_id: '',
    });

    const clearGachaTimers = useCallback(() => {
        gachaTimersRef.current.forEach((id) => window.clearTimeout(id));
        gachaTimersRef.current = [];
        gachaTweenRef.current?.kill();
        gachaTweenRef.current = null;
        gachaAltarTweenRef.current?.kill();
        gachaAltarTweenRef.current = null;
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
            '/landing/login/npc/prog-kirito.webp',
            '/landing/login/npc/prog-eugeo.webp',
            '/landing/login/npc/dkv-frieren.webp',
            '/landing/login/npc/dm-gen.webp',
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
        setLockConfirmOpen(false);
        setGachaConfirmOpen(false);
        setGachaPhase('idle');
        setGachaRevealingId(null);
        setGachaRevealedMap({});
        setGachaDeck([]);
        setFocusedClassSlug(null);
        setClassVisitCounts({});
        prevFocusedSlugRef.current = null;
        setSeniorDialogOpen(true);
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

    const layoutGachaSlots = useCallback((floatPos: number, count: number) => {
        if (count <= 0 || typeof window === 'undefined') return;
        const spread = window.innerWidth < 640 ? 185 : window.innerWidth < 768 ? 235 : 315;

        for (let i = 0; i < count; i++) {
            const el = cardSlotRefs.current[i];
            if (!el) continue;

            let d = (((i - floatPos) % count) + count) % count;
            if (d > count / 2) d -= count;

            const absD = Math.abs(d);
            const centerness = Math.max(0, 1 - absD);
            const x = d * spread;
            const y = 0;
            const z = centerness * 70;
            const scale = 0.75 + 0.13 * centerness;
            const rotateY = Math.max(-22, Math.min(22, -d * 15));
            const opacity = Math.max(0, Math.min(1, 1.48 - absD * 0.88));
            const brightness = 0.72 + 0.28 * centerness;

            gsap.set(el, {
                xPercent: -50,
                yPercent: -50,
                x,
                y,
                z,
                scale,
                rotationY: rotateY,
                opacity,
                zIndex: Math.round(100 - absD * 20),
                filter: `brightness(${brightness.toFixed(3)})`,
            });
        }
    }, []);

    const startGachaDraw = useCallback(() => {
        if (
            divisionCards.length === 0 ||
            gachaPhase === 'rolling' ||
            gachaPhase === 'revealing' ||
            gachaRollsUsed >= MAX_GACHA_ROLLS
        ) {
            return;
        }
        clearGachaTimers();
        const nextRollsUsed = gachaRollsUsed + 1;
        setGachaRollsUsed(nextRollsUsed);
        setGachaConfirmOpen(false);
        setGachaRevealedMap({});
        setGachaRevealingId(null);
        setGachaOpen(true);
        setGachaPhase('rolling');

        const count = divisionCards.length;
        const activeDeck = gachaDeck.length === count ? gachaDeck : divisionCards;
        const prevPickedClassId =
            nextRollsUsed > 1 ? activeDeck[gachaIndex]?.cls.id ?? selectedClassId : null;

        // Fresh Fisher-Yates shuffle on every gacha draw so card order & pick are always randomized
        const shuffledDeck = shuffleArray(divisionCards);
        setGachaDeck(shuffledDeck);

        const startIdx = secureRandomInt(count);
        let targetIdx = secureRandomInt(count);
        // On second roll, guarantee a different card from roll #1 if division has >1 card
        if (nextRollsUsed > 1 && count > 1 && shuffledDeck[targetIdx].cls.id === prevPickedClassId) {
            targetIdx = (targetIdx + 1 + secureRandomInt(count - 1)) % count;
        }
        const minSpins = count >= 5 ? 12 : 10;
        const remainder = (targetIdx - startIdx + count) % count;
        const targetFloat = startIdx + minSpins + remainder;
        const pickedEntry = shuffledDeck[targetIdx];

        if (typeof window !== 'undefined' && activeNpc) {
            const payload: PersistedGachaState = {
                npcId: activeNpc.id,
                rollsUsed: nextRollsUsed,
                classId: pickedEntry.cls.id,
                cardSlug: pickedEntry.card.id,
            };
            window.sessionStorage.setItem(gachaStorageKey, JSON.stringify(payload));
        }

        setGachaIndex(startIdx);

        // Wait one frame for dialog DOM refs, then glide cards at smooth 60fps via GSAP
        const startTimer = window.setTimeout(() => {
            layoutGachaSlots(startIdx, count);

            let lastRounded = startIdx;
            const spinProxy = { pos: startIdx };

            if (gachaAltarRef.current) {
                gachaAltarTweenRef.current = gsap.fromTo(
                    gachaAltarRef.current,
                    { rotation: 0 },
                    { rotation: 180, duration: 2.65, ease: 'power3.out' },
                );
            }

            gachaTweenRef.current = gsap.to(spinProxy, {
                pos: targetFloat,
                duration: 2.65,
                ease: 'power4.out',
                onUpdate: () => {
                    layoutGachaSlots(spinProxy.pos, count);
                    const rounded = ((Math.round(spinProxy.pos) % count) + count) % count;
                    if (rounded !== lastRounded) {
                        lastRounded = rounded;
                        setGachaIndex(rounded);
                    }
                },
                onComplete: () => {
                    layoutGachaSlots(targetIdx, count);
                    setGachaIndex(targetIdx);

                    const revealTimer = window.setTimeout(() => {
                        setGachaPhase('revealing');
                        setSelectedClassId(pickedEntry.cls.id);
                        setGachaHighlightId(pickedEntry.cls.id);
                        setGachaHighlightKey((k) => k + 1);
                        form.setData({
                            division: pickedEntry.cls.division,
                            rpg_class_line_id: pickedEntry.cls.id,
                        });
                        setGachaRevealingId(pickedEntry.card.id);
                    }, 260);
                    gachaTimersRef.current.push(revealTimer);
                },
            });
        }, 60);

        gachaTimersRef.current.push(startTimer);
    }, [
        activeNpc,
        clearGachaTimers,
        divisionCards,
        form,
        gachaDeck,
        gachaIndex,
        gachaPhase,
        gachaRollsUsed,
        gachaStorageKey,
        layoutGachaSlots,
        selectedClassId,
    ]);

    const handleGachaRevealComplete = useCallback((cardId: string) => {
        setGachaRevealedMap((prev) => ({ ...prev, [cardId]: true }));
        setGachaRevealingId(null);
        setGachaPhase('revealed');
    }, []);

    // Restore locked gacha state across accidental browser refreshes
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const raw = window.sessionStorage.getItem(gachaStorageKey);
        if (!raw) return;
        try {
            const saved = JSON.parse(raw) as PersistedGachaState;
            if (!saved || saved.rollsUsed < 1) return;
            const npc = DIVISION_NPCS.find((n) => n.id === saved.npcId);
            const cls = classLines.find((c) => c.id === saved.classId);
            if (!npc || !cls) return;

            const divCards = classLines.filter((c) => c.division === npc.division);
            const idx = Math.max(
                0,
                divCards.findIndex((c) => c.id === cls.id),
            );

            setSelectedNpcId(npc.id);
            setSelectedClassId(cls.id);
            setGachaRollsUsed(saved.rollsUsed);
            setGachaIndex(idx);
            setGachaRevealedMap({ [saved.cardSlug]: true, [cls.slug]: true });
            setGachaOpen(true);
            setGachaPhase('revealed');
            form.setData({ division: cls.division, rpg_class_line_id: cls.id });
        } catch {
            window.sessionStorage.removeItem(gachaStorageKey);
        }
    }, [classLines, gachaStorageKey]);

    // Keep resting/revealed tarot slots centered & responsive whenever gacha stage is open (e.g. restore / HMR / resize)
    useEffect(() => {
        if (!gachaOpen || divisionCards.length === 0) return;
        if (gachaPhase === 'rolling' && gachaTweenRef.current?.isActive()) return;
        const syncLayout = () => layoutGachaSlots(gachaIndex, divisionCards.length);
        syncLayout();
        window.addEventListener('resize', syncLayout);
        return () => window.removeEventListener('resize', syncLayout);
    }, [gachaOpen, gachaPhase, gachaIndex, divisionCards.length, layoutGachaSlots]);

    const activeClassIndex = useMemo(() => {
        if (!selectedClass || divisionClasses.length === 0) return 0;
        const idx = divisionClasses.findIndex((c) => c.id === selectedClass.id);
        return idx >= 0 ? idx : 0;
    }, [divisionClasses, selectedClass]);

    const selectClassManually = useCallback(
        (item: OnboardingClassLineItem) => {
            if (gachaRollsUsed > 0) return;
            setSelectedClassId(item.id);
            form.setData({
                division: item.division,
                rpg_class_line_id: item.id,
            });
        },
        [form, gachaRollsUsed],
    );

    const animateClassScrollToIndex = useCallback(
        (targetIdx: number, direction: 1 | -1) => {
            if (gachaRollsUsed > 0 || divisionClasses.length <= 1) return;
            const safeIdx = ((targetIdx % divisionClasses.length) + divisionClasses.length) % divisionClasses.length;
            const nextCls = divisionClasses[safeIdx];
            if (!nextCls || nextCls.id === selectedClass?.id) return;

            const el = cardScrollBodyRef.current;
            if (!el) {
                selectClassManually(nextCls);
                return;
            }

            cardScrollTweenRef.current?.kill();
            cardScrollTweenRef.current = gsap.to(el, {
                x: -direction * 28,
                opacity: 0,
                duration: 0.14,
                ease: 'power2.in',
                onComplete: () => {
                    selectClassManually(nextCls);
                    window.requestAnimationFrame(() => {
                        if (!cardScrollBodyRef.current) return;
                        cardScrollTweenRef.current = gsap.fromTo(
                            cardScrollBodyRef.current,
                            { x: direction * 28, opacity: 0 },
                            { x: 0, opacity: 1, duration: 0.24, ease: 'power3.out' },
                        );
                    });
                },
            });
        },
        [divisionClasses, gachaRollsUsed, selectClassManually, selectedClass?.id],
    );

    useEffect(() => {
        return () => {
            cardScrollTweenRef.current?.kill();
        };
    }, []);

    useEffect(() => {
        if (!selectedNpcId && !gachaOpen && !gachaConfirmOpen && !lockConfirmOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (lockConfirmOpen) {
                    setLockConfirmOpen(false);
                } else if (gachaConfirmOpen) {
                    setGachaConfirmOpen(false);
                } else if (!gachaOpen && selectedNpcId && gachaRollsUsed === 0) {
                    transitionToNpc(null);
                }
                return;
            }
            if (
                !gachaOpen &&
                !gachaConfirmOpen &&
                !lockConfirmOpen &&
                selectedNpcId &&
                gachaRollsUsed === 0 &&
                mode === 'normal'
            ) {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    animateClassScrollToIndex(activeClassIndex + 1, 1);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    animateClassScrollToIndex(activeClassIndex - 1, -1);
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [
        activeClassIndex,
        animateClassScrollToIndex,
        gachaConfirmOpen,
        gachaOpen,
        gachaRollsUsed,
        lockConfirmOpen,
        mode,
        selectedNpcId,
    ]);

    const submitSelectedClass = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!activeNpc || !selectedClass) return;
        if (gachaOpen && gachaPhase !== 'revealed') return;

        form.transform(() => ({
            division: activeNpc.division,
            rpg_class_line_id: selectedClass.id,
        }));

        form.post('/traveler/onboarding', {
            onSuccess: () => {
                if (typeof window !== 'undefined') {
                    window.sessionStorage.removeItem(gachaStorageKey);
                }
                setExiting(true);
            },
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
            ? divisionClasses.find((c) => c.slug === focusedClassSlug)
            : null) ??
        selectedClass ??
        divisionClasses[0] ??
        null;
    const activeSeniorSlug = activeSeniorClass?.slug ?? null;
    const activeSeniorDialogue = activeSeniorSlug
        ? pickSeniorDialogue(activeSeniorSlug, classVisitCounts[activeSeniorSlug] ?? 1)
        : null;

    const activeGachaDeck =
        gachaDeck.length === divisionCards.length ? gachaDeck : divisionCards;
    const gachaCurrentEntry = activeGachaDeck[gachaIndex] ?? null;
    const remainingRolls = Math.max(0, MAX_GACHA_ROLLS - gachaRollsUsed);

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

                                <div className="relative border border-[#6E4427]/85 bg-[#1B100A]/98 px-4 sm:px-6 sm:pl-[212px] md:pl-[228px] py-3.5 sm:py-4 min-h-[126px] flex flex-col justify-between">
                                    {/* Borderless transparent Tavern Keeper bust always anchored flush bottom-left & rising above top frame */}
                                    <img
                                        src="/landing/login/npc/tavern-keeper.webp"
                                        alt="Tavern Keeper"
                                        draggable={false}
                                        className="hidden sm:block pointer-events-none select-none absolute left-3 bottom-0 h-[196px] md:h-[214px] w-auto object-contain object-bottom drop-shadow-[0_10px_22px_rgba(0,0,0,0.92)] z-20"
                                    />

                                    {/* Dialogue Header, Body & Action Cue */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#6E4427]/65">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span className="inline-flex items-center gap-1.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFF3DC]">
                                                    <MessageSquareText className="h-3.5 w-3.5 text-[#F0BE6E]" />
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
                                                className="tavern-frame-icon"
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
                        ) : (
                            <button
                                type="button"
                                onClick={() => setKeeperDialogOpen(true)}
                                className="pointer-events-auto tavern-frame-btn"
                            >
                                <MessageSquareText className="h-3.5 w-3.5" />
                                <span>
                                    {isEn ? 'Talk to Tavern Keeper' : 'Panggil Tavern Keeper'}
                                </span>
                            </button>
                        )}
                    </div>
                )}

                {/* Close-Up Division Class Picker (Scrollable Parchment Dossier + Icon Gacha Trigger) */}
                {activeNpc && !gachaOpen && (
                    <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between px-4 sm:px-8 pt-[72px] pb-3 overflow-y-auto no-scrollbar">
                        <div className="flex flex-col items-start gap-1.5 shrink-0 md:fixed md:top-[74px] md:left-6 lg:left-12 md:z-50">
                            <p className="font-cinzel text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#FFF8F1] [text-shadow:0_2px_10px_rgba(0,0,0,0.98),0_0_4px_rgba(0,0,0,0.98),0_1px_2px_rgba(0,0,0,1)]">
                                {activeNpc.eyebrow[lang][mode]}
                            </p>
                            <button
                                type="button"
                                onClick={() => transitionToNpc(null)}
                                className="pointer-events-auto tavern-frame-btn"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Change Division' : 'Ganti Divisi'}</span>
                            </button>
                        </div>

                        <div className="my-auto flex w-full justify-center md:justify-end md:pr-[2%] lg:pr-[3.5%] py-1">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-label={activeNpc.eyebrow[lang][mode]}
                                className="pointer-events-auto w-full max-w-[500px] lg:max-w-[525px] desk-paper-enter"
                            >
                                <FantasyScrollPanel
                                    compact
                                    className="w-full shadow-2xl"
                                    bodyClassName={
                                        isRpg
                                            ? '!px-[11%] sm:!px-[13%] !pt-[11.5%] !pb-[6.5%] !min-h-0'
                                            : '!px-[14.5%] sm:!px-[15%] !pt-[13.5%] !pb-[7.5%] !min-h-0'
                                    }
                                >
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!activeNpc || !selectedClass || form.processing) return;
                                            setLockConfirmOpen(true);
                                        }}
                                        className="space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <h2 className="min-w-0 flex-1 font-cinzel text-[15px] sm:text-[17px] font-bold uppercase tracking-[0.05em] text-[#241108] leading-tight">
                                                {isEn
                                                    ? 'Choose Your Class Path'
                                                    : 'Pilih Jalur Class Kamu'}
                                            </h2>
                                            <button
                                                type="button"
                                                disabled={divisionCards.length === 0 || gachaRollsUsed > 0}
                                                onClick={() => setGachaConfirmOpen(true)}
                                                title={
                                                    isEn
                                                        ? 'Random Fate Roll (2x Tarot Gacha)'
                                                        : 'Gacha Acak Takdir (2x Kesempatan)'
                                                }
                                                aria-label={
                                                    isEn ? 'Random Fate Roll' : 'Gacha Acak Takdir'
                                                }
                                                className="shrink-0 p-1.5 -mr-1 text-[#6E2511] hover:text-[#9E2B11] hover:scale-110 active:scale-95 disabled:opacity-40 cursor-pointer transition-all focus:outline-none"
                                            >
                                                <Dices className="h-5 w-5 sm:h-[22px] sm:w-[22px]" strokeWidth={2.1} />
                                            </button>
                                        </div>

                                        {isRpg ? (
                                            <ClassPosterPicker
                                                classes={divisionClasses}
                                                selectedClassId={selectedClass?.id ?? null}
                                                divisionBadge={activeNpc.badge[lang]}
                                                mode={mode}
                                                lang={lang}
                                                disabled={gachaRollsUsed > 0}
                                                gachaHighlightId={gachaHighlightId}
                                                gachaHighlightKey={gachaHighlightKey}
                                                onSelect={selectClassManually}
                                                onActiveClassChange={handleActiveClassChange}
                                                resolveSummary={resolveLocalizedSummary}
                                            />
                                        ) : (
                                            <>
                                                <p className="font-sans text-[11px] leading-snug text-[#3F2414]">
                                                    {isEn
                                                        ? 'Scroll through each class one by one, or tap the dice icon for Fate Gacha.'
                                                        : 'Geser untuk lihat class satu per satu, atau klik ikon dadu untuk undian takdir.'}
                                                </p>

                                                {selectedClass && (
                                                    <div className="border-y border-[#6E4728]/35 py-3 space-y-3">
                                                        <div className="overflow-hidden">
                                                            <div
                                                                ref={cardScrollBodyRef}
                                                                className="flex items-center gap-3.5 sm:gap-4 min-h-[154px] sm:min-h-[168px] will-change-transform"
                                                            >
                                                                <div className="w-[88px] sm:w-[100px] aspect-[3/4] shrink-0 overflow-hidden rounded-[3px] border border-[#5A361D]/75 bg-[#1B100B] shadow-[0_6px_16px_rgba(32,14,5,0.34)]">
                                                                    <img
                                                                        src={`/landing/cards/${selectedClass.slug}.webp`}
                                                                        alt={selectedClass.rankCName}
                                                                        className="h-full w-full object-cover"
                                                                        draggable={false}
                                                                    />
                                                                </div>

                                                                <div className="min-w-0 flex-1">
                                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                                        {isEn
                                                                            ? `Class ${String(activeClassIndex + 1).padStart(2, '0')} of ${String(divisionClasses.length).padStart(2, '0')}`
                                                                            : `Jalur ${String(activeClassIndex + 1).padStart(2, '0')} dari ${String(divisionClasses.length).padStart(2, '0')}`}
                                                                    </p>
                                                                    <h3 className="mt-0.5 font-cinzel text-lg sm:text-[20px] font-bold uppercase tracking-[0.06em] text-[#241108] leading-tight">
                                                                        {selectedClass.rankCName}
                                                                    </h3>
                                                                    <p className="mt-1 font-cinzel text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.05em] text-[#6E2511] leading-snug">
                                                                        {selectedClass.rankCName} →{' '}
                                                                        {selectedClass.rankBName} →{' '}
                                                                        {selectedClass.rankAName} →{' '}
                                                                        {selectedClass.rankSName}
                                                                    </p>
                                                                    <p className="mt-1.5 font-sans text-[12px] font-bold text-[#2D180C]">
                                                                        {selectedClass.domainFocus}
                                                                    </p>
                                                                    <p className="mt-1 font-sans text-[11px] sm:text-[11.5px] leading-[1.48] text-[#3B2112]">
                                                                        {resolveLocalizedSummary(
                                                                            selectedClass,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {divisionClasses.length > 1 && (
                                                            <div className="flex items-center justify-between gap-2 pt-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        animateClassScrollToIndex(
                                                                            activeClassIndex - 1,
                                                                            -1,
                                                                        )
                                                                    }
                                                                    disabled={gachaRollsUsed > 0}
                                                                    aria-label={
                                                                        isEn
                                                                            ? 'Previous class'
                                                                            : 'Class sebelumnya'
                                                                    }
                                                                    className="inline-flex items-center gap-1 rounded-[2px] border border-[#6E4728]/45 px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#3F2414] hover:border-[#8B2C16] hover:text-[#8B2C16] hover:bg-[#8B2C16]/8 disabled:opacity-40 cursor-pointer transition-colors"
                                                                >
                                                                    <ChevronLeft className="h-3.5 w-3.5" />
                                                                    <span>{isEn ? 'Prev' : 'Sebelumnya'}</span>
                                                                </button>

                                                                <div
                                                                    className="flex items-center gap-2"
                                                                    role="tablist"
                                                                    aria-label={
                                                                        isEn
                                                                            ? 'Class list steps'
                                                                            : 'Daftar jalur class'
                                                                    }
                                                                >
                                                                    {divisionClasses.map((cls, idx) => {
                                                                        const isActive =
                                                                            idx === activeClassIndex;
                                                                        const dir: 1 | -1 =
                                                                            idx >= activeClassIndex
                                                                                ? 1
                                                                                : -1;
                                                                        return (
                                                                            <button
                                                                                key={cls.id}
                                                                                type="button"
                                                                                role="tab"
                                                                                aria-selected={isActive}
                                                                                aria-label={cls.rankCName}
                                                                                title={cls.rankCName}
                                                                                disabled={
                                                                                    gachaRollsUsed > 0
                                                                                }
                                                                                onClick={() =>
                                                                                    animateClassScrollToIndex(
                                                                                        idx,
                                                                                        dir,
                                                                                    )
                                                                                }
                                                                                className={`h-2 w-2 rotate-45 cursor-pointer transition-all focus:outline-none ${
                                                                                    isActive
                                                                                        ? 'scale-125 bg-[#8B2C16] shadow-[0_0_6px_rgba(139,44,22,0.45)]'
                                                                                        : 'border border-[#6E4728]/65 bg-transparent hover:bg-[#6E4728]/35'
                                                                                }`}
                                                                            />
                                                                        );
                                                                    })}
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        animateClassScrollToIndex(
                                                                            activeClassIndex + 1,
                                                                            1,
                                                                        )
                                                                    }
                                                                    disabled={gachaRollsUsed > 0}
                                                                    aria-label={
                                                                        isEn
                                                                            ? 'Next class'
                                                                            : 'Class berikutnya'
                                                                    }
                                                                    className="inline-flex items-center gap-1 rounded-[2px] border border-[#6E4728]/45 px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#3F2414] hover:border-[#8B2C16] hover:text-[#8B2C16] hover:bg-[#8B2C16]/8 disabled:opacity-40 cursor-pointer transition-colors"
                                                                >
                                                                    <span>{isEn ? 'Next' : 'Berikutnya'}</span>
                                                                    <ChevronRight className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {(form.errors.division || form.errors.rpg_class_line_id) && (
                                            <p
                                                role="alert"
                                                className="flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                            >
                                                <ShieldAlert className="h-4 w-4 shrink-0" />
                                                <span>
                                                    {form.errors.division ??
                                                        form.errors.rpg_class_line_id}
                                                </span>
                                            </p>
                                        )}

                                        <div className="pt-0.5 flex justify-center">
                                            <WoodButton
                                                variant="compact"
                                                type="submit"
                                                disabled={form.processing || !selectedClass}
                                                className="max-w-full !px-5 !text-[11px] sm:!text-[12px] !tracking-[0.13em]"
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

                        {/* Reactive Division Senior RPG Banter Dialogue (updates on every scroll forward or back) */}
                        {isRpg && activeSeniorDialogue && (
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
                                            {/* Borderless transparent Senior portrait anchored bottom-left & rising above frame */}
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
                                                        <span>{activeSeniorDialogue.speaker[lang]}</span>
                                                    </span>
                                                    <span className="font-cinzel text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#F0BE6E]/90">
                                                        {activeSeniorDialogue.role[lang]}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => setSeniorDialogOpen(false)}
                                                    aria-label={isEn ? 'Hide dialogue' : 'Tutup dialog'}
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
                                        <span>
                                            {activeSeniorDialogue.speaker[lang]}
                                        </span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Fullscreen Dark Backdrop + Unboxed Confirmation before committing to 2-Roll Fate Gacha */}
                {activeNpc && gachaConfirmOpen && !gachaOpen && (
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-label={isEn ? 'Confirm Gacha Fate Roll' : 'Konfirmasi Undian Gacha'}
                        onClick={() => setGachaConfirmOpen(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0604]/88 backdrop-blur-[2px] px-6 scene-fade-in cursor-pointer"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-w-lg text-center space-y-4 cursor-default"
                        >
                            <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.24em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn ? 'Fate Pact Confirmation' : 'Perjanjian Takdir Gacha'}
                            </p>

                            <h3 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.08em] text-[#FFF8F1] drop-shadow-[0_4px_20px_rgba(0,0,0,0.98)]">
                                {isEn
                                    ? 'Trust Your Class to Fate?'
                                    : 'Serahkan Jalur ke Undian Gacha?'}
                            </h3>

                            <div className="flex items-center justify-center gap-3" role="separator">
                                <span className="h-[1px] w-14 bg-[#D4A15A]/65" />
                                <span className="h-1.5 w-1.5 rotate-45 bg-[#F0BE6E]" />
                                <span className="h-[1px] w-14 bg-[#D4A15A]/65" />
                            </div>

                            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)]">
                                {isEn
                                    ? 'You only have 2 Fate Roll attempts inside this division. Once the deck starts spinning, you cannot cancel back to manual selection or change divisions.'
                                    : 'Kamu hanya punya maksimal 2x kesempatan roll di divisi ini. Begitu kartu mulai berputar, kamu tidak bisa kembali memilih manual atau mengganti divisi.'}
                            </p>

                            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setGachaConfirmOpen(false)}
                                    className="tavern-frame-btn !min-h-[44px] !px-6 !text-[12px]"
                                >
                                    {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <WoodButton variant="secondary" onClick={startGachaDraw}>
                                    {isEn ? 'Confirm & Roll (2x)' : 'Lanjut Gacha (2x)'}
                                </WoodButton>
                            </div>
                        </div>
                    </div>
                )}

                {/* Fullscreen Dark Backdrop + Unboxed Confirmation before locking manual class selection */}
                {activeNpc && selectedClass && lockConfirmOpen && !gachaOpen && (
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-label={isEn ? 'Confirm Class Selection' : 'Konfirmasi Pilihan Class'}
                        onClick={() => !form.processing && setLockConfirmOpen(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0604]/88 backdrop-blur-[2px] px-6 scene-fade-in cursor-pointer"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="max-w-lg text-center space-y-4 cursor-default"
                        >
                            <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.24em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn ? 'Class Seal Confirmation' : 'Konfirmasi Segel Class'}
                            </p>

                            <h3 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.08em] text-[#FFF8F1] drop-shadow-[0_4px_20px_rgba(0,0,0,0.98)]">
                                {isEn
                                    ? `Lock ${selectedClass.rankCName}?`
                                    : `Kunci Jalur ${selectedClass.rankCName}?`}
                            </h3>

                            <div className="flex items-center justify-center gap-3" role="separator">
                                <span className="h-[1px] w-14 bg-[#D4A15A]/65" />
                                <span className="h-1.5 w-1.5 rotate-45 bg-[#F0BE6E]" />
                                <span className="h-[1px] w-14 bg-[#D4A15A]/65" />
                            </div>

                            <p className="font-cinzel text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                {selectedClass.rankCName} → {selectedClass.rankBName} →{' '}
                                {selectedClass.rankAName} → {selectedClass.rankSName}
                            </p>

                            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.98)]">
                                {isEn
                                    ? `Once sealed, your division and ${selectedClass.rankCName} path (${selectedClass.domainFocus}) cannot be changed. Ready to enter your room?`
                                    : `Setelah disegel, divisi dan jalur ${selectedClass.rankCName} (${selectedClass.domainFocus}) tidak dapat diubah lagi. Yakin ingin masuk kamarmu sekarang?`}
                            </p>

                            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                                <button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={() => setLockConfirmOpen(false)}
                                    className="tavern-frame-btn !min-h-[44px] !px-6 !text-[12px]"
                                >
                                    {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <WoodButton
                                    variant="secondary"
                                    disabled={form.processing}
                                    onClick={() => submitSelectedClass()}
                                >
                                    {form.processing
                                        ? isEn
                                            ? 'Locking...'
                                            : 'Mengunci...'
                                        : isEn
                                          ? 'Confirm & Enter Room'
                                          : 'Ya, Kunci & Masuk Kamar'}
                                </WoodButton>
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
                        className="landing-theme fixed inset-0 z-40 overflow-hidden bg-[#160e0b] flex flex-col justify-center pt-[72px] pb-4 px-4 md:px-12 scene-fade-in"
                    >
                        <TavernTableBackground />

                        {/* Roll Quota Status Badge (no retreat once fate roll starts!) */}
                        <div className="fixed top-[80px] left-4 sm:left-6 md:left-12 z-50">
                            <span className="tavern-frame-badge">
                                <Dices className="h-3.5 w-3.5 text-[#F0BE6E]" />
                                <span>
                                    {remainingRolls > 0
                                        ? isEn
                                            ? `Rolls Remaining: ${remainingRolls} / ${MAX_GACHA_ROLLS}`
                                            : `Sisa Roll: ${remainingRolls} / ${MAX_GACHA_ROLLS}`
                                        : isEn
                                          ? 'Final Fate — Locked'
                                          : 'Takdir Final — Terkunci'}
                                </span>
                            </span>
                        </div>

                        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-3 sm:gap-4 pt-3 sm:pt-1">
                            <header className="relative z-20 text-center space-y-1 shrink-0">
                                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#F0BE6E]">
                                    {activeNpc.eyebrow[lang][mode]}
                                </p>
                                <h2
                                    className="font-cinzel font-semibold uppercase text-white tracking-[0.08em] leading-[1.08]"
                                    style={{ fontSize: 'clamp(20px, 2.8vw, 34px)' }}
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
                            <div className="relative flex items-center justify-center">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -inset-x-[10%] -inset-y-[16%]"
                                    style={{
                                        background:
                                            'radial-gradient(ellipse 56% 52% at 50% 54%, rgba(12, 6, 3, 0.62) 0%, rgba(12, 6, 3, 0.28) 54%, transparent 80%)',
                                    }}
                                />

                                <svg
                                    ref={gachaAltarRef}
                                    viewBox="0 0 960 420"
                                    aria-hidden="true"
                                    className="classes-altar-svg pointer-events-none absolute left-1/2 top-1/2 w-[96%] max-w-[940px] -translate-x-1/2 -translate-y-1/2 text-[#D8B165] will-change-transform"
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
                                    className="landing-card-stage relative z-10 w-full h-[335px] sm:h-[360px] md:h-[385px] overflow-visible"
                                    style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
                                >
                                    {activeGachaDeck.map(({ card }, index) => {
                                        const isCardRevealed = Boolean(gachaRevealedMap[card.id]);
                                        const isRestingCenter =
                                            gachaPhase !== 'rolling' && index === gachaIndex;

                                        return (
                                            <div
                                                key={card.id}
                                                ref={(el) => {
                                                    cardSlotRefs.current[index] = el;
                                                }}
                                                className="absolute left-1/2 top-1/2 will-change-transform pointer-events-none"
                                                style={{
                                                    transformStyle: 'preserve-3d',
                                                }}
                                            >
                                                <FlipCard
                                                    card={card}
                                                    mode={mode}
                                                    lang={lang}
                                                    isCenter={isRestingCenter}
                                                    revealed={isCardRevealed}
                                                    flipped={isRestingCenter ? isCardRevealed : false}
                                                    isRevealing={gachaRevealingId === card.id}
                                                    onRevealComplete={handleGachaRevealComplete}
                                                    onClick={() => {}}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Bottom Reveal Info + Rolling Class Ticker + Confirm CTA */}
                            <div
                                aria-live="polite"
                                className="relative z-20 min-h-[100px] flex flex-col items-center justify-center text-center px-2 space-y-2"
                            >
                                {gachaPhase === 'revealed' && gachaCurrentEntry ? (
                                    <div className="max-w-xl space-y-2.5 scene-fade-in">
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

                                        <div className="pt-0.5 flex flex-wrap items-center justify-center gap-3">
                                            {remainingRolls > 0 && (
                                                <WoodButton
                                                    variant="secondary"
                                                    disabled={form.processing}
                                                    onClick={startGachaDraw}
                                                >
                                                    {isEn
                                                        ? `RE-ROLL (${remainingRolls} LEFT)`
                                                        : `PUTAR ULANG (SISA ${remainingRolls}X)`}
                                                </WoodButton>
                                            )}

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
                                    <div className="space-y-1">
                                        {gachaCurrentEntry && (
                                            <p className="font-cinzel text-base sm:text-lg font-bold uppercase tracking-[0.24em] text-[#FFF3CC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                                                ◆ {gachaCurrentEntry.cls.rankCName} ◆
                                            </p>
                                        )}
                                        <p className="font-cinzel text-[10.5px] uppercase tracking-[0.2em] text-[#D9A85A]/85">
                                            {gachaPhase === 'revealing'
                                                ? isEn
                                                    ? 'Unsealing Destined Card...'
                                                    : 'Membuka Segel Takdir...'
                                                : isEn
                                                  ? 'Drawing from the Division Tarot Deck...'
                                                  : 'Mengocok Kartu Tarot Divisi...'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
