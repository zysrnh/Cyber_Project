import { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Dices, ShieldAlert, Sparkles } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { DIVISION_NPCS, DivisionKey, NpcSpotlightMeta } from '@/data/divisionNpcs';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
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

export default function Onboarding({ classLines, guildName, periodName }: OnboardingProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });

    const [selectedNpcId, setSelectedNpcId] = useState<NpcSpotlightMeta['id'] | null>(null);
    const [hoveredNpcId, setHoveredNpcId] = useState<NpcSpotlightMeta['id'] | null>(null);
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [rolling, setRolling] = useState(false);
    const [rollPickedRandomly, setRollPickedRandomly] = useState(false);
    const [exiting, setExiting] = useState(false);
    const rollTimerRef = useRef<number | null>(null);

    const form = useForm<{ division: string; rpg_class_line_id: number | '' }>({
        division: '',
        rpg_class_line_id: '',
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        const preloadUrls = [
            '/landing/login/bard-bar-bg.webp',
            '/landing/login/prog-balcony-bg.webp',
            '/landing/login/dkv-frieren-bg.webp',
            ...classLines.map((c) => `/landing/cards/${c.slug}.webp`),
        ];
        preloadUrls.forEach((src) => {
            const img = new Image();
            img.src = src;
        });
    }, [classLines]);

    useEffect(() => {
        return () => {
            if (rollTimerRef.current !== null) {
                window.clearInterval(rollTimerRef.current);
            }
        };
    }, []);

    const activeNpc = DIVISION_NPCS.find((npc) => npc.id === selectedNpcId) ?? null;

    const divisionClasses = useMemo(() => {
        if (!activeNpc) return [];
        return classLines.filter((c) => c.division === activeNpc.division);
    }, [activeNpc, classLines]);

    const selectedClass = useMemo(() => {
        return divisionClasses.find((c) => c.id === selectedClassId) ?? divisionClasses[0] ?? null;
    }, [divisionClasses, selectedClassId]);

    const transitionToNpc = (nextId: NpcSpotlightMeta['id'] | null) => {
        if (nextId === selectedNpcId) return;
        if (rollTimerRef.current !== null) {
            window.clearInterval(rollTimerRef.current);
            rollTimerRef.current = null;
        }
        setRolling(false);
        setRollPickedRandomly(false);
        setHoveredNpcId(null);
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

    useEffect(() => {
        if (!selectedNpcId) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !rolling) {
                transitionToNpc(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedNpcId, rolling]);

    const selectClassManually = (item: OnboardingClassLineItem) => {
        if (rolling) return;
        setRollPickedRandomly(false);
        setSelectedClassId(item.id);
        form.setData({
            division: item.division,
            rpg_class_line_id: item.id,
        });
    };

    const handleRollFate = () => {
        if (rolling || divisionClasses.length === 0) return;
        if (divisionClasses.length === 1) {
            selectClassManually(divisionClasses[0]);
            setRollPickedRandomly(true);
            return;
        }

        setRolling(true);
        setRollPickedRandomly(false);
        let step = 0;
        const totalSteps = 10;
        let lastIndex = divisionClasses.findIndex((c) => c.id === selectedClass?.id);
        const targetIndex = Math.floor(Math.random() * divisionClasses.length);

        rollTimerRef.current = window.setInterval(() => {
            step += 1;
            let pickIndex: number;
            if (step >= totalSteps) {
                pickIndex = targetIndex;
                if (rollTimerRef.current !== null) {
                    window.clearInterval(rollTimerRef.current);
                    rollTimerRef.current = null;
                }
                const picked = divisionClasses[pickIndex];
                setSelectedClassId(picked.id);
                form.setData({
                    division: picked.division,
                    rpg_class_line_id: picked.id,
                });
                setRolling(false);
                setRollPickedRandomly(true);
                return;
            }

            pickIndex = (lastIndex + 1) % divisionClasses.length;
            lastIndex = pickIndex;
            const current = divisionClasses[pickIndex];
            setSelectedClassId(current.id);
        }, 95);
    };

    const handleConfirm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeNpc || !selectedClass || rolling) return;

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
    const hoveredNpc = DIVISION_NPCS.find((n) => n.id === hoveredNpcId) ?? null;
    const highlightedLayerKeys = !activeSceneBg && hoveredNpc ? hoveredNpc.layerKeys : [];

    const spotlightStyle = hoveredNpc
        ? {
              background: `radial-gradient(ellipse ${
                  hoveredNpc.id === 'npc-prog' ? '30%' : '26%'
              } ${
                  hoveredNpc.id === 'npc-prog' ? '34%' : '42%'
              } at ${hoveredNpc.spotX} ${hoveredNpc.spotY}, rgba(255, 214, 138, 0.09) 0%, rgba(16, 9, 5, 0.25) 48%, rgba(8, 4, 3, 0.56) 86%)`,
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
                  ? `Click to choose ${hoveredNpc.badge.en}`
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
                  ? 'Click one of the 3 Division Seniors in the hall (Left, Center, or Balcony)'
                  : 'Klik salah satu dari 3 Senior Divisi di aula (Kiri, Tengah, atau Balkon Atas)',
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

                {/* Interactive Hitboxes for the 3 Division Seniors ONLY */}
                {!activeNpc &&
                    DIVISION_NPCS.map((npc) => (
                        <button
                            key={npc.id}
                            type="button"
                            onMouseEnter={() => setHoveredNpcId(npc.id)}
                            onMouseLeave={() =>
                                setHoveredNpcId((prev) => (prev === npc.id ? null : prev))
                            }
                            onFocus={() => setHoveredNpcId(npc.id)}
                            onBlur={() =>
                                setHoveredNpcId((prev) => (prev === npc.id ? null : prev))
                            }
                            onClick={() => transitionToNpc(npc.id)}
                            aria-label={npc.eyebrow[lang][mode]}
                            className={`fixed ${npc.hitboxClass} z-30 cursor-pointer focus:outline-none`}
                        />
                    ))}

                {/* Mobile quick division buttons (only on narrow screens) */}
                {!activeNpc && (
                    <div className="md:hidden fixed bottom-5 inset-x-4 z-40 flex flex-wrap items-center justify-center gap-2">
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
                )}

                {/* Close-Up Division Class Picker (Manual Select OR Random Fate Roll) */}
                {activeNpc && (
                    <div className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between px-4 sm:px-8 pt-[80px] pb-4 overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <button
                                type="button"
                                disabled={rolling}
                                onClick={() => transitionToNpc(null)}
                                className="pointer-events-auto inline-flex items-center gap-2 rounded-[3px] border border-[#D4A15A]/60 bg-[#1B100A]/88 px-4 py-2 font-cinzel text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0] shadow-[0_8px_20px_rgba(0,0,0,0.68)] hover:border-[#F0BE6E] hover:bg-[#26160D] disabled:opacity-50 cursor-pointer transition-colors"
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
                                className="pointer-events-auto w-full max-w-[600px] desk-paper-enter"
                            >
                                <FantasyScrollPanel compact className="w-full shadow-2xl">
                                    <form onSubmit={handleConfirm} className="space-y-3">
                                        <div className="flex items-start justify-between gap-2">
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
                                                disabled={rolling || divisionClasses.length === 0}
                                                onClick={handleRollFate}
                                                className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#7A3415] bg-[#6E2511] px-3 py-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFF3DC] hover:bg-[#873119] disabled:opacity-60 cursor-pointer shrink-0 transition-colors"
                                            >
                                                <Dices
                                                    className={`h-3.5 w-3.5 ${rolling ? 'animate-spin' : ''}`}
                                                />
                                                <span>
                                                    {rolling
                                                        ? isEn
                                                            ? 'Rolling...'
                                                            : 'Mengacak...'
                                                        : isEn
                                                          ? 'Random Pick'
                                                          : 'Pilih Acak'}
                                                </span>
                                            </button>
                                        </div>

                                        <p className="font-sans text-[12px] text-[#3F2414]">
                                            {isEn
                                                ? 'Pick a class card directly below or let Fate roll one for you inside this division.'
                                                : 'Klik kartu class di bawah untuk memilih sendiri, atau klik Pilih Acak untuk undian takdir dalam divisi ini.'}
                                        </p>

                                        {/* Class Cards Grid */}
                                        <div
                                            className={`grid gap-2.5 ${
                                                divisionClasses.length > 4
                                                    ? 'grid-cols-3 sm:grid-cols-6'
                                                    : 'grid-cols-2 sm:grid-cols-4'
                                            }`}
                                        >
                                            {divisionClasses.map((cls) => {
                                                const isPicked = selectedClass?.id === cls.id;
                                                return (
                                                    <button
                                                        key={cls.id}
                                                        type="button"
                                                        disabled={rolling}
                                                        onClick={() => selectClassManually(cls)}
                                                        className={`group flex flex-col items-center rounded-[4px] border p-1.5 text-center transition-all cursor-pointer ${
                                                            isPicked
                                                                ? 'border-[#8B2C16] bg-[#8B2C16]/15 ring-2 ring-[#C6862C]/80 scale-[1.03]'
                                                                : 'border-[#6E4728]/45 bg-[#FFFDF7]/60 hover:border-[#8B2C16]/80 hover:bg-[#FFF8EB]'
                                                        }`}
                                                    >
                                                        <div className="w-full aspect-[3/4] overflow-hidden rounded-[2px] border border-[#5A361D]/40 bg-[#1B100B]">
                                                            <img
                                                                src={`/landing/cards/${cls.slug}.webp`}
                                                                alt={cls.rankCName}
                                                                className="h-full w-full object-cover"
                                                                draggable={false}
                                                            />
                                                        </div>
                                                        <span className="mt-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.08em] text-[#241108]">
                                                            {cls.rankCName}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Selected Class Inspector */}
                                        {selectedClass && (
                                            <div className="rounded-[3px] border border-[#6E4728]/45 bg-[#FFF9ED]/82 px-3 py-2.5">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-cinzel text-[12px] font-bold uppercase tracking-[0.1em] text-[#7A2A14]">
                                                        {selectedClass.rankCName} → {selectedClass.rankBName} → {selectedClass.rankAName} → {selectedClass.rankSName}
                                                    </span>
                                                    {rollPickedRandomly && (
                                                        <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#B07A28]/60 bg-[#F2D399]/60 px-2 py-0.5 font-cinzel text-[9px] font-bold uppercase tracking-[0.1em] text-[#4A2510]">
                                                            <Sparkles className="h-2.5 w-2.5" />
                                                            {isEn ? 'Fate Roll' : 'Hasil Acak'}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 font-sans text-[11.5px] font-bold text-[#2D180C]">
                                                    {selectedClass.domainFocus}
                                                </p>
                                                <p className="mt-0.5 font-sans text-[11.5px] leading-snug text-[#3F2414]">
                                                    {isRpg
                                                        ? selectedClass.descriptionRpg
                                                        : selectedClass.descriptionNormal}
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

                                        <div className="pt-1 flex justify-end">
                                            <WoodButton
                                                variant="secondary"
                                                type="submit"
                                                disabled={
                                                    form.processing || rolling || !selectedClass
                                                }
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
            </SceneLayout>
        </>
    );
}
