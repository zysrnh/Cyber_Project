import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import gsap from 'gsap';
import { Award, Check, ImagePlus, ScrollText, X } from 'lucide-react';
import { FantasyGrimoireBook } from '@/Components/Admin/FantasyGrimoireBook';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { Fireflies } from '@/Components/Landing/Fireflies';
import { NIGHT_STARS } from '@/Components/Landing/Hero';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import {
    ClassRankUpModal,
    type RankCode,
} from '@/Components/Traveler/ClassRankUpModal';
import {
    TravelerQuartersBook,
    TravelerReportItem,
} from '@/Components/Traveler/TravelerQuartersBook';
import { TavernFlashNotice } from '@/Components/ui/TavernFlashNotice';
import { MAIN_QUEST_SURVEY_DATASET } from '@/data/mainQuestSurvey';
import { runInkViewTransition } from '@/lib/inkTransition';
import { playBookFlipSfx, playScrollSfx } from '@/lib/scrollSfx';
import { useIndonesiaTimeMode } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { DivisionValue, SharedPageProps, UiMode } from '@/types/auth';

type TravelerTabKey = 'profile' | 'status' | 'class' | 'quests';
type RoomView = 'room' | 'desk';
type TransitionPhase = 'idle' | 'zooming-to-desk' | 'zooming-to-room';
type TransitionAxis = 'vertical' | 'left' | 'right';

interface TravelerProfile {
    name: string;
    email: string;
    division: DivisionValue;
    divisionLabelId: string;
    divisionLabelEn: string;
    divisionRpgTitle: string;
    guildName: string | null;
    guildCode: string | null;
    guildCity: string | null;
    periodName: string | null;
    periodDuration: string | null;
    periodStart: string | null;
    periodEnd: string | null;
}

interface TravelerClassLine {
    id: number;
    lineNumber: number;
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

interface ProjectThemeSummary {
    id: number;
    title: string;
    category: string;
    difficulty: 'basic' | 'advance' | 'expert';
    weight: number;
    description: string | null;
}

interface QuestItem {
    id: number;
    code: string;
    frequency: 'daily' | 'weekly';
    division: string | null;
    title: string;
    category: string;
    description: string;
    xpReward: number;
    completed: boolean;
    completedAt: string | null;
    notes?: string | null;
    proofRef?: string | null;
    proofImageUrl?: string | null;
}

interface TravelerProgression {
    totalXp: number;
    level: number;
    levelCap?: number;
    capXp?: number;
    isAtLevelCap?: boolean;
    canRankUp?: boolean;
    nextRank?: 'B' | 'A' | 'S' | null;
    currentLevelXp: number;
    nextLevelXp: number;
    progressPercent: number;
    currentRank: 'C' | 'B' | 'A' | 'S';
    totalCompletedQuests: number;
    totalReports: number;
}

interface TravelerMentorFeedbackItem {
    id: number;
    trainerName: string;
    message: string;
    createdAt: string;
}

interface TravelerBossEvaluationItem {
    id: number;
    stage: 'basic' | 'advance' | 'expert';
    stageLabel: string;
    evaluatorName: string;
    scoreProject: number;
    scoreUiux: number;
    scorePresentation: number;
    totalScore: number;
    decision: 'class_upgrade' | 'regular_pass' | 'golden_ticket';
    decisionLabel: string;
    notes: string | null;
    evaluatedAt: string;
}

interface TravelerDashboardProps {
    profile: TravelerProfile;
    classLine: TravelerClassLine | null;
    projectThemes: ProjectThemeSummary[];
    mainQuestId?: number | null;
    mainQuestTitle?: string | null;
    reports?: TravelerReportItem[];
    quests?: QuestItem[];
    questPeriods?: {
        dailyLabel: string;
        weeklyLabel: string;
    };
    progression?: TravelerProgression;
    mentorFeedbacks?: TravelerMentorFeedbackItem[];
    bossEvaluations?: TravelerBossEvaluationItem[];
    onToggleMode?: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    initialTab?: TravelerTabKey;
    onTabChange?: (tab: TravelerTabKey) => void;
}

interface ParallaxLayerConfig {
    key: string;
    src: string;
    factor: number;
    filterClass?: string;
}

const OUTDOOR_VISTA_LAYERS: ParallaxLayerConfig[] = [
    {
        key: 'vista-sky',
        src: '/landing/traveler-room/vista-sky.webp',
        factor: -0.14,
        filterClass: 'study-vista-layer study-vista-layer--sky',
    },
    {
        key: 'vista-far-peaks',
        src: '/landing/traveler-room/vista-far-peaks.webp',
        factor: -0.26,
        filterClass: 'study-vista-layer study-vista-layer--far',
    },
    {
        key: 'vista-mid-peaks',
        src: '/landing/traveler-room/vista-mid-peaks.webp',
        factor: -0.38,
        filterClass: 'study-vista-layer study-vista-layer--mid',
    },
    {
        key: 'vista-clouds',
        src: '/landing/traveler-room/vista-clouds.webp',
        factor: -0.46,
        filterClass: 'study-vista-layer study-vista-layer--mid',
    },
    {
        key: 'vista-valley',
        src: '/landing/traveler-room/vista-valley.webp',
        factor: -0.58,
        filterClass: 'study-vista-layer study-vista-layer--valley',
    },
    {
        key: 'vista-meadow',
        src: '/landing/traveler-room/vista-meadow.webp',
        factor: -0.72,
        filterClass: 'study-vista-layer study-vista-layer--cliffs',
    },
    {
        key: 'vista-foreground',
        src: '/landing/traveler-room/vista-foreground.webp',
        factor: -0.88,
        filterClass: 'study-vista-layer study-vista-layer--cliffs',
    },
];

const ROOM_CANDLE_FLAMES = [
    { x: 19.3, y: 26.2, size: '16%', alpha: 0.52, dur: '3.1s', delay: '0s' },
    { x: 80.7, y: 73.5, size: '22%', alpha: 0.62, dur: '2.6s', delay: '-1.2s' },
] as const;

interface RoomHotspotConfig {
    id: string;
    tabKey: TravelerTabKey;
    left: string;
    top: string;
    width: string;
    height: string;
    spotX: string;
    spotY: string;
    hintRpgId: string;
    hintRpgEn: string;
    hintNormalId: string;
    hintNormalEn: string;
}

const ROOM_OBJECT_HOTSPOTS: RoomHotspotConfig[] = [
    {
        id: 'quest-board',
        tabKey: 'quests',
        left: '1.5%',
        top: '12%',
        width: '15%',
        height: '36%',
        spotX: '9%',
        spotY: '29%',
        hintRpgId: 'Papan Quest Dinding · Katalog Misi',
        hintRpgEn: 'Wall Quest Board · Mission Catalog',
        hintNormalId: 'Papan Proyek · Daftar Tema PKL',
        hintNormalEn: 'Project Board · Internship Themes',
    },
    {
        id: 'bookshelf-cloak',
        tabKey: 'class',
        left: '79.5%',
        top: '12%',
        width: '19%',
        height: '62%',
        spotX: '88.5%',
        spotY: '39%',
        hintRpgId: 'Rak Kitab & Jubah · Pohon Evolusi Class',
        hintRpgEn: 'Tome Shelf & Cloak · Class Evolution Tree',
        hintNormalId: 'Rak Referensi · Jalur Kompetensi',
        hintNormalEn: 'Reference Shelf · Skill Track',
    },
    {
        id: 'journal-book',
        tabKey: 'profile',
        left: '13%',
        top: '66%',
        width: '22%',
        height: '26%',
        spotX: '24%',
        spotY: '79%',
        hintRpgId: 'Buku Jurnal Pengelana · Identitas & Guild',
        hintRpgEn: "Traveler's Journal · Identity & Guild",
        hintNormalId: 'Buku Catatan · Profil & Penempatan PKL',
        hintNormalEn: 'Notebook · Profile & Placement',
    },
    {
        id: 'backpack',
        tabKey: 'profile',
        left: '4.5%',
        top: '55%',
        width: '14%',
        height: '29%',
        spotX: '11.5%',
        spotY: '69%',
        hintRpgId: 'Tas Ransel Pengelana · Status & Guild',
        hintRpgEn: "Traveler's Pack · Status & Guild",
        hintNormalId: 'Perlengkapan PKL · Profil Siswa',
        hintNormalEn: 'Student Kit · Profile & Guild',
    },
    {
        id: 'scroll-lantern',
        tabKey: 'status',
        left: '65%',
        top: '57%',
        width: '20%',
        height: '32%',
        spotX: '75%',
        spotY: '74%',
        hintRpgId: 'Gulungan Status · Profil, EXP & Milestone',
        hintRpgEn: 'Status Scroll · Profile, EXP & Milestones',
        hintNormalId: 'Gulungan Status · Profil, EXP & Progres',
        hintNormalEn: 'Status Scroll · Profile, EXP & Progress',
    },
];

const TRANSITION_MS = 560;

const QUEST_PAPER_TEXTURES = [
    '/landing/board/paper-1.webp',
    '/landing/board/paper-2.webp',
    '/landing/board/paper-3.webp',
    '/landing/board/paper-4.webp',
    '/landing/board/paper-5.webp',
    '/landing/board/paper-6.webp',
] as const;

const QUEST_PAPER_TILTS = [-1.6, 1.2, -0.9, 1.5, -1.3, 1.0] as const;

export default function TravelerDashboard({
    profile,
    classLine,
    projectThemes,
    mainQuestId = null,
    mainQuestTitle = null,
    reports = [],
    quests = [],
    questPeriods,
    progression = {
        totalXp: 0,
        level: 1,
        currentLevelXp: 0,
        nextLevelXp: 100,
        progressPercent: 0,
        currentRank: 'C',
        totalCompletedQuests: 0,
        totalReports: 0,
    },
    mentorFeedbacks = [],
    bossEvaluations = [],
    onToggleMode,
    initialTab = 'profile',
    onTabChange,
}: TravelerDashboardProps) {
    const { flash } = usePage<SharedPageProps>().props;
    const [activeTab, setActiveTab] = useState<TravelerTabKey>(initialTab);
    const [view, setView] = useState<RoomView>(() =>
        onTabChange && initialTab !== 'profile' ? 'desk' : 'room',
    );
    const [phase, setPhase] = useState<TransitionPhase>('idle');
    const [transitionAxis, setTransitionAxis] = useState<TransitionAxis>('vertical');
    const [mobileTabsOpen, setMobileTabsOpen] = useState(false);
    const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);
    const [focusedTabIdx, setFocusedTabIdx] = useState(0);
    const [mode, setMode] = useState<UiMode>('rpg');

    useEffect(() => {
        onTabChange?.(activeTab);
    }, [activeTab, onTabChange]);
    const [exiting, setExiting] = useState(false);
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [timeMode, toggleTimeMode] = useIndonesiaTimeMode();
    const [isWindowOpen, setIsWindowOpen] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        return window.localStorage.getItem('traveler_window_open') !== 'closed';
    });
    const [selectedQuestId, setSelectedQuestId] = useState<number | null>(null);
    const [questFrequency, setQuestFrequency] = useState<'daily' | 'weekly'>('daily');
    const [togglingQuestId, setTogglingQuestId] = useState<number | null>(null);
    const [activeQuest, setActiveQuest] = useState<QuestItem | null>(null);
    const [questProofPreviewUrl, setQuestProofPreviewUrl] = useState<string | null>(null);
    const questFileInputRef = useRef<HTMLInputElement | null>(null);
    const [surveyStep, setSurveyStep] = useState(0);
    const [classSubTab, setClassSubTab] = useState<'overview' | 'lineage' | 'account'>('overview');
    const [scrollRolled, setScrollRolled] = useState(false);
    const scrollSwapTimerRef = useRef<number | null>(null);
    const [accountMessage, setAccountMessage] = useState<string | null>(null);
    const [rankingUp, setRankingUp] = useState(false);
    const [rankUpModal, setRankUpModal] = useState<{
        open: boolean;
        previousRank: RankCode;
        newRank: RankCode;
    }>({
        open: false,
        previousRank: 'C',
        newRank: 'B',
    });

    const getRankClassName = (rank: RankCode): string => {
        if (!classLine) return `Rank ${rank}`;
        if (rank === 'S') return classLine.rankSName;
        if (rank === 'A') return classLine.rankAName;
        if (rank === 'B') return classLine.rankBName;
        return classLine.rankCName;
    };

    const handleTriggerRankUp = () => {
        if (rankingUp || !progression.canRankUp) return;
        setRankingUp(true);
        router.post(
            '/traveler/rank-up',
            {},
            {
                preserveScroll: true,
                onFinish: () => setRankingUp(false),
            },
        );
    };

    useEffect(() => {
        if (typeof window === 'undefined' || !classLine) return;
        const order: RankCode[] = ['C', 'B', 'A', 'S'];
        const storageKey = `ct-seen-rank-${profile.email}`;
        const saved = window.localStorage.getItem(storageKey) as RankCode | null;
        const current = progression.currentRank;

        if (saved && order.includes(saved)) {
            if (order.indexOf(current) > order.indexOf(saved)) {
                setRankUpModal({
                    open: true,
                    previousRank: saved,
                    newRank: current,
                });
            }
        }
        window.localStorage.setItem(storageKey, current);
    }, [classLine, profile.email, progression.currentRank]);

    const handleSwitchClassSubTab = (next: 'overview' | 'lineage' | 'account') => {
        if (next === classSubTab || scrollRolled) return;
        playScrollSfx('open');
        setAccountMessage(null);
        setScrollRolled(true);
        if (scrollSwapTimerRef.current !== null) {
            window.clearTimeout(scrollSwapTimerRef.current);
        }
        scrollSwapTimerRef.current = window.setTimeout(() => {
            setClassSubTab(next);
            setScrollRolled(false);
            scrollSwapTimerRef.current = null;
        }, 220);
    };

    useEffect(() => {
        return () => {
            if (scrollSwapTimerRef.current !== null) {
                window.clearTimeout(scrollSwapTimerRef.current);
            }
        };
    }, []);

    const nameForm = useForm({
        name: profile.name,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        nameForm.setData('name', profile.name);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile.name]);

    const questForm = useForm<{
        report_title: string;
        notes: string;
        proof_ref: string;
        proof_image: File | null;
    }>({
        report_title: '',
        notes: '',
        proof_ref: '',
        proof_image: null,
    });

    useEffect(() => {
        return () => {
            if (questProofPreviewUrl) URL.revokeObjectURL(questProofPreviewUrl);
        };
    }, [questProofPreviewUrl]);

    const surveyForm = useForm({
        focus: 'company_profile',
        audience: 'public_clients',
        featureStyle: 'showcase_gallery',
        skillGoal: 'ui_clarity',
        workPace: 'creative_exploration',
        projectName: '',
    });

    const handleSubmitSurvey = (event: React.FormEvent) => {
        event.preventDefault();
        if (surveyForm.data.projectName.trim().length < 3) return;
        surveyForm.post('/traveler/main-quest-survey', {
            preserveScroll: true,
        });
    };

    const vistaRefs = useRef<Array<HTMLDivElement | null>>([]);
    const wallRef = useRef<HTMLDivElement | null>(null);
    const wallPropsRef = useRef<HTMLDivElement | null>(null);
    const deskRef = useRef<HTMLDivElement | null>(null);
    const backpackRef = useRef<HTMLDivElement | null>(null);
    const deskPropsRef = useRef<HTMLDivElement | null>(null);
    const qwallBackdropRef = useRef<HTMLDivElement | null>(null);
    const qwallBoardRef = useRef<HTMLDivElement | null>(null);
    const qwallFrameRef = useRef<HTMLDivElement | null>(null);
    const transitionTimerRef = useRef<number | null>(null);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    const toggleMode = (event?: React.MouseEvent<HTMLButtonElement>) => {
        if (onToggleMode) {
            onToggleMode(event);
            return;
        }
        const next: UiMode = mode === 'rpg' ? 'normal' : 'rpg';
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reducedMotion) {
            void runInkViewTransition(
                event,
                () => {
                    flushSync(() => setMode(next));
                },
                1550,
                'ink',
                reducedMotion,
            );
            return;
        }
        setMode(next);
    };

    useEffect(() => {
        window.localStorage.setItem('traveler_window_open', isWindowOpen ? 'open' : 'closed');
    }, [isWindowOpen]);

    const toggleWindowShutters = () => {
        setIsWindowOpen((prev) => !prev);
    };

    const handleShutterKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleWindowShutters();
        }
    };

    useEffect(() => {
        return () => {
            if (transitionTimerRef.current !== null) {
                window.clearTimeout(transitionTimerRef.current);
            }
        };
    }, []);

    // Desktop mouse parallax for 7-layer outdoor vista + 5-layer room interior
    useEffect(() => {
        if (view !== 'room' || phase !== 'idle') return;
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const handleMove = (event: MouseEvent) => {
            const nx = event.clientX / window.innerWidth - 0.5;
            const ny = event.clientY / window.innerHeight - 0.5;

            OUTDOOR_VISTA_LAYERS.forEach((layer, idx) => {
                const el = vistaRefs.current[idx];
                if (!el) return;
                gsap.to(el, {
                    x: nx * 36 * layer.factor,
                    y: ny * 18 * layer.factor,
                    duration: 0.75,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            });

            const roomTargets: Array<{ el: HTMLDivElement | null; fx: number; fy: number }> = [
                { el: wallRef.current, fx: 10, fy: 6 },
                { el: wallPropsRef.current, fx: 15, fy: 8 },
                { el: deskRef.current, fx: 24, fy: 11 },
                { el: backpackRef.current, fx: 28, fy: 13 },
                { el: deskPropsRef.current, fx: 32, fy: 14 },
            ];

            roomTargets.forEach(({ el, fx, fy }) => {
                if (!el) return;
                gsap.to(el, {
                    x: nx * fx,
                    y: ny * fy,
                    duration: 0.7,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            });
        };

        window.addEventListener('mousemove', handleMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMove);
    }, [view, phase]);

    // Desktop 3-layer mouse parallax for Left-Wall Quest Board (Wall -> Cork+Papers -> Wooden Frame)
    useEffect(() => {
        if (view !== 'desk' || activeTab !== 'quests' || phase !== 'idle') return;
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const handleMove = (event: MouseEvent) => {
            const nx = event.clientX / window.innerWidth - 0.5;
            const ny = event.clientY / window.innerHeight - 0.5;

            if (qwallBackdropRef.current) {
                gsap.to(qwallBackdropRef.current, {
                    x: nx * -14,
                    y: ny * -8,
                    duration: 0.75,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
            if (qwallBoardRef.current) {
                gsap.to(qwallBoardRef.current, {
                    x: nx * 10,
                    y: ny * 6,
                    duration: 0.7,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
            if (qwallFrameRef.current) {
                gsap.to(qwallFrameRef.current, {
                    x: nx * 18,
                    y: ny * 10,
                    duration: 0.65,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
        };

        window.addEventListener('mousemove', handleMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMove);
    }, [view, activeTab, phase]);

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';
    const isNight = timeMode === 'night';

    const tabs: Array<{ key: TravelerTabKey; label: string }> = [
        {
            key: 'profile',
            label: isEn
                ? isRpg
                    ? "Traveler's Quarters"
                    : 'Profile & PKL'
                : isRpg
                  ? 'Kamar Petualang'
                  : 'Profil & PKL',
        },
        {
            key: 'status',
            label: isEn
                ? isRpg
                    ? 'Status & EXP'
                    : 'Progress & EXP'
                : isRpg
                  ? 'Status & EXP'
                  : 'Progres & EXP',
        },
        {
            key: 'class',
            label: isEn
                ? isRpg
                    ? 'Class Lineage'
                    : 'Skill Track'
                : isRpg
                  ? 'Jalur Class'
                  : 'Jalur Keahlian',
        },
        {
            key: 'quests',
            label: isEn
                ? isRpg
                    ? 'Quest Board'
                    : 'Project Themes'
                : isRpg
                  ? 'Papan Quest'
                  : 'Tema Proyek',
        },
    ];

    const resolveAxisForTab = (tabKey: TravelerTabKey): TransitionAxis => {
        if (tabKey === 'quests') return 'left';
        if (tabKey === 'class') return 'right';
        return 'vertical';
    };

    const enterDesk = (tabKey: TravelerTabKey) => {
        setActiveTab(tabKey);
        setTransitionAxis(resolveAxisForTab(tabKey));
        setMobileTabsOpen(false);
        const idx = tabs.findIndex((t) => t.key === tabKey);
        if (idx >= 0) setFocusedTabIdx(idx);

        if (view === 'desk') return;
        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setView('desk');
            setPhase('idle');
            return;
        }

        if (phase !== 'idle') return;
        setHoveredSpotId(null);
        setPhase('zooming-to-desk');
        transitionTimerRef.current = window.setTimeout(() => {
            setView('desk');
            setPhase('idle');
        }, TRANSITION_MS);
    };

    const returnToRoom = () => {
        setMobileTabsOpen(false);
        setTransitionAxis(resolveAxisForTab(activeTab));
        if (view === 'room') return;
        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setView('room');
            setPhase('idle');
            return;
        }

        if (phase !== 'idle') return;
        setPhase('zooming-to-room');
        transitionTimerRef.current = window.setTimeout(() => {
            setView('room');
            setPhase('idle');
        }, TRANSITION_MS);
    };

    const cycleFocusedTab = (delta: number) => {
        setFocusedTabIdx((prev) => (prev + delta + tabs.length) % tabs.length);
    };

    const handleLogout = () => {
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const navigateToGate = (event: React.MouseEvent) => {
        event.preventDefault();
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.visit('/'), 180);
    };

    const closeQuestModal = () => {
        setActiveQuest(null);
        questForm.reset();
        questForm.clearErrors();
        if (questProofPreviewUrl) {
            URL.revokeObjectURL(questProofPreviewUrl);
            setQuestProofPreviewUrl(null);
        }
        if (questFileInputRef.current) questFileInputRef.current.value = '';
    };

    const handleQuestProofImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (questProofPreviewUrl) URL.revokeObjectURL(questProofPreviewUrl);
        if (file) {
            questForm.setData('proof_image', file);
            setQuestProofPreviewUrl(URL.createObjectURL(file));
        } else {
            questForm.setData('proof_image', null);
            setQuestProofPreviewUrl(null);
        }
    };

    const handleQuestButtonClick = (quest: QuestItem, event: React.MouseEvent) => {
        event.stopPropagation();
        if (quest.frequency === 'weekly' && !quest.completed) {
            toggleQuestCompletion(quest.id, event);
            return;
        }
        questForm.reset();
        questForm.clearErrors();
        if (questProofPreviewUrl) {
            URL.revokeObjectURL(questProofPreviewUrl);
            setQuestProofPreviewUrl(null);
        }
        if (questFileInputRef.current) questFileInputRef.current.value = '';
        setActiveQuest(quest);
    };

    const handleSubmitQuestProof = (event: React.FormEvent) => {
        event.preventDefault();
        if (!activeQuest || questForm.processing) return;
        questForm.post(`/traveler/quests/${activeQuest.id}/toggle`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                closeQuestModal();
            },
        });
    };

    const toggleQuestCompletion = (questId: number, event: React.MouseEvent) => {
        event.stopPropagation();
        if (togglingQuestId !== null) return;
        setTogglingQuestId(questId);
        router.post(
            `/traveler/quests/${questId}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (activeQuest?.id === questId) {
                        closeQuestModal();
                    }
                },
                onFinish: () => setTogglingQuestId(null),
            },
        );
    };

    const dailyQuests = quests.filter((q) => q.frequency === 'daily');
    const weeklyQuests = quests.filter((q) => q.frequency === 'weekly');
    const visibleQuests = questFrequency === 'daily' ? dailyQuests : weeklyQuests;
    const completedVisibleCount = visibleQuests.filter((q) => q.completed).length;
    const earnedVisibleXp = visibleQuests
        .filter((q) => q.completed)
        .reduce((sum, q) => sum + q.xpReward, 0);

    const divisionTitle = isEn ? profile.divisionLabelEn : profile.divisionLabelId;
    const focusedTab = tabs[focusedTabIdx] ?? tabs[0];
    const isQuestWallStage = activeTab === 'quests';
    const shutterLabel = isWindowOpen
        ? isEn
            ? 'Close window shutters'
            : 'Tutup daun jendela'
        : isEn
          ? 'Open window shutters'
          : 'Buka daun jendela';

    const hoveredSpot = hoveredSpotId
        ? ROOM_OBJECT_HOTSPOTS.find((s) => s.id === hoveredSpotId) ?? null
        : null;
    const hoveredTabItem = hoveredSpot
        ? tabs.find((t) => t.key === hoveredSpot.tabKey) ?? null
        : null;

    const resolveSpotHint = (spot: RoomHotspotConfig) => {
        if (isEn) return isRpg ? spot.hintRpgEn : spot.hintNormalEn;
        return isRpg ? spot.hintRpgId : spot.hintNormalId;
    };

    const showRoomLayer = view === 'room' || phase !== 'idle';
    const showDeskLayer = view === 'desk' || phase !== 'idle';

    const roomExitClass =
        transitionAxis === 'right'
            ? 'study-slide-left'
            : transitionAxis === 'left'
              ? 'study-slide-right'
              : 'study-zoom-to-desk';

    const roomEnterClass =
        transitionAxis === 'right'
            ? 'study-slide-from-left'
            : transitionAxis === 'left'
              ? 'study-slide-from-right'
              : 'study-zoom-from-desk';

    const deskEnterClass =
        transitionAxis === 'right'
            ? 'bookshelf-stage-enter'
            : transitionAxis === 'left'
              ? 'guild-stage-enter'
              : 'desk-stage-enter';

    const deskExitClass =
        transitionAxis === 'right'
            ? 'bookshelf-stage-exit'
            : transitionAxis === 'left'
              ? 'guild-stage-exit'
              : 'desk-stage-exit';

    const roomLayerMotionClass =
        phase === 'zooming-to-desk'
            ? `fixed inset-0 z-50 pointer-events-none ${roomExitClass}`
            : phase === 'zooming-to-room'
              ? `fixed inset-0 z-50 pointer-events-none ${roomEnterClass}`
              : 'relative h-[100dvh] w-full';

    const deskLayerMotionClass =
        phase === 'zooming-to-desk'
            ? `fixed inset-0 z-40 overflow-hidden ${deskEnterClass}`
            : phase === 'zooming-to-room'
              ? `fixed inset-0 z-40 overflow-hidden ${deskExitClass}`
              : 'relative min-h-[100dvh] w-full';

    const renderUtilityButtons = () => (
        <>
            <div
                className="nav-thin-lang h-8 sm:h-10"
                role="group"
                aria-label={isEn ? 'Select Language' : 'Pilih Bahasa'}
            >
                <img
                    src={isEn ? '/landing/ui/nav-lang-en.webp' : '/landing/ui/nav-lang-id.webp'}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
                <button
                    type="button"
                    aria-label="Bahasa Indonesia"
                    aria-pressed={!isEn}
                    onClick={() => setLang('id')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--id"
                />
                <button
                    type="button"
                    aria-label="English"
                    aria-pressed={isEn}
                    onClick={() => setLang('en')}
                    className="nav-thin-lang__btn nav-thin-lang__btn--en"
                />
            </div>

            <button
                type="button"
                onClick={() => toggleTimeMode()}
                aria-label={
                    isNight
                        ? isEn
                            ? 'Sunset Mode'
                            : 'Mode Senja'
                        : isEn
                          ? 'Night Mode'
                          : 'Mode Malam'
                }
                aria-pressed={isNight}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src={isNight ? '/landing/ui/nav-time-sun.webp' : '/landing/ui/nav-time-moon.webp'}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </button>

            <button
                type="button"
                onClick={toggleMode}
                aria-label={mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                aria-pressed={mode === 'rpg'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src={
                        mode === 'rpg'
                            ? '/landing/ui/nav-mode-rpg.webp'
                            : '/landing/ui/nav-mode-normal.webp'
                    }
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </button>

            <a
                href="/"
                onClick={navigateToGate}
                aria-label={isEn ? 'Main Gate' : 'Gerbang Utama'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src="/landing/ui/nav-login.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </a>

            <button
                type="button"
                onClick={handleLogout}
                aria-label={isEn ? 'Sign Out' : 'Keluar'}
                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
            >
                <img
                    src="/landing/ui/nav-logout.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-full w-full object-contain pointer-events-none select-none"
                />
            </button>
        </>
    );

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? "Traveler's Quarters — CyberTavern"
                            : 'Student Dashboard — CyberTavern'
                        : isRpg
                          ? 'Kamar Petualang — CyberTavern'
                          : 'Dashboard Siswa PKL — CyberTavern'
                }
            />

            <div
                className={`landing-theme relative min-h-[100dvh] w-full overflow-x-clip bg-[#160e0b] text-[#F5EFE6] font-sans ${
                    isNight ? 'landing-night' : ''
                }`}
            >
                <TavernFlashNotice
                    success={flash.success}
                    error={flash.error}
                    mode={mode}
                    lang={lang}
                />

                {/* Exit veil — eliminates white flash when logging out or returning to Gate */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-[70] bg-[#160e0b] transition-opacity duration-[200ms] ${
                        exiting ? 'opacity-100' : 'opacity-0'
                    }`}
                />

                {/* ====================================================================
                    VIEW 2: DESK / PARCHMENT WORKSPACE (Zoomed-in Detail View)
                   ==================================================================== */}
                {showDeskLayer && (
                    <div className={`${deskLayerMotionClass} flex flex-col`}>
                        {/* Dynamic Backdrop: Smooth crossfade between Wooden Desk and Left Wall Quest Board Room */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden bg-[#160e0b]"
                        >
                            {/* Top-Down Traveler Wooden Desk Backdrop Layer (new Traveler Par desk assets) */}
                            <div
                                className={`absolute inset-0 transition-opacity duration-500 ${
                                    isQuestWallStage ? 'opacity-0' : 'opacity-100'
                                }`}
                            >
                                <img
                                    src="/landing/traveler-room/desk-wood.webp"
                                    alt=""
                                    className={`absolute inset-0 block h-full w-full object-cover object-center transition-all duration-700 ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                                <img
                                    src="/landing/traveler-room/desk-letters.webp"
                                    alt=""
                                    className={`hidden md:block absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                                <img
                                    src="/landing/traveler-room/desk-lantern.webp"
                                    alt=""
                                    className={`hidden md:block absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                                <img
                                    src="/landing/traveler-room/desk-compass.webp"
                                    alt=""
                                    className={`hidden md:block absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                                {/* Warm flickering glow on top-right desk lantern */}
                                <div
                                    className="hidden md:block absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                                    style={{ left: '78.2%', top: '34%', width: '24%' }}
                                >
                                    <div
                                        className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen transition-opacity duration-700"
                                        style={{
                                            opacity: isNight ? 0.92 : 0.62,
                                            background:
                                                'radial-gradient(circle, rgba(255, 224, 150, 0.78) 0%, rgba(226, 138, 62, 0.36) 38%, transparent 74%)',
                                            animationDuration: '2.9s',
                                        }}
                                    />
                                </div>
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: isNight
                                            ? 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 198, 118, 0.08) 0%, rgba(16, 9, 6, 0.56) 70%, rgba(8, 4, 3, 0.86) 100%)'
                                            : 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 210, 134, 0.10) 0%, rgba(20, 11, 7, 0.30) 70%, rgba(10, 5, 3, 0.72) 100%)',
                                    }}
                                />
                            </div>

                            {/* Left Wall Quest Board Backdrop Layer */}
                            <div
                                className={`absolute inset-0 transition-opacity duration-500 ${
                                    isQuestWallStage ? 'opacity-100' : 'opacity-0'
                                }`}
                            >
                                <div
                                    ref={qwallBackdropRef}
                                    className="absolute -inset-[2.5%] will-change-transform"
                                >
                                    <img
                                        src="/landing/traveler-room/qwall-bg.webp"
                                        alt=""
                                        className={`absolute inset-0 block h-full w-full object-cover object-center transition-all duration-700 ${
                                            isNight ? 'study-room-night' : 'study-room-day'
                                        }`}
                                    />
                                    <img
                                        src="/landing/traveler-room/qwall-door.webp"
                                        alt=""
                                        className={`absolute inset-0 block h-full w-full object-cover object-center transition-all duration-700 ${
                                            isNight ? 'study-room-night' : 'study-room-day'
                                        }`}
                                    />
                                    <img
                                        src="/landing/traveler-room/qwall-gear.webp"
                                        alt=""
                                        className={`absolute inset-0 block h-full w-full object-cover object-center transition-all duration-700 ${
                                            isNight ? 'study-room-night' : 'study-room-day'
                                        }`}
                                    />
                                    <img
                                        src="/landing/traveler-room/qwall-candle-desk.webp"
                                        alt=""
                                        className={`absolute inset-0 block h-full w-full object-cover object-center transition-all duration-700 ${
                                            isNight ? 'study-room-night' : 'study-room-day'
                                        }`}
                                    />
                                    {/* Flickering wall candle glow on right side of Quest Wall */}
                                    <div
                                        className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                                        style={{ left: '79.4%', top: '44.5%', width: '18%' }}
                                    >
                                        <div
                                            className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen transition-opacity duration-700"
                                            style={{
                                                opacity: isNight ? 0.88 : 0.56,
                                                background:
                                                    'radial-gradient(circle, rgba(255, 224, 150, 0.78) 0%, rgba(226, 138, 62, 0.36) 38%, transparent 74%)',
                                                animationDuration: '3s',
                                            }}
                                        />
                                    </div>
                                </div>
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        background: isNight
                                            ? 'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(255, 198, 118, 0.06) 0%, rgba(12, 7, 5, 0.58) 72%, rgba(8, 4, 3, 0.85) 100%)'
                                            : 'radial-gradient(ellipse 75% 75% at 50% 48%, rgba(255, 210, 134, 0.08) 0%, rgba(18, 10, 6, 0.32) 72%, rgba(10, 5, 3, 0.68) 100%)',
                                    }}
                                />
                            </div>
                        </div>

                        {/* Sticky Wooden Desk Navigation Header matching Super Admin Desk View */}
                        <header className="sticky top-0 z-40 h-[64px] sm:h-[72px] border-b border-[#462918]/85 bg-[#1B100B]/90 backdrop-blur-[2px] shadow-[0_6px_18px_rgba(8,4,2,0.72)]">
                            <div className="h-full px-3 sm:px-8 md:px-12 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                    <WoodButton
                                        variant="icon"
                                        icon="prev"
                                        iconSize="sm"
                                        aria-label={isEn ? 'Back to Room' : 'Kembali ke Kamar'}
                                        onClick={returnToRoom}
                                    />
                                    <a
                                        href="/"
                                        onClick={navigateToGate}
                                        aria-label="CyberTavern"
                                        className="hidden sm:inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                                    >
                                        <BrandLogo variant="rpg" />
                                    </a>
                                    <div className="lg:hidden">
                                        <WoodButton
                                            variant="icon"
                                            icon={mobileTabsOpen ? 'close' : 'menu'}
                                            iconSize="sm"
                                            aria-label={
                                                mobileTabsOpen
                                                    ? isEn
                                                        ? 'Close menu'
                                                        : 'Tutup menu'
                                                    : isEn
                                                      ? 'Open menu'
                                                      : 'Buka menu'
                                            }
                                            aria-expanded={mobileTabsOpen}
                                            onClick={() => setMobileTabsOpen((prev) => !prev)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 md:gap-6 shrink-0">
                                    <nav
                                        aria-label={
                                            isEn
                                                ? 'Traveler Navigation'
                                                : 'Navigasi Kamar Traveler'
                                        }
                                        className="hidden lg:flex items-center gap-6 xl:gap-8"
                                    >
                                        {tabs.map((tab) => {
                                            const active = activeTab === tab.key;
                                            return (
                                                <button
                                                    key={tab.key}
                                                    type="button"
                                                    onClick={() => {
                                                        if (tab.key !== activeTab) {
                                                            if (tab.key === 'status' || tab.key === 'class') {
                                                                playScrollSfx('open');
                                                            }
                                                            setActiveTab(tab.key);
                                                        }
                                                    }}
                                                    className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap transition-colors ${
                                                        active
                                                            ? 'text-[#F6E3B0]'
                                                            : 'text-[#FFF8F1]/80 hover:text-[#F6E3B0]'
                                                    }`}
                                                >
                                                    {tab.label}
                                                    {active && (
                                                        <img
                                                            src="/landing/ui/nav-active-star.webp"
                                                            alt=""
                                                            aria-hidden="true"
                                                            draggable={false}
                                                            className="pointer-events-none select-none absolute -bottom-3.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2"
                                                        />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </nav>

                                    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                                        {renderUtilityButtons()}
                                    </div>
                                </div>
                            </div>

                            {mobileTabsOpen && (
                                <nav
                                    aria-label={
                                        isEn
                                            ? 'Mobile Traveler Menu'
                                            : 'Menu Mobile Kamar Traveler'
                                    }
                                    className="lg:hidden border-t border-[#3E2416] bg-[#190F0A]/96 px-4 py-3 flex flex-wrap gap-2"
                                >
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => {
                                                if (tab.key !== activeTab && (tab.key === 'status' || tab.key === 'class')) {
                                                    playScrollSfx('open');
                                                }
                                                setActiveTab(tab.key);
                                                setMobileTabsOpen(false);
                                            }}
                                            className={`tavern-frame-btn !min-h-[34px] !px-3.5 !text-[10px] ${
                                                activeTab === tab.key
                                                    ? 'brightness-115 !text-[#FFF8F1]'
                                                    : 'opacity-80'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>
                            )}
                        </header>

                        {/* Main Content Desk OR Left-Wall Corkboard Quest Board */}
                        <main className="relative z-10 mx-auto w-full max-w-6xl px-3 sm:px-8 py-5 sm:py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-5 flex-1">
                            {isQuestWallStage ? (
                                <section
                                    key="stage-quests"
                                    aria-label={isEn ? 'Quest Board' : 'Papan Quest'}
                                    className="mx-auto w-full max-w-[960px] pt-1 sm:pt-2 traveler-tab-enter"
                                >
                                    {/* Board Header Title + Daily / Weekly Filter Tabs above Corkboard */}
                                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3 px-2">
                                        <div key={`qh-${questFrequency}`} className="scene-fade-in">
                                            <p className="font-cinzel text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                                                {questFrequency === 'daily'
                                                    ? `${isEn ? 'Daily Reset' : 'Misi Harian'} · ${questPeriods?.dailyLabel ?? ''}`
                                                    : `${isEn ? 'Weekly Reset' : 'Misi Mingguan'} · ${questPeriods?.weeklyLabel ?? ''}`}
                                            </p>
                                            <h2 className="mt-0.5 font-cinzel text-lg sm:text-2xl font-bold uppercase tracking-[0.08em] text-[#FFF8F1] drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)]">
                                                {questFrequency === 'daily'
                                                    ? isEn
                                                        ? 'Daily Quests'
                                                        : 'Quest Harian'
                                                    : isEn
                                                      ? 'Weekly Quests'
                                                      : 'Quest Mingguan'}
                                            </h2>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setQuestFrequency('daily');
                                                    setSelectedQuestId(null);
                                                }}
                                                aria-pressed={questFrequency === 'daily'}
                                                className={`tavern-frame-btn !min-h-[34px] !px-3.5 !text-[10px] ${
                                                    questFrequency === 'daily'
                                                        ? '!text-[#FFE8B0] brightness-115'
                                                        : 'opacity-80'
                                                }`}
                                            >
                                                <span>
                                                    {isEn ? 'Daily' : 'Harian'} ({dailyQuests.filter((q) => q.completed).length}/{dailyQuests.length})
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setQuestFrequency('weekly');
                                                    setSelectedQuestId(null);
                                                }}
                                                aria-pressed={questFrequency === 'weekly'}
                                                className={`tavern-frame-btn !min-h-[34px] !px-3.5 !text-[10px] ${
                                                    questFrequency === 'weekly'
                                                        ? '!text-[#FFE8B0] brightness-115'
                                                        : 'opacity-80'
                                                }`}
                                            >
                                                <span>
                                                    {isEn ? 'Weekly' : 'Mingguan'} ({weeklyQuests.filter((q) => q.completed).length}/{weeklyQuests.length})
                                                </span>
                                            </button>

                                            <span className="tavern-frame-badge">
                                                <ScrollText className="h-3.5 w-3.5 text-[#F0BE6E]" />
                                                <span>
                                                    {completedVisibleCount}/{visibleQuests.length} · +{earnedVisibleXp} XP
                                                </span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* 2-Layer Parallax Corkboard: Clean Cork + Pinned Quest Papers (mid) & Wooden Frame + Iron Corners (front) */}
                                    <div className="relative w-full drop-shadow-[0_24px_48px_rgba(5,2,1,0.86)]">
                                        <div
                                            ref={qwallBoardRef}
                                            className="relative z-10 w-full will-change-transform"
                                        >
                                            <img
                                                src="/landing/traveler-room/qwall-board-cork.webp"
                                                alt=""
                                                aria-hidden="true"
                                                draggable={false}
                                                className={`pointer-events-none select-none absolute inset-0 h-full w-full object-fill ${
                                                    isNight ? 'brightness-[0.82]' : ''
                                                }`}
                                            />

                                            <div className="relative z-10 px-8 sm:px-14 md:px-16 py-9 sm:py-12">
                                                {visibleQuests.length === 0 ? (
                                                    <div className="mx-auto max-w-md rounded-[4px] bg-[#1B100B]/85 border border-[#C89448]/55 px-5 py-6 text-center">
                                                        <p className="font-cinzel text-sm font-bold uppercase tracking-[0.12em] text-[#F6E3B0]">
                                                            {isEn
                                                                ? 'No Quests Posted Yet'
                                                                : 'Belum Ada Quest Terpasang'}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div
                                                        key={`qgrid-${questFrequency}`}
                                                        className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6"
                                                    >
                                                        {visibleQuests.map((quest, idx) => {
                                                            const paperSrc =
                                                                QUEST_PAPER_TEXTURES[
                                                                    idx % QUEST_PAPER_TEXTURES.length
                                                                ];
                                                            const tilt =
                                                                QUEST_PAPER_TILTS[
                                                                    idx % QUEST_PAPER_TILTS.length
                                                                ];
                                                            const isSelected =
                                                                selectedQuestId === quest.id;
                                                            const isBusy =
                                                                togglingQuestId === quest.id;

                                                            return (
                                                                <article
                                                                    key={`${questFrequency}-${quest.id}`}
                                                                    onClick={() =>
                                                                        setSelectedQuestId((prev) =>
                                                                            prev === quest.id
                                                                                ? null
                                                                                : quest.id,
                                                                        )
                                                                    }
                                                                    style={
                                                                        {
                                                                            '--quest-tilt': isSelected
                                                                                ? '0deg'
                                                                                : `${tilt}deg`,
                                                                            animationDelay: `${idx * 60}ms`,
                                                                            transform: isSelected
                                                                                ? 'scale(1.02)'
                                                                                : `rotate(${tilt}deg)`,
                                                                        } as React.CSSProperties
                                                                    }
                                                                    className={`quest-paper-pin-in group relative cursor-pointer transition-transform duration-300 hover:scale-[1.02] hover:z-20 ${
                                                                        isSelected ? 'z-20' : ''
                                                                    }`}
                                                                >
                                                                    {/* Paper texture as dedicated img layer */}
                                                                    <img
                                                                        src={paperSrc}
                                                                        alt=""
                                                                        aria-hidden="true"
                                                                        draggable={false}
                                                                        className="pointer-events-none select-none absolute inset-0 h-full w-full object-fill"
                                                                    />

                                                                    {/* Iron Nail Pin at top center */}
                                                                    <span
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 h-3 w-3 rounded-full border border-[#1B1008]"
                                                                        style={{
                                                                            background:
                                                                                'radial-gradient(circle at 35% 35%, #D9B070, #4A321F 65%, #1D1109)',
                                                                            boxShadow:
                                                                                '0 2px 4px rgba(0,0,0,0.7)',
                                                                        }}
                                                                    />

                                                                    {/* Subtle Ink Stamp when Quest is Completed */}
                                                                    {quest.completed && (
                                                                        <span
                                                                            aria-hidden="true"
                                                                            className="quest-stamp-slam pointer-events-none select-none absolute right-5 top-9 z-20 -rotate-[9deg] border-2 border-double border-[#8B2C16]/85 px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B2C16] opacity-85 mix-blend-multiply"
                                                                        >
                                                                            {isEn
                                                                                ? 'COMPLETED'
                                                                                : 'SELESAI'}
                                                                        </span>
                                                                    )}

                                                                    <div className="relative z-10 min-h-[178px] px-6 pt-7 pb-5 text-[#1F0F07] flex flex-col justify-between gap-3">
                                                                        <div>
                                                                            <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1.5 border-b border-[#5B341A]/25">
                                                                                <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                                    {quest.frequency === 'daily'
                                                                                        ? isEn
                                                                                            ? 'Daily'
                                                                                            : 'Harian'
                                                                                        : isEn
                                                                                          ? 'Weekly'
                                                                                          : 'Mingguan'}{' '}
                                                                                    · +{quest.xpReward} XP
                                                                                </span>
                                                                                <span className="font-cinzel text-[9px] font-semibold uppercase tracking-[0.08em] text-[#5B341A]/85">
                                                                                    {quest.category}
                                                                                </span>
                                                                            </div>

                                                                            <h3
                                                                                className={`mt-2 font-cinzel text-[13.5px] font-bold leading-snug ${
                                                                                    quest.completed
                                                                                        ? 'text-[#4A2E1B] line-through decoration-[#7A3415]/60'
                                                                                        : 'text-[#1C0D06]'
                                                                                }`}
                                                                            >
                                                                                {quest.title}
                                                                            </h3>

                                                                            <p
                                                                                className={`mt-1.5 font-sans text-[12px] font-medium leading-relaxed text-[#341D0F] ${
                                                                                    isSelected
                                                                                        ? ''
                                                                                        : 'line-clamp-3'
                                                                                }`}
                                                                            >
                                                                                {quest.description}
                                                                            </p>
                                                                        </div>

                                                                        <div className="pt-1.5 border-t border-[#6E4728]/30 flex items-center justify-between gap-2">
                                                                            <span className="font-cinzel text-[9px] font-semibold uppercase tracking-[0.1em] text-[#5B341A]/80">
                                                                                {quest.completed && quest.completedAt
                                                                                    ? `${isEn ? 'Done at' : 'Tuntas'} ${quest.completedAt}`
                                                                                    : quest.division
                                                                                      ? isEn
                                                                                          ? 'Division Quest'
                                                                                          : 'Quest Divisi'
                                                                                      : isEn
                                                                                        ? 'All Divisions'
                                                                                        : 'Semua Divisi'}
                                                                            </span>

                                                                            <button
                                                                                type="button"
                                                                                disabled={isBusy}
                                                                                onClick={(e) =>
                                                                                    handleQuestButtonClick(
                                                                                        quest,
                                                                                        e,
                                                                                    )
                                                                                }
                                                                                className="inline-flex items-center gap-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A2A14] hover:text-[#3A1207] disabled:opacity-50 cursor-pointer transition-colors"
                                                                            >
                                                                                {quest.completed && (
                                                                                    <Check className="h-3 w-3" />
                                                                                )}
                                                                                <span>
                                                                                    {isBusy
                                                                                        ? '...'
                                                                                        : quest.completed
                                                                                          ? isEn
                                                                                              ? 'View Proof'
                                                                                              : 'Lihat Bukti'
                                                                                          : quest.frequency ===
                                                                                              'daily'
                                                                                            ? isEn
                                                                                                ? 'Do Quest'
                                                                                                : 'Kerjakan'
                                                                                            : isEn
                                                                                              ? 'Complete'
                                                                                              : 'Kerjakan'}
                                                                                </span>
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </article>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* FOREGROUND LAYER: Wooden Frame & 4 Iron Corners floating over corkboard with parallax */}
                                        <div
                                            ref={qwallFrameRef}
                                            aria-hidden="true"
                                            className="pointer-events-none select-none absolute inset-0 z-20 will-change-transform"
                                        >
                                            <img
                                                src="/landing/traveler-room/qwall-board-frame.webp"
                                                alt=""
                                                draggable={false}
                                                className={`block h-full w-full object-fill ${
                                                    isNight ? 'brightness-[0.80]' : ''
                                                }`}
                                            />
                                        </div>
                                    </div>
                                </section>
                            ) : activeTab === 'profile' ? (
                                <section
                                    key={mainQuestId === null ? 'stage-survey-scroll' : 'stage-profile'}
                                    aria-label={
                                        mainQuestId === null
                                            ? isEn
                                                ? 'Main Quest Survey Scroll'
                                                : 'Gulungan Survey Main Quest'
                                            : isEn
                                              ? "Traveler's Quarters"
                                              : 'Kamar Petualang'
                                    }
                                    className="traveler-tab-enter"
                                >
                                    {mainQuestId === null ? (
                                        <div className="mx-auto w-full max-w-[920px]">
                                            {(() => {
                                                const totalSteps = MAIN_QUEST_SURVEY_DATASET.length;
                                                const activeQuestion =
                                                    MAIN_QUEST_SURVEY_DATASET[surveyStep] ??
                                                    MAIN_QUEST_SURVEY_DATASET[0];
                                                const isFirstStep = surveyStep === 0;
                                                const isLastStep = surveyStep === totalSteps - 1;
                                                const isProjectNameInvalid =
                                                    activeQuestion.type === 'text' &&
                                                    surveyForm.data.projectName.trim().length < 3;

                                                return (
                                                    <form onSubmit={handleSubmitSurvey}>
                                                        <FantasyGrimoireBook
                                                            spreadKey={activeQuestion.id}
                                                            pageLabel={`${isEn ? 'Step' : 'Langkah'} ${surveyStep + 1} / ${totalSteps}`}
                                                            canPrev={!isFirstStep}
                                                            canNext={!isLastStep}
                                                            onPrevPage={() =>
                                                                setSurveyStep((s) => Math.max(0, s - 1))
                                                            }
                                                            onNextPage={() =>
                                                                setSurveyStep((s) =>
                                                                    Math.min(totalSteps - 1, s + 1),
                                                                )
                                                            }
                                                            leftPage={
                                                                <div className="flex h-full flex-col justify-between gap-4 text-[#241108]">
                                                                    <div className="space-y-3">
                                                                        <div>
                                                                            <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                                                {isEn
                                                                                    ? `Main Quest Survey · ${surveyStep + 1}/${totalSteps}`
                                                                                    : `Survey Main Quest · ${surveyStep + 1}/${totalSteps}`}
                                                                            </p>
                                                                            <h2 className="mt-1 font-cinzel text-lg sm:text-xl font-bold uppercase tracking-[0.05em] text-[#1E0F08] leading-tight">
                                                                                {isEn
                                                                                    ? 'Main Quest Calibration'
                                                                                    : 'Kalibrasi Proyek Utama'}
                                                                            </h2>
                                                                            <p className="mt-1 font-sans text-[11.5px] leading-relaxed text-[#4A2E1B]">
                                                                                {isEn
                                                                                    ? `Answer ${totalSteps} quick steps to match your ideal Basic Main Quest.`
                                                                                    : `Jawab ${totalSteps} langkah singkat untuk menentukan Main Quest Basic yang paling pas.`}
                                                                            </p>
                                                                        </div>

                                                                        <div className="h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/60 via-[#6E4A2E]/30 to-transparent" />

                                                                        <div className="space-y-1.5">
                                                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                                {isEn ? 'Question' : 'Pertanyaan'} {activeQuestion.stepNumber}
                                                                            </p>
                                                                            <p className="font-cinzel text-[14px] sm:text-[15.5px] font-bold leading-snug text-[#1C0D06]">
                                                                                {isEn
                                                                                    ? activeQuestion.questionEn
                                                                                    : activeQuestion.questionId}
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    {/* Step progress dots/checklist on bottom of left page */}
                                                                    <div className="space-y-1.5 border-t border-[#6E4A2E]/30 pt-3">
                                                                        <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                                            {isEn ? 'Progress' : 'Progres Langkah'}
                                                                        </p>
                                                                        <div className="flex flex-wrap gap-1.5">
                                                                            {MAIN_QUEST_SURVEY_DATASET.map((q, idx) => {
                                                                                const isCurrent = idx === surveyStep;
                                                                                const isDone = idx < surveyStep;
                                                                                return (
                                                                                    <button
                                                                                        key={q.id}
                                                                                        type="button"
                                                                                        onClick={() => {
                                                                                            if (idx !== surveyStep) {
                                                                                                playBookFlipSfx();
                                                                                                setSurveyStep(idx);
                                                                                            }
                                                                                        }}
                                                                                        className={`flex h-7 w-7 items-center justify-center rounded-[3px] border font-cinzel text-[10px] font-bold transition-colors cursor-pointer ${
                                                                                            isCurrent
                                                                                                ? 'border-[#7A2A14] bg-[#7A2A14] text-[#FFF7E8]'
                                                                                                : isDone
                                                                                                  ? 'border-[#5A3418]/50 bg-[#5A3418]/[0.12] text-[#241108]'
                                                                                                  : 'border-[#5A3418]/30 bg-transparent text-[#6E4A2E]'
                                                                                        }`}
                                                                                    >
                                                                                        {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                                                                                    </button>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            }
                                                            rightPage={
                                                                <div className="flex h-full flex-col justify-between gap-4 text-[#241108]">
                                                                    <div className="space-y-2.5">
                                                                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                                            {activeQuestion.type === 'text'
                                                                                ? isEn
                                                                                    ? 'Write Your Answer'
                                                                                    : 'Tulis Jawabanmu'
                                                                                : isEn
                                                                                  ? 'Choose One Option'
                                                                                  : 'Pilih Salah Satu'}
                                                                        </p>

                                                                        {activeQuestion.type === 'text' ? (
                                                                            <div className="pt-2 space-y-3">
                                                                                <input
                                                                                    id="survey-project-name"
                                                                                    type="text"
                                                                                    required
                                                                                    minLength={3}
                                                                                    maxLength={160}
                                                                                    autoFocus
                                                                                    value={surveyForm.data.projectName}
                                                                                    onChange={(e) =>
                                                                                        surveyForm.setData(
                                                                                            'projectName',
                                                                                            e.target.value,
                                                                                        )
                                                                                    }
                                                                                    placeholder={
                                                                                        isEn
                                                                                            ? activeQuestion.placeholderEn
                                                                                            : activeQuestion.placeholderId
                                                                                    }
                                                                                    className="w-full bg-[#5A3418]/[0.04] border-0 border-b-2 border-[#6E4A2E]/70 px-2 py-2.5 font-cinzel text-[14px] font-bold text-[#1C0D06] placeholder:font-sans placeholder:text-[12.5px] placeholder:font-normal placeholder:text-[#6E4A2E]/65 focus:outline-none focus:border-[#7A2A14]"
                                                                                />
                                                                                <p className="text-[11.5px] leading-relaxed text-[#4A2E1B]">
                                                                                    {isEn
                                                                                        ? activeQuestion.helperEn
                                                                                        : activeQuestion.helperId}
                                                                                </p>
                                                                                {surveyForm.errors.projectName && (
                                                                                    <p className="text-[11px] font-semibold text-[#9E1B1B]">
                                                                                        {surveyForm.errors.projectName}
                                                                                    </p>
                                                                                )}
                                                                            </div>
                                                                        ) : (
                                                                            <div className="space-y-2">
                                                                                {(activeQuestion.options ?? []).map((opt) => {
                                                                                    const active =
                                                                                        surveyForm.data[activeQuestion.id] ===
                                                                                        opt.value;
                                                                                    return (
                                                                                        <button
                                                                                            key={opt.value}
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                surveyForm.setData(
                                                                                                    activeQuestion.id,
                                                                                                    opt.value,
                                                                                                )
                                                                                            }
                                                                                            aria-pressed={active}
                                                                                            className={`scroll-card-lift w-full rounded-[4px] border px-3 py-2.5 text-left cursor-pointer ${
                                                                                                active
                                                                                                    ? 'border-[#7A2A14]/80 bg-[#8B2C16]/[0.12] text-[#1C0D06]'
                                                                                                    : 'border-[#5A3418]/30 bg-[#5A3418]/[0.04] text-[#3B2112] hover:bg-[#5A3418]/[0.09]'
                                                                                            }`}
                                                                                        >
                                                                                            <div className="flex items-center justify-between gap-2">
                                                                                                <span
                                                                                                    className={`font-cinzel text-[11.5px] font-bold leading-tight ${
                                                                                                        active ? 'text-[#7A2A14]' : ''
                                                                                                    }`}
                                                                                                >
                                                                                                    {isEn ? opt.labelEn : opt.labelId}
                                                                                                </span>
                                                                                                {active && (
                                                                                                    <Check className="h-4 w-4 text-[#7A2A14] shrink-0" />
                                                                                                )}
                                                                                            </div>
                                                                                            {(opt.hintId || opt.hintEn) && (
                                                                                                <p className="mt-1 font-sans text-[11px] leading-snug text-[#4E311E]">
                                                                                                    {isEn ? opt.hintEn : opt.hintId}
                                                                                                </p>
                                                                                            )}
                                                                                        </button>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {isLastStep && (
                                                                        <div className="pt-2 flex justify-end">
                                                                            <button
                                                                                type="submit"
                                                                                disabled={
                                                                                    surveyForm.processing ||
                                                                                    isProjectNameInvalid
                                                                                }
                                                                                className="tavern-frame-btn !min-h-[38px] !px-5 !text-[10.5px] disabled:opacity-50"
                                                                            >
                                                                                {surveyForm.processing
                                                                                    ? isEn
                                                                                        ? 'Assigning...'
                                                                                        : 'Menentukan...'
                                                                                    : isEn
                                                                                      ? 'Seal Survey & Open Book'
                                                                                      : 'Segel Survey & Buka Buku'}
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            }
                                                        />
                                                    </form>
                                                );
                                            })()}
                                        </div>
                                    ) : (
                                        <TravelerQuartersBook
                                            profile={profile}
                                            classLine={classLine}
                                            projectThemes={projectThemes}
                                            mainQuestId={mainQuestId}
                                            mainQuestTitle={mainQuestTitle}
                                            reports={reports}
                                            completedQuestsCount={
                                                quests.filter((q) => q.completed).length
                                            }
                                            totalQuestsCount={quests.length}
                                            earnedQuestXp={quests
                                                .filter((q) => q.completed)
                                                .reduce((sum, q) => sum + q.xpReward, 0)}
                                            mode={mode}
                                            lang={lang}
                                        />
                                    )}
                                </section>
                            ) : activeTab === 'status' ? (
                                <section
                                    key="stage-status-scroll"
                                    aria-label={
                                        isEn
                                            ? 'Traveler Status & Milestones Scroll'
                                            : 'Gulungan Status & Milestone Petualang'
                                    }
                                    className="traveler-tab-enter"
                                >
                                    {(() => {
                                        const activeMainQuest =
                                            projectThemes.find((t) => t.id === mainQuestId) ?? null;
                                        const milestones = [
                                            {
                                                step: '01',
                                                title: isEn
                                                    ? 'Main Quest Calibration'
                                                    : 'Kalibrasi Proyek Utama',
                                                hint:
                                                    mainQuestId !== null
                                                        ? isEn
                                                            ? 'Theme & project sealed'
                                                            : 'Tema & proyek disegel'
                                                        : isEn
                                                          ? 'Complete initial survey'
                                                          : 'Selesaikan survey awal',
                                                done: mainQuestId !== null,
                                            },
                                            {
                                                step: '02',
                                                title: isEn
                                                    ? 'Foundation & First Log'
                                                    : 'Fondasi & Jurnal Awal',
                                                hint:
                                                    progression.totalReports >= 1
                                                        ? isEn
                                                            ? `${progression.totalReports} journal entries logged`
                                                            : `${progression.totalReports} laporan tercatat`
                                                        : isEn
                                                          ? 'Log your first progress'
                                                          : 'Catat laporan pertama',
                                                done: progression.totalReports >= 1,
                                            },
                                            {
                                                step: '03',
                                                title: isEn
                                                    ? 'Consistent Quests & Docs'
                                                    : 'Konsistensi Misi & Progres',
                                                hint: isEn
                                                    ? '3+ quests or 3+ reports'
                                                    : 'Minimal 3 quest atau 3 laporan',
                                                done:
                                                    progression.totalCompletedQuests >= 3 ||
                                                    progression.totalReports >= 3,
                                            },
                                            {
                                                step: '04',
                                                title: isEn
                                                    ? 'Final Demo & Evaluation'
                                                    : 'Finalisasi & Evaluasi Akhir',
                                                hint: isEn
                                                    ? 'Reach Lv. 3 & 5+ reports'
                                                    : 'Capai Lv. 3 & 5+ laporan',
                                                done:
                                                    progression.level >= 3 &&
                                                    progression.totalReports >= 5,
                                            },
                                        ];
                                        const completedMilestones = milestones.filter(
                                            (m) => m.done,
                                        ).length;
                                        const activeClassRankTitle =
                                            progression.currentRank === 'S'
                                                ? classLine?.rankSName
                                                : progression.currentRank === 'A'
                                                  ? classLine?.rankAName
                                                  : progression.currentRank === 'B'
                                                    ? classLine?.rankBName
                                                    : classLine?.rankCName;

                                        return (
                                            <div className="mx-auto w-full max-w-[600px]">
                                                <div className="mb-2 text-center md:hidden pointer-events-none">
                                                    <p className="font-cinzel text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFF8F1] [text-shadow:0_2px_10px_rgba(0,0,0,0.98),0_0_4px_rgba(0,0,0,0.98),0_1px_2px_rgba(0,0,0,1)]">
                                                        {isRpg
                                                            ? isEn
                                                                ? `Status Charter · Lv. ${progression.level}`
                                                                : `Piagam Status · Lv. ${progression.level}`
                                                            : isEn
                                                              ? `Progress Summary · Lv. ${progression.level}`
                                                              : `Ringkasan Progres · Lv. ${progression.level}`}
                                                    </p>
                                                </div>

                                                <FantasyScrollPanel
                                                    compact
                                                    className="w-full"
                                                    bodyClassName="!px-[9.5%] sm:!px-[11.5%] !pt-[10%] !pb-[8%] !min-h-0"
                                                >
                                                    <div className="space-y-3.5 text-[#241108]">
                                                        {/* Profile Header + Level Stamp */}
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                                                                    {isRpg
                                                                        ? profile.divisionRpgTitle
                                                                        : divisionTitle}
                                                                </p>
                                                                <h2 className="mt-0.5 font-cinzel text-lg sm:text-xl font-bold uppercase tracking-[0.05em] text-[#1E0F08] leading-tight truncate">
                                                                    {profile.name}
                                                                </h2>
                                                                <p className="mt-0.5 text-[11.5px] text-[#5C3A24] truncate">
                                                                    {activeClassRankTitle ?? '-'}{' '}
                                                                    · Rank {progression.currentRank} ·{' '}
                                                                    {profile.guildName ??
                                                                        (isEn
                                                                            ? 'Unassigned Guild'
                                                                            : 'Belum Ada Guild')}
                                                                </p>
                                                            </div>

                                                            <div className="shrink-0 text-right border-l border-[#6E4A2E]/40 pl-3">
                                                                <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                                    {isEn ? 'Level' : 'Level'}
                                                                </p>
                                                                <p className="font-cinzel text-xl sm:text-2xl font-extrabold leading-none text-[#1E0F08]">
                                                                    {progression.level}
                                                                </p>
                                                                <p className="mt-0.5 font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#5C3A24]">
                                                                    Rank {progression.currentRank}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                                                        {/* EXP Progress Bar */}
                                                        <div className="space-y-1.5">
                                                            <div className="flex items-baseline justify-between gap-2">
                                                                <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                                                    {progression.isAtLevelCap
                                                                        ? isEn
                                                                            ? `Rank ${progression.currentRank} Level Cap (Lv. ${progression.level} MAX)`
                                                                            : `Batas Level Rank ${progression.currentRank} Penuh (Lv. ${progression.level})`
                                                                        : isEn
                                                                          ? `EXP to Level ${progression.level + 1}`
                                                                          : `EXP Menuju Level ${progression.level + 1}`}
                                                                </span>
                                                                <span className="font-cinzel text-[10.5px] font-bold text-[#241108]">
                                                                    {progression.currentLevelXp} /{' '}
                                                                    {progression.nextLevelXp} XP
                                                                </span>
                                                            </div>

                                                            <div
                                                                role="progressbar"
                                                                aria-valuenow={
                                                                    progression.progressPercent
                                                                }
                                                                aria-valuemin={0}
                                                                aria-valuemax={100}
                                                                className="h-2.5 w-full overflow-hidden rounded-[2px] border border-[#6E4A2E]/70 bg-[#3A2212]/15"
                                                            >
                                                                <div
                                                                    className="h-full bg-[#8A3A1B] border-r-2 border-[#E6B85C] transition-all duration-500"
                                                                    style={{
                                                                        width: `${Math.max(
                                                                            progression.progressPercent,
                                                                            progression.totalXp > 0
                                                                                ? 4
                                                                                : 0,
                                                                        )}%`,
                                                                    }}
                                                                />
                                                            </div>

                                                            {progression.canRankUp && progression.nextRank && (
                                                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#9E5E1A]/55 bg-[#C6862C]/[0.14] px-2.5 py-1.5">
                                                                    <span className="text-[10.5px] font-semibold text-[#3B1D0B]">
                                                                        {isEn
                                                                            ? 'Ascend class to unlock higher levels!'
                                                                            : `Naik ke ${getRankClassName(progression.nextRank)} untuk lanjut ke Lv. ${progression.level + 1}!`}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        disabled={rankingUp}
                                                                        onClick={handleTriggerRankUp}
                                                                        className="rounded-[2px] border border-[#7A2A15] bg-[#7A2A15] px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#FFF7E8] hover:bg-[#5E1F0F] disabled:opacity-60 cursor-pointer"
                                                                    >
                                                                        {rankingUp
                                                                            ? '...'
                                                                            : isEn
                                                                              ? `Ascend → Rank ${progression.nextRank}`
                                                                              : `Naik Class → Rank ${progression.nextRank}`}
                                                                    </button>
                                                                </div>
                                                            )}

                                                            <div className="grid grid-cols-3 divide-x divide-[#6E4A2E]/35 pt-1 text-center">
                                                                <div className="px-1">
                                                                    <p className="font-cinzel text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                                        {isEn
                                                                            ? 'Total EXP'
                                                                            : 'Total EXP'}
                                                                    </p>
                                                                    <p className="font-cinzel text-xs sm:text-sm font-bold text-[#1E0F08]">
                                                                        {progression.totalXp} XP
                                                                    </p>
                                                                </div>
                                                                <div className="px-1">
                                                                    <p className="font-cinzel text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                                        {isEn
                                                                            ? 'Quests Done'
                                                                            : 'Quest Tuntas'}
                                                                    </p>
                                                                    <p className="font-cinzel text-xs sm:text-sm font-bold text-[#1E0F08]">
                                                                        {
                                                                            progression.totalCompletedQuests
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <div className="px-1">
                                                                    <p className="font-cinzel text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                                        {isEn
                                                                            ? 'Journal Logs'
                                                                            : 'Laporan Jurnal'}
                                                                    </p>
                                                                    <p className="font-cinzel text-xs sm:text-sm font-bold text-[#1E0F08]">
                                                                        {progression.totalReports}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                                                        {/* Main Quest & Milestones */}
                                                        <div className="space-y-2.5">
                                                            <div className="flex items-baseline justify-between gap-2">
                                                                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                                                    {isEn
                                                                        ? 'Main Project Milestones'
                                                                        : 'Milestone Project Utama'}
                                                                </p>
                                                                <span className="font-cinzel text-[9.5px] font-bold text-[#5C3A24]">
                                                                    {completedMilestones}/
                                                                    {milestones.length}
                                                                </span>
                                                            </div>

                                                            {mainQuestId !== null ? (
                                                                <div>
                                                                    <p className="font-cinzel text-sm font-bold uppercase tracking-[0.04em] text-[#1E0F08] leading-snug">
                                                                        {mainQuestTitle ||
                                                                            activeMainQuest?.title}
                                                                    </p>
                                                                    {activeMainQuest && (
                                                                        <p className="text-[11px] italic text-[#5C3A24]">
                                                                            {activeMainQuest.title} ·{' '}
                                                                            {activeMainQuest.category}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <p className="text-[11.5px] italic text-[#5C3A24]">
                                                                        {isEn
                                                                            ? 'No Main Project sealed yet.'
                                                                            : 'Project utama belum ditentukan.'}
                                                                    </p>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setActiveTab('profile')
                                                                        }
                                                                        className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#7A351E] hover:underline cursor-pointer shrink-0"
                                                                    >
                                                                        {isEn
                                                                            ? 'Start Survey →'
                                                                            : 'Mulai Survey →'}
                                                                    </button>
                                                                </div>
                                                            )}

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-0.5">
                                                                {milestones.map((m) => (
                                                                    <div
                                                                        key={m.step}
                                                                        className="flex items-start gap-2"
                                                                    >
                                                                        <span
                                                                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] font-cinzel font-bold ${
                                                                                m.done
                                                                                    ? 'border-[#7A351E] bg-[#7A351E] text-[#FBF2DC]'
                                                                                    : 'border-[#6E4A2E]/65 text-[#6E4A2E]'
                                                                            }`}
                                                                        >
                                                                            {m.done ? (
                                                                                <Check className="h-2.5 w-2.5" />
                                                                            ) : (
                                                                                m.step.slice(-1)
                                                                            )}
                                                                        </span>
                                                                        <div className="min-w-0">
                                                                            <p
                                                                                className={`font-cinzel text-[10.5px] font-bold leading-snug ${
                                                                                    m.done
                                                                                        ? 'text-[#1E0F08]'
                                                                                        : 'text-[#4A2E1B]'
                                                                                }`}
                                                                            >
                                                                                {m.title}
                                                                            </p>
                                                                            <p className="text-[10.5px] leading-snug text-[#5C3A24]">
                                                                                {m.hint}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>

                                                        {(mentorFeedbacks.length > 0 || bossEvaluations.length > 0) && (
                                                            <>
                                                                <div className="h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />
                                                                <div className="space-y-3">
                                                                    {bossEvaluations.length > 0 && (
                                                                        <div className="space-y-1.5">
                                                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                                                                {isEn
                                                                                    ? 'Judgement Day Verdicts'
                                                                                    : 'Hasil Sidang Penilai Utama'}
                                                                            </p>
                                                                            {bossEvaluations.map((ev) => (
                                                                                <div
                                                                                    key={ev.id}
                                                                                    className={`rounded-[3px] border p-2.5 text-xs ${
                                                                                        ev.decision === 'golden_ticket'
                                                                                            ? 'border-[#C6862C] bg-[#F5DCA0]/45'
                                                                                            : 'border-[#6E4A2E]/30 bg-[#5A3218]/[0.05]'
                                                                                    }`}
                                                                                >
                                                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                        <span className="font-cinzel font-bold text-[#6E2511]">
                                                                                            {ev.stageLabel} · {ev.decisionLabel}
                                                                                        </span>
                                                                                        <span className="font-cinzel text-[11px] font-bold text-[#24130A]">
                                                                                            {isEn ? 'Score' : 'Skor'}: {ev.totalScore}
                                                                                        </span>
                                                                                    </div>
                                                                                    <p className="mt-0.5 text-[10.5px] text-[#5C3A24]">
                                                                                        Project {ev.scoreProject} · UI/UX {ev.scoreUiux} ·{' '}
                                                                                        {isEn ? 'Presentation' : 'Presentasi'} {ev.scorePresentation}
                                                                                    </p>
                                                                                    {ev.notes && (
                                                                                        <p className="mt-1 text-[11px] text-[#24130A]">
                                                                                            “{ev.notes}” — {ev.evaluatorName}
                                                                                        </p>
                                                                                    )}
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}

                                                                    {mentorFeedbacks.length > 0 && (
                                                                        <div className="space-y-1.5">
                                                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                                                                {isEn ? 'Mentor Guidance Notes' : 'Catatan Arahan Mentor'}
                                                                            </p>
                                                                            {mentorFeedbacks.slice(0, 3).map((fb) => (
                                                                                <div
                                                                                    key={fb.id}
                                                                                    className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.04] px-2.5 py-2 text-[11px]"
                                                                                >
                                                                                    <div className="flex justify-between text-[10px] font-semibold text-[#5C3A24]">
                                                                                        <span>{fb.trainerName}</span>
                                                                                        <span>{fb.createdAt}</span>
                                                                                    </div>
                                                                                    <p className="mt-0.5 text-[#24130A]">{fb.message}</p>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </FantasyScrollPanel>
                                            </div>
                                        );
                                    })()}
                                </section>
                            ) : (
                            <div
                                key={`stage-${activeTab}`}
                                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-center traveler-tab-enter"
                            >
                                {/* Left Column: Class Card Display */}
                                <div className="lg:col-span-4 flex flex-col items-center">
                                    <div className="w-full max-w-[290px] rounded-[6px] border-2 border-[#C89448]/75 bg-[#1B110B]/92 p-3 shadow-[0_22px_44px_rgba(6,3,1,0.82)]">
                                        <div className="aspect-[3/4] w-full overflow-hidden rounded-[3px] border border-[#5B3A21]">
                                            <img
                                                src={`/landing/cards/full/${classLine?.slug ?? 'unknown'}.webp`}
                                                alt={classLine?.rankCName ?? 'Traveler Class'}
                                                className="h-full w-full object-cover"
                                                draggable={false}
                                            />
                                        </div>
                                        <div className="mt-3 text-center">
                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9A85A]">
                                                {isRpg ? profile.divisionRpgTitle : divisionTitle}
                                            </p>
                                            <h2 className="mt-0.5 font-cinzel text-lg font-bold uppercase tracking-[0.08em] text-[#FFF8F1]">
                                                {(progression.currentRank === 'S'
                                                    ? classLine?.rankSName
                                                    : progression.currentRank === 'A'
                                                      ? classLine?.rankAName
                                                      : progression.currentRank === 'B'
                                                        ? classLine?.rankBName
                                                        : classLine?.rankCName) ?? '-'}
                                            </h2>
                                            <p className="mt-0.5 font-sans text-xs text-[#D9C7B0]/90">
                                                {profile.name}
                                            </p>
                                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-[2px] border border-[#D4A15A]/50 bg-[#2C1B12] px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                                <Award className="h-3 w-3" />
                                                <span>Rank {progression.currentRank}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Parchment Student Profile & Progress Hub */}
                                <div className="lg:col-span-8">
                                    <FantasyScrollPanel
                                        compact
                                        rolled={scrollRolled}
                                        className="w-full"
                                        bodyClassName="!px-[8.5%] sm:!px-[10.5%] !pt-[9.5%] !pb-[8%] !min-h-0"
                                    >
                                        {(() => {
                                            const activeRankTitle =
                                                progression.currentRank === 'S'
                                                    ? classLine?.rankSName
                                                    : progression.currentRank === 'A'
                                                      ? classLine?.rankAName
                                                      : progression.currentRank === 'B'
                                                        ? classLine?.rankBName
                                                        : classLine?.rankCName;
                                            const classMilestones = [
                                                {
                                                    step: '01',
                                                    title: isEn ? 'Main Quest Calibration' : 'Kalibrasi Proyek Utama',
                                                    hint:
                                                        mainQuestId !== null
                                                            ? isEn
                                                                ? 'Theme sealed'
                                                                : 'Tema disegel'
                                                            : isEn
                                                              ? 'Finish initial survey'
                                                              : 'Selesaikan survey awal',
                                                    done: mainQuestId !== null,
                                                },
                                                {
                                                    step: '02',
                                                    title: isEn ? 'First Progress Log' : 'Jurnal Awal',
                                                    hint:
                                                        progression.totalReports >= 1
                                                            ? isEn
                                                                ? `${progression.totalReports} reports`
                                                                : `${progression.totalReports} laporan`
                                                            : isEn
                                                              ? 'Log first report'
                                                              : 'Catat laporan pertama',
                                                    done: progression.totalReports >= 1,
                                                },
                                                {
                                                    step: '03',
                                                    title: isEn ? 'Quest Consistency' : 'Konsistensi Misi',
                                                    hint: isEn ? '3+ quests or reports' : 'Min. 3 quest / laporan',
                                                    done:
                                                        progression.totalCompletedQuests >= 3 ||
                                                        progression.totalReports >= 3,
                                                },
                                                {
                                                    step: '04',
                                                    title: isEn ? 'Final Evaluation' : 'Evaluasi Akhir',
                                                    hint: isEn ? 'Lv. 3 & 5+ reports' : 'Lv. 3 & 5+ laporan',
                                                    done:
                                                        progression.level >= 3 &&
                                                        progression.totalReports >= 5,
                                                },
                                            ];
                                            const xpPct = Math.max(0, Math.min(100, progression.progressPercent));
                                            const subTabs: Array<{
                                                key: 'overview' | 'lineage' | 'account';
                                                label: string;
                                            }> = [
                                                { key: 'overview', label: isEn ? 'Profile & XP' : 'Profil & XP' },
                                                { key: 'lineage', label: isEn ? 'Evolution' : 'Evolusi & Milestone' },
                                                { key: 'account', label: isEn ? 'Account' : 'Akun' },
                                            ];

                                            return (
                                                <div className="space-y-3.5 text-[#241108]">
                                                    {/* Sub-tabs inside parchment */}
                                                    <div className="flex flex-wrap gap-1.5 border-b border-[#6E4A2E]/35 pb-2.5">
                                                        {subTabs.map((t) => {
                                                            const active = classSubTab === t.key;
                                                            return (
                                                                <button
                                                                    key={t.key}
                                                                    type="button"
                                                                    onClick={() => handleSwitchClassSubTab(t.key)}
                                                                    className={`scroll-subtab-btn rounded-[3px] border px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] cursor-pointer ${
                                                                        active
                                                                            ? 'border-[#7A2A15] bg-[#7A2A15] text-[#FFF7E8]'
                                                                            : 'border-[#5A3418]/35 bg-[#5A3418]/[0.05] text-[#3F2414] hover:bg-[#5A3418]/[0.12]'
                                                                    }`}
                                                                >
                                                                    {t.label}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>

                                                    {/* Fixed-height inner container so scroll parchment stays consistent size across subtabs */}
                                                    <div className="h-[345px] sm:h-[365px] overflow-y-auto pr-1">
                                                    {classSubTab === 'overview' && (
                                                        <div key="subtab-overview" className="parchment-unroll space-y-3.5">
                                                            <div>
                                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                                    {isRpg
                                                                        ? isEn
                                                                            ? 'Traveler Identity'
                                                                            : 'Identitas Petualang'
                                                                        : isEn
                                                                          ? 'Student Profile'
                                                                          : 'Profil Siswa'}
                                                                </p>
                                                                <h2 className="mt-0.5 font-cinzel text-lg sm:text-xl font-bold uppercase tracking-[0.05em] text-[#1E0F08] leading-tight break-words">
                                                                    {profile.name}
                                                                </h2>
                                                                <p className="mt-0.5 font-sans text-[11.5px] text-[#5C3A24] break-all">
                                                                    {profile.email}
                                                                </p>
                                                            </div>

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                <div className="min-w-0 scroll-card-lift rounded-[4px] border border-[#5A3418]/30 bg-[#5A3418]/[0.04] px-3 py-2">
                                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                        {isEn ? 'School / Guild' : 'Sekolah / Guild'}
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs font-semibold text-[#1E0F08] break-words">
                                                                        {profile.guildName ?? (isEn ? 'Unassigned' : 'Belum ditentukan')}
                                                                    </p>
                                                                    {(profile.guildCode || profile.guildCity) && (
                                                                        <p className="text-[10.5px] text-[#5C3A24]">
                                                                            {[profile.guildCode, profile.guildCity].filter(Boolean).join(' · ')}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0 scroll-card-lift rounded-[4px] border border-[#5A3418]/30 bg-[#5A3418]/[0.04] px-3 py-2">
                                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                        {isEn ? 'Period' : 'Periode PKL'}
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs font-semibold text-[#1E0F08] break-words">
                                                                        {profile.periodName ?? (isEn ? 'Unassigned' : 'Belum ditentukan')}
                                                                    </p>
                                                                    {profile.periodDuration && (
                                                                        <p className="text-[10.5px] text-[#5C3A24]">
                                                                            {profile.periodDuration}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0 scroll-card-lift rounded-[4px] border border-[#5A3418]/30 bg-[#5A3418]/[0.04] px-3 py-2">
                                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                        {isEn ? 'Division' : 'Divisi'}
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs font-semibold text-[#1E0F08] break-words">
                                                                        {isRpg ? profile.divisionRpgTitle : divisionTitle}
                                                                    </p>
                                                                </div>
                                                                <div className="min-w-0 scroll-card-lift rounded-[4px] border border-[#5A3418]/30 bg-[#5A3418]/[0.04] px-3 py-2">
                                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                        {isEn ? 'Active Class' : 'Class Aktif'}
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs font-semibold text-[#1E0F08] break-words">
                                                                        {activeRankTitle ?? '-'} · Rank {progression.currentRank}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {/* XP Bar & Stats */}
                                                            <div className="rounded-[4px] border border-[#5A3418]/35 bg-[#5A3418]/[0.07] px-3 py-2.5 space-y-2">
                                                                <div className="flex items-baseline justify-between gap-2">
                                                                    <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                        Lv. {progression.level}
                                                                        {progression.levelCap ? `/${progression.levelCap}` : ''} · {xpPct}%
                                                                        {progression.isAtLevelCap ? ' MAX' : ''}
                                                                    </span>
                                                                    <span className="font-cinzel text-[10px] font-bold text-[#241108]">
                                                                        {progression.currentLevelXp} / {progression.nextLevelXp} XP
                                                                    </span>
                                                                </div>
                                                                <div className="h-2.5 w-full overflow-hidden rounded-[2px] border border-[#6E4728]/55 bg-[#2A170D]/20">
                                                                    <div
                                                                        key={`xp-${classSubTab}-${xpPct}`}
                                                                        className="xp-bar-fill h-full bg-[#8B2C16]"
                                                                        style={{ width: `${xpPct}%` }}
                                                                    />
                                                                </div>
                                                                {progression.canRankUp && progression.nextRank && (
                                                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#9E5E1A]/55 bg-[#C6862C]/[0.18] px-2.5 py-1.5">
                                                                        <span className="text-[10.5px] font-semibold text-[#3B1D0B]">
                                                                            {isEn
                                                                                ? 'EXP Full! Ascend class to unlock next levels.'
                                                                                : `EXP Penuh! Naik Class ke ${getRankClassName(progression.nextRank)} untuk lanjut level.`}
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            disabled={rankingUp}
                                                                            onClick={handleTriggerRankUp}
                                                                            className="rounded-[2px] border border-[#7A2A15] bg-[#7A2A15] px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#FFF7E8] hover:bg-[#5E1F0F] disabled:opacity-60 cursor-pointer"
                                                                        >
                                                                            {rankingUp
                                                                                ? '...'
                                                                                : isEn
                                                                                  ? `Ascend → Rank ${progression.nextRank}`
                                                                                  : `Naik Class → Rank ${progression.nextRank}`}
                                                                        </button>
                                                                    </div>
                                                                )}
                                                                <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                                                                    <div>
                                                                        <p className="font-cinzel text-xs font-extrabold text-[#1E0F08]">
                                                                            {progression.totalXp}
                                                                        </p>
                                                                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5C3A24]">
                                                                            Total XP
                                                                        </p>
                                                                    </div>
                                                                    <div className="border-x border-[#6E4728]/30">
                                                                        <p className="font-cinzel text-xs font-extrabold text-[#1E0F08]">
                                                                            {progression.totalCompletedQuests}
                                                                        </p>
                                                                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5C3A24]">
                                                                            Quest
                                                                        </p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-cinzel text-xs font-extrabold text-[#1E0F08]">
                                                                            {progression.totalReports}
                                                                        </p>
                                                                        <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5C3A24]">
                                                                            {isEn ? 'Reports' : 'Laporan'}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {classSubTab === 'lineage' && classLine && (
                                                        <div key="subtab-lineage" className="parchment-unroll space-y-3.5">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div>
                                                                    <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                                        {isRpg ? 'Pohon Evolusi Class' : 'Jenjang Kompetensi'}
                                                                    </p>
                                                                    <h2 className="mt-0.5 font-cinzel text-lg sm:text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                                        {classLine.rankCName} Lineage
                                                                    </h2>
                                                                </div>
                                                                {progression.canRankUp && progression.nextRank && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={rankingUp}
                                                                        onClick={handleTriggerRankUp}
                                                                        className="shrink-0 scroll-subtab-btn rounded-[3px] border border-[#7A2A15] bg-[#7A2A15] px-2.5 py-1 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#FFF7E8] hover:bg-[#5E1F0F] disabled:opacity-60 cursor-pointer"
                                                                    >
                                                                        {rankingUp
                                                                            ? '...'
                                                                            : isEn
                                                                              ? `Ascend → Rank ${progression.nextRank}`
                                                                              : `Naik Class → Rank ${progression.nextRank}`}
                                                                    </button>
                                                                )}
                                                            </div>

                                                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                                                                {(['C', 'B', 'A', 'S'] as const).map((rankCode) => {
                                                                    const rankName =
                                                                        rankCode === 'S'
                                                                            ? classLine.rankSName
                                                                            : rankCode === 'A'
                                                                              ? classLine.rankAName
                                                                              : rankCode === 'B'
                                                                                ? classLine.rankBName
                                                                                : classLine.rankCName;
                                                                    const rankIndex = ['C', 'B', 'A', 'S'].indexOf(rankCode);
                                                                    const currentIndex = ['C', 'B', 'A', 'S'].indexOf(progression.currentRank);
                                                                    const isActiveRank = rankIndex === currentIndex;
                                                                    const isUnlocked = rankIndex < currentIndex;

                                                                    return (
                                                                        <div
                                                                            key={rankCode}
                                                                            className={`min-w-0 overflow-hidden scroll-card-lift rounded-[4px] border px-2.5 py-2.5 text-center ${
                                                                                isActiveRank
                                                                                    ? 'border-[#8B2C16]/80 bg-[#8B2C16]/[0.14] ring-1 ring-[#C6862C]/70'
                                                                                    : isUnlocked
                                                                                      ? 'border-[#5A3418]/45 bg-[#5A3418]/[0.09]'
                                                                                      : 'border-[#5A3418]/30 bg-transparent opacity-75'
                                                                            }`}
                                                                        >
                                                                            <span className="block whitespace-nowrap font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                                                Rank {rankCode}
                                                                            </span>
                                                                            <p className="mt-1 break-words font-cinzel text-[12.5px] sm:text-sm font-bold leading-tight text-[#241108]">
                                                                                {rankName}
                                                                            </p>
                                                                            <span className="mt-1 inline-block font-sans text-[10px] font-semibold text-[#54321D]">
                                                                                {isActiveRank
                                                                                    ? isEn
                                                                                        ? 'Active'
                                                                                        : 'Aktif'
                                                                                    : isUnlocked
                                                                                      ? isEn
                                                                                          ? 'Cleared'
                                                                                          : 'Terlewati'
                                                                                      : isEn
                                                                                        ? 'Locked'
                                                                                        : 'Terkunci'}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>

                                                            <div className="space-y-1.5 pt-1">
                                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                                    {isEn ? 'Progress Milestones' : 'Milestone Progres'}
                                                                </p>
                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                    {classMilestones.map((m) => (
                                                                        <div
                                                                            key={m.step}
                                                                            className={`scroll-card-lift flex items-start gap-2 rounded-[4px] border px-2.5 py-2 ${
                                                                                m.done
                                                                                    ? 'border-[#2E5E3E]/45 bg-[#2E5E3E]/[0.12]'
                                                                                    : 'border-[#5A3418]/30 bg-transparent'
                                                                            }`}
                                                                        >
                                                                            <span
                                                                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border text-[9px] font-bold ${
                                                                                    m.done
                                                                                        ? 'border-[#2E5E3E] bg-[#2E5E3E] text-[#FFFDF8]'
                                                                                        : 'border-[#6E4728]/50 text-[#6E4728]'
                                                                                }`}
                                                                            >
                                                                                {m.done ? <Check className="h-2.5 w-2.5" /> : m.step}
                                                                            </span>
                                                                            <div className="min-w-0">
                                                                                <p className="text-[11px] font-bold leading-tight text-[#1E0F08]">
                                                                                    {m.title}
                                                                                </p>
                                                                                <p className="text-[10px] leading-tight text-[#5C3A24]">
                                                                                    {m.hint}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {classSubTab === 'account' && (
                                                        <div key="subtab-account" className="parchment-unroll space-y-3.5">
                                                            {accountMessage && (
                                                                <div className="rounded-[3px] border border-[#2E5E3E]/45 bg-[#2E5E3E]/[0.12] px-3 py-1.5 text-[11px] font-semibold text-[#1E442A]">
                                                                    {accountMessage}
                                                                </div>
                                                            )}

                                                            {/* Ganti Nama / Username */}
                                                            <form
                                                                onSubmit={(e) => {
                                                                    e.preventDefault();
                                                                    setAccountMessage(null);
                                                                    nameForm.patch('/profile/name', {
                                                                        preserveScroll: true,
                                                                        onSuccess: () => {
                                                                            setAccountMessage(
                                                                                isEn
                                                                                    ? 'Name updated successfully.'
                                                                                    : 'Nama berhasil diperbarui.',
                                                                            );
                                                                        },
                                                                    });
                                                                }}
                                                                className="space-y-2 border-b border-[#5A3418]/30 pb-3.5"
                                                            >
                                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                                    {isEn ? 'Change Display Name' : 'Ganti Nama / Username'}
                                                                </p>
                                                                <input
                                                                    type="text"
                                                                    value={nameForm.data.name}
                                                                    onChange={(e) => nameForm.setData('name', e.target.value)}
                                                                    placeholder={isEn ? 'Your full name' : 'Nama lengkap'}
                                                                    className="w-full rounded-none border-0 border-b border-[#5A3418]/50 bg-[#5A3418]/[0.04] px-2 py-1.5 text-xs text-[#1E0F08] placeholder:text-[#6E4A2E]/65 focus:border-[#8B2C16] focus:outline-none"
                                                                />
                                                                {nameForm.errors.name && (
                                                                    <p className="text-[10.5px] font-medium text-[#8B2C16]">
                                                                        {nameForm.errors.name}
                                                                    </p>
                                                                )}
                                                                <button
                                                                    type="submit"
                                                                    disabled={nameForm.processing}
                                                                    className="rounded-[3px] border border-[#7A2A15] bg-[#7A2A15] px-3 py-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF7E8] hover:bg-[#5E1F0F] disabled:opacity-60 cursor-pointer"
                                                                >
                                                                    {nameForm.processing
                                                                        ? isEn
                                                                            ? 'Saving...'
                                                                            : 'Menyimpan...'
                                                                        : isEn
                                                                          ? 'Save Name'
                                                                          : 'Simpan Nama'}
                                                                </button>
                                                            </form>

                                                            {/* Ganti Password */}
                                                            <form
                                                                onSubmit={(e) => {
                                                                    e.preventDefault();
                                                                    setAccountMessage(null);
                                                                    passwordForm.put('/profile/password', {
                                                                        preserveScroll: true,
                                                                        onSuccess: () => {
                                                                            passwordForm.reset();
                                                                            setAccountMessage(
                                                                                isEn
                                                                                    ? 'Password updated successfully.'
                                                                                    : 'Kata sandi berhasil diperbarui.',
                                                                            );
                                                                        },
                                                                    });
                                                                }}
                                                                className="space-y-2 pt-0.5"
                                                            >
                                                                <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                                    {isEn ? 'Change Password' : 'Ganti Password'}
                                                                </p>
                                                                <input
                                                                    type="password"
                                                                    value={passwordForm.data.current_password}
                                                                    onChange={(e) =>
                                                                        passwordForm.setData('current_password', e.target.value)
                                                                    }
                                                                    placeholder={isEn ? 'Current password' : 'Password lama'}
                                                                    className="w-full rounded-none border-0 border-b border-[#5A3418]/50 bg-[#5A3418]/[0.04] px-2 py-1.5 text-xs text-[#1E0F08] placeholder:text-[#6E4A2E]/65 focus:border-[#8B2C16] focus:outline-none"
                                                                />
                                                                {passwordForm.errors.current_password && (
                                                                    <p className="text-[10.5px] font-medium text-[#8B2C16]">
                                                                        {passwordForm.errors.current_password}
                                                                    </p>
                                                                )}
                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                    <input
                                                                        type="password"
                                                                        value={passwordForm.data.password}
                                                                        onChange={(e) =>
                                                                            passwordForm.setData('password', e.target.value)
                                                                        }
                                                                        placeholder={isEn ? 'New password (min 6)' : 'Password baru (min 6)'}
                                                                        className="w-full rounded-none border-0 border-b border-[#5A3418]/50 bg-[#5A3418]/[0.04] px-2 py-1.5 text-xs text-[#1E0F08] placeholder:text-[#6E4A2E]/65 focus:border-[#8B2C16] focus:outline-none"
                                                                    />
                                                                    <input
                                                                        type="password"
                                                                        value={passwordForm.data.password_confirmation}
                                                                        onChange={(e) =>
                                                                            passwordForm.setData(
                                                                                'password_confirmation',
                                                                                e.target.value,
                                                                            )
                                                                        }
                                                                        placeholder={isEn ? 'Confirm password' : 'Ulangi password baru'}
                                                                        className="w-full rounded-none border-0 border-b border-[#5A3418]/50 bg-[#5A3418]/[0.04] px-2 py-1.5 text-xs text-[#1E0F08] placeholder:text-[#6E4A2E]/65 focus:border-[#8B2C16] focus:outline-none"
                                                                    />
                                                                </div>
                                                                {passwordForm.errors.password && (
                                                                    <p className="text-[10.5px] font-medium text-[#8B2C16]">
                                                                        {passwordForm.errors.password}
                                                                    </p>
                                                                )}
                                                                <button
                                                                    type="submit"
                                                                    disabled={passwordForm.processing}
                                                                    className="rounded-[3px] border border-[#7A2A15] bg-[#7A2A15] px-3 py-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF7E8] hover:bg-[#5E1F0F] disabled:opacity-60 cursor-pointer"
                                                                >
                                                                    {passwordForm.processing
                                                                        ? isEn
                                                                            ? 'Updating...'
                                                                            : 'Memperbarui...'
                                                                        : isEn
                                                                          ? 'Update Password'
                                                                          : 'Ganti Password'}
                                                                </button>
                                                            </form>
                                                        </div>
                                                    )}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </FantasyScrollPanel>
                                </div>
                            </div>
                            )}
                        </main>
                    </div>
                )}

                {/* ====================================================================
                    VIEW 1: FULL-SCREEN 100dvh TRAVELER ROOM (12-Layer Parallax)
                   ==================================================================== */}
                {showRoomLayer && (
                    <section
                        aria-label={isEn ? "Traveler's Quarters" : 'Kamar Petualang'}
                        className={`landing-theme ${roomLayerMotionClass} min-h-[540px] w-full overflow-hidden bg-[#190F0A] ${
                            isNight ? 'landing-night' : ''
                        }`}
                    >
                        {/* 16:9 Stage with 1.055x overscan so parallax never exposes edges */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video min-h-full min-w-full scale-[1.055] overflow-hidden select-none">
                            {/* LAYER 0: 7-Layer Outdoor Sunset / Night Vista framed to show upper valley + distant S-curve road */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute overflow-hidden"
                                style={{
                                    left: '30%',
                                    top: '9%',
                                    width: '40%',
                                    height: '61%',
                                }}
                            >
                                {OUTDOOR_VISTA_LAYERS.map((layer, idx) => (
                                    <div
                                        key={layer.key}
                                        ref={(el) => {
                                            vistaRefs.current[idx] = el;
                                        }}
                                        className="absolute -inset-[6%] will-change-transform"
                                    >
                                        <img
                                            src={layer.src}
                                            alt=""
                                            loading="eager"
                                            decoding="async"
                                            draggable={false}
                                            className={`block h-full w-full object-cover object-center ${layer.filterClass ?? ''}`}
                                        />
                                    </div>
                                ))}

                                {/* Night Sky Multiply Wash, Stars & Crescent Moon inside arched window */}
                                <div
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-700 ${
                                        isNight ? 'opacity-100' : 'opacity-0'
                                    }`}
                                >
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background:
                                                'linear-gradient(to bottom, rgba(10, 14, 34, 0.62) 0%, rgba(14, 18, 42, 0.38) 52%, rgba(8, 10, 24, 0.45) 100%)',
                                            mixBlendMode: 'multiply',
                                        }}
                                    />
                                    <div className="absolute inset-x-0 top-[10%] h-[44%]">
                                        {NIGHT_STARS.slice(0, 16).map((star, idx) => (
                                            <span
                                                key={idx}
                                                className="hero-night-star absolute rounded-full bg-[#FFF8E4]"
                                                style={{
                                                    left: star.left,
                                                    top: star.top,
                                                    width: `${star.size}px`,
                                                    height: `${star.size}px`,
                                                    animationDuration: star.dur,
                                                    animationDelay: star.delay,
                                                }}
                                            />
                                        ))}
                                        <span
                                            className="absolute left-[46%] top-[16%] h-6 w-6 rounded-full"
                                            style={{
                                                boxShadow: 'inset -6px -2px 0 0 #F9EAC3',
                                                filter: 'drop-shadow(0 0 10px rgba(246,227,176,0.65))',
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* LAYER 1: Stone & Wood Room Wall with transparent arched window cutout */}
                            <div
                                ref={wallRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[8] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-wall.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 2: Static Wall Props (Quest Board, Candle, Bookshelf & Cloak) + Interactive 3D Shutters */}
                            <div
                                ref={wallPropsRef}
                                className="pointer-events-none absolute -inset-[3%] z-[12] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-wall-props-static.webp"
                                    alt=""
                                    aria-hidden="true"
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />

                                {/* Left Wooden Shutter Leaf (3D swing inward to close) */}
                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={!isWindowOpen}
                                    aria-label={shutterLabel}
                                    title={shutterLabel}
                                    onClick={toggleWindowShutters}
                                    onKeyDown={handleShutterKeyDown}
                                    className="group pointer-events-auto absolute z-[29] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A85A]"
                                    style={{
                                        left: '22.86%',
                                        top: '10.45%',
                                        width: '13.33%',
                                        height: '54.21%',
                                        perspective: '1200px',
                                    }}
                                >
                                    <img
                                        src="/landing/traveler-room/room-shutter-left.webp"
                                        alt=""
                                        loading="eager"
                                        decoding="async"
                                        draggable={false}
                                        className="block h-full w-full select-none transition-all duration-[820ms] ease-[cubic-bezier(0.32,0.08,0.24,1)] motion-reduce:transition-none group-hover:brightness-110"
                                        style={{
                                            transformOrigin: 'right center',
                                            transform: isWindowOpen
                                                ? 'rotateY(0deg) scaleX(1)'
                                                : 'rotateY(180deg) scaleX(1.04)',
                                            filter: isWindowOpen
                                                ? isNight
                                                    ? 'brightness(0.74)'
                                                    : 'brightness(1)'
                                                : isNight
                                                  ? 'brightness(0.58)'
                                                  : 'brightness(0.78)',
                                        }}
                                    />
                                </div>

                                {/* Right Wooden Shutter Leaf (3D swing inward to close) */}
                                <div
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={!isWindowOpen}
                                    aria-label={shutterLabel}
                                    title={shutterLabel}
                                    onClick={toggleWindowShutters}
                                    onKeyDown={handleShutterKeyDown}
                                    className="group pointer-events-auto absolute z-[29] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A85A]"
                                    style={{
                                        left: '63.54%',
                                        top: '10.45%',
                                        width: '13.23%',
                                        height: '54.30%',
                                        perspective: '1200px',
                                    }}
                                >
                                    <img
                                        src="/landing/traveler-room/room-shutter-right.webp"
                                        alt=""
                                        loading="eager"
                                        decoding="async"
                                        draggable={false}
                                        className="block h-full w-full select-none transition-all duration-[820ms] ease-[cubic-bezier(0.32,0.08,0.24,1)] motion-reduce:transition-none group-hover:brightness-110"
                                        style={{
                                            transformOrigin: 'left center',
                                            transform: isWindowOpen
                                                ? 'rotateY(0deg) scaleX(1)'
                                                : 'rotateY(-180deg) scaleX(1.04)',
                                            filter: isWindowOpen
                                                ? isNight
                                                    ? 'brightness(0.74)'
                                                    : 'brightness(1)'
                                                : isNight
                                                  ? 'brightness(0.58)'
                                                  : 'brightness(0.78)',
                                        }}
                                    />
                                </div>

                                {/* Closed-Window Click Target so clicking anywhere on closed shutters reopens them */}
                                {!isWindowOpen && (
                                    <button
                                        type="button"
                                        onClick={toggleWindowShutters}
                                        aria-label={shutterLabel}
                                        title={shutterLabel}
                                        className="pointer-events-auto absolute z-[30] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A85A] rounded-[4px]"
                                        style={{
                                            left: '36%',
                                            top: '12%',
                                            width: '28%',
                                            height: '52%',
                                        }}
                                    />
                                )}
                            </div>

                            {/* LAYER 3: Wooden Desk */}
                            <div
                                ref={deskRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[16] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-desk.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 4: Traveler Leather Backpack */}
                            <div
                                ref={backpackRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[19] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-backpack.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* LAYER 5: Desk Props (Open Journal + Quill, Rolled Scroll + Glowing Lantern) */}
                            <div
                                ref={deskPropsRef}
                                aria-hidden="true"
                                className="pointer-events-none absolute -inset-[3%] z-[22] will-change-transform"
                            >
                                <img
                                    src="/landing/traveler-room/room-desk-props.webp"
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    draggable={false}
                                    className={`block h-full w-full object-cover ${
                                        isNight ? 'study-room-night' : 'study-room-day'
                                    }`}
                                />
                            </div>

                            {/* Warm Flickering Candle & Lantern Glows (matching Super Admin Study Room) */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 z-[24]"
                            >
                                {ROOM_CANDLE_FLAMES.map((flame, idx) => (
                                    <div
                                        key={idx}
                                        className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                                        style={{
                                            left: `${flame.x}%`,
                                            top: `${flame.y}%`,
                                            width: flame.size,
                                        }}
                                    >
                                        <div
                                            className="tavern-lantern-glow h-full w-full rounded-full mix-blend-screen transition-opacity duration-700"
                                            style={{
                                                opacity:
                                                    isNight || !isWindowOpen
                                                        ? Math.min(0.96, flame.alpha + 0.34)
                                                        : flame.alpha,
                                                animationDuration: flame.dur,
                                                animationDelay: flame.delay,
                                                background:
                                                    'radial-gradient(circle, rgba(255, 224, 150, 0.78) 0%, rgba(226, 138, 62, 0.38) 36%, rgba(212, 148, 72, 0.12) 60%, transparent 76%)',
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Cozy warm interior darkening when window shutters are closed */}
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 z-[23] transition-opacity duration-700 ${
                                    isWindowOpen ? 'opacity-0' : 'opacity-100'
                                }`}
                                style={{
                                    background: isNight
                                        ? 'radial-gradient(circle at 20% 28%, rgba(28, 15, 8, 0.14) 0%, rgba(10, 5, 3, 0.48) 70%)'
                                        : 'radial-gradient(circle at 20% 28%, rgba(30, 16, 8, 0.16) 0%, rgba(12, 7, 4, 0.44) 72%)',
                                }}
                            />

                            {/* Floating Ambient Golden Fireflies / Dust Motes */}
                            <div className="pointer-events-none absolute inset-0 z-[25]">
                                <Fireflies />
                            </div>

                            {/* Interactive Diegetic Object Hotspots */}
                            {ROOM_OBJECT_HOTSPOTS.map((spot) => {
                                const tab = tabs.find((t) => t.key === spot.tabKey);
                                return (
                                    <button
                                        key={spot.id}
                                        type="button"
                                        onMouseEnter={() => setHoveredSpotId(spot.id)}
                                        onMouseLeave={() =>
                                            setHoveredSpotId((prev) =>
                                                prev === spot.id ? null : prev,
                                            )
                                        }
                                        onFocus={() => setHoveredSpotId(spot.id)}
                                        onBlur={() =>
                                            setHoveredSpotId((prev) =>
                                                prev === spot.id ? null : prev,
                                            )
                                        }
                                        onClick={() => enterDesk(spot.tabKey)}
                                        aria-label={`${tab?.label ?? spot.tabKey} — ${resolveSpotHint(spot)}`}
                                        style={{
                                            left: spot.left,
                                            top: spot.top,
                                            width: spot.width,
                                            height: spot.height,
                                        }}
                                        className="absolute z-[28] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0BE6E] rounded-[4px]"
                                    />
                                );
                            })}

                            {/* Hall-Style Dynamic Spotlight Overlay when hovering an object */}
                            <div
                                aria-hidden="true"
                                className={`pointer-events-none absolute inset-0 z-[26] transition-opacity duration-300 ${
                                    hoveredSpot ? 'opacity-100' : 'opacity-0'
                                }`}
                                style={
                                    hoveredSpot
                                        ? {
                                              background: `radial-gradient(ellipse 22% 32% at ${hoveredSpot.spotX} ${hoveredSpot.spotY}, rgba(255, 224, 148, 0.16) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.48) 88%)`,
                                          }
                                        : undefined
                                }
                            />
                        </div>

                        {/* Top & bottom scrims */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 z-[28] h-24"
                            style={{
                                background:
                                    'linear-gradient(to bottom, rgba(16, 9, 6, 0.72) 0%, rgba(16, 9, 6, 0.34) 55%, transparent 100%)',
                            }}
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 z-[28] h-24"
                            style={{
                                background:
                                    'linear-gradient(to top, rgba(18, 10, 6, 0.62) 0%, rgba(18, 10, 6, 0.24) 55%, transparent 100%)',
                            }}
                        />

                        {/* Top Floating Bar matching Admin Study Room */}
                        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-1.5 sm:gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.82)] to-transparent">
                            <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 min-w-0">
                                <a
                                    href="/"
                                    onClick={navigateToGate}
                                    aria-label="CyberTavern"
                                    className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                                >
                                    <BrandLogo variant="rpg" />
                                </a>
                            </div>

                            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 md:gap-6 lg:gap-8 shrink-0">
                                <nav
                                    aria-label={
                                        isEn
                                            ? 'Choose Traveler Room Section'
                                            : 'Pilih Menu Kamar Traveler'
                                    }
                                    className="hidden lg:flex items-center lg:gap-6 xl:gap-8"
                                >
                                    {tabs.map((tab) => (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => enterDesk(tab.key)}
                                            className="font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFF8F1]/85 hover:text-[#F6E3B0] transition-colors cursor-pointer whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.8)]"
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>

                                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                                    {renderUtilityButtons()}
                                </div>
                            </div>
                        </div>

                        {/* Unboxed RPG Hover Title right below CYBERTAVERN logo (matching Admin & /enter) */}
                        <div
                            aria-live="polite"
                            className={`pointer-events-none fixed top-[70px] sm:top-[76px] left-4 sm:left-6 md:left-12 z-30 transition-all duration-200 ${
                                hoveredSpot && hoveredTabItem
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 -translate-y-1'
                            }`}
                        >
                            {hoveredSpot && hoveredTabItem && (
                                <div>
                                    <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F0BE6E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                        {resolveSpotHint(hoveredSpot)}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_18px_rgba(0,0,0,0.98)]">
                                        {hoveredTabItem.label}
                                    </p>
                                    <p className="mt-1 font-sans text-xs sm:text-[13px] font-medium text-[#F5EFE6]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                        {isEn ? 'Click object to open' : 'Klik objek untuk membuka'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Bottom Center Prev / Primary Feature / Next Selector + Mobile Quick-Jump */}
                        <h1 className="sr-only">
                            {isEn
                                ? isRpg
                                    ? "Traveler's Quarters"
                                    : 'Student Dashboard'
                                : isRpg
                                  ? 'Kamar Petualang'
                                  : 'Dashboard Siswa PKL'}
                        </h1>
                        <div className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-7 z-30 flex flex-col items-center justify-center gap-2.5 px-3 sm:px-4 pb-[env(safe-area-inset-bottom)]">
                            {/* Mobile Quick-Jump Strip */}
                            <div className="lg:hidden pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-md">
                                {tabs.map((tab) => {
                                    const isFocused = tab.key === focusedTab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => enterDesk(tab.key)}
                                            className={`tavern-frame-btn !min-h-[32px] !px-3 !text-[10px] ${
                                                isFocused
                                                    ? '!text-[#FFE8B0] brightness-115'
                                                    : 'opacity-90'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-4">
                                <WoodButton
                                    variant="icon"
                                    icon="prev"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Previous menu' : 'Menu sebelumnya'}
                                    onClick={() => cycleFocusedTab(-1)}
                                />

                                <WoodButton
                                    variant="primary"
                                    pulse
                                    onClick={() => enterDesk(focusedTab.key)}
                                >
                                    {focusedTab.label}
                                </WoodButton>

                                <WoodButton
                                    variant="icon"
                                    icon="next"
                                    iconSize="sm"
                                    aria-label={isEn ? 'Next menu' : 'Menu berikutnya'}
                                    onClick={() => cycleFocusedTab(1)}
                                />
                            </div>
                        </div>
                    </section>
                )}

                {activeQuest && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={activeQuest.title}
                        onClick={closeQuestModal}
                        className="fixed inset-0 z-[75] flex items-center justify-center bg-[#090402]/84 backdrop-blur-xs p-3 sm:p-4 cursor-pointer"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-[540px] cursor-default"
                        >
                            <FantasyScrollPanel
                                compact
                                className="w-full"
                                bodyClassName="!px-[10%] sm:!px-[12%] !pt-[11%] !pb-[8%] !min-h-0"
                            >
                                <div className="space-y-3 text-[#241108]">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                                                {activeQuest.category} · +{activeQuest.xpReward} XP
                                            </p>
                                            <h3 className="mt-0.5 font-cinzel text-base sm:text-lg font-bold uppercase tracking-[0.04em] text-[#1E0F08] leading-snug">
                                                {activeQuest.title}
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={closeQuestModal}
                                            aria-label={isEn ? 'Close' : 'Tutup'}
                                            className="p-1 text-[#5C3A24] hover:text-[#1E0F08] transition-colors cursor-pointer shrink-0"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <p className="text-[11.5px] leading-relaxed text-[#4A2E1B]">
                                        {activeQuest.description}
                                    </p>

                                    <div className="h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/30 to-transparent" />

                                    {activeQuest.completed ? (
                                        <div className="space-y-3">
                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                {isEn
                                                    ? `Completed at ${activeQuest.completedAt ?? '-'}`
                                                    : `Tuntas pada ${activeQuest.completedAt ?? '-'}`}
                                            </p>

                                            {activeQuest.proofRef && (
                                                <div>
                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                        {activeQuest.code === 'DAILY-PROG-COMMIT'
                                                            ? isEn
                                                                ? 'Commit Code / Hash'
                                                                : 'Kode / Hash Commit'
                                                            : isEn
                                                              ? 'Reference'
                                                              : 'Referensi'}
                                                    </p>
                                                    <p className="mt-0.5 font-mono text-xs font-bold text-[#1E0F08] break-all">
                                                        {activeQuest.proofRef}
                                                    </p>
                                                </div>
                                            )}

                                            {activeQuest.notes && (
                                                <div>
                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E]">
                                                        {isEn ? 'Submitted Notes' : 'Catatan Bukti'}
                                                    </p>
                                                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#2B170D] whitespace-pre-line">
                                                        {activeQuest.notes}
                                                    </p>
                                                </div>
                                            )}

                                            {activeQuest.proofImageUrl && (
                                                <div>
                                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-1.5">
                                                        {isEn ? 'Proof Attachment' : 'Lampiran Bukti'}
                                                    </p>
                                                    <img
                                                        src={activeQuest.proofImageUrl}
                                                        alt={activeQuest.title}
                                                        className="max-h-44 w-full rounded-[3px] border border-[#6E4A2E]/65 object-cover"
                                                    />
                                                </div>
                                            )}

                                            <div className="pt-1 flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    disabled={togglingQuestId === activeQuest.id}
                                                    onClick={(e) =>
                                                        toggleQuestCompletion(activeQuest.id, e)
                                                    }
                                                    className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B] hover:underline cursor-pointer disabled:opacity-50"
                                                >
                                                    {isEn ? 'Undo Completion' : 'Batalkan Selesai'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={closeQuestModal}
                                                    className="tavern-frame-btn !min-h-[34px] !px-4 !text-[10px]"
                                                >
                                                    <span>{isEn ? 'Close' : 'Tutup'}</span>
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSubmitQuestProof} className="space-y-3">
                                            {activeQuest.code === 'DAILY-LOGBOOK' && (
                                                <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C3A24]">
                                                    <span className="italic">
                                                        {isEn
                                                            ? 'Saving a daily entry in the Journal Book also completes this quest automatically.'
                                                            : 'Mengisi laporan harian di Buku Jurnal juga otomatis menyelesaikan quest ini.'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            closeQuestModal();
                                                            setActiveTab('profile');
                                                        }}
                                                        className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#7A351E] hover:underline cursor-pointer shrink-0"
                                                    >
                                                        {isEn ? 'Open Book →' : 'Buka Buku →'}
                                                    </button>
                                                </div>
                                            )}

                                            {activeQuest.code === 'DAILY-LOGBOOK' && (
                                                <div>
                                                    <label className="block font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-1">
                                                        {isEn
                                                            ? 'Today Journal Title'
                                                            : 'Judul Jurnal Hari Ini'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={questForm.data.report_title}
                                                        onChange={(e) =>
                                                            questForm.setData(
                                                                'report_title',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={
                                                            isEn
                                                                ? 'e.g. Completed user login & profile page'
                                                                : 'mis. Menyelesaikan halaman profil & validasi'
                                                        }
                                                        className="w-full border-0 border-b border-[#6E4A2E]/65 bg-transparent px-0.5 py-1 text-xs font-medium text-[#1E0F08] placeholder:text-[#7A593E]/80 focus:border-[#7A351E] focus:outline-none focus:ring-0"
                                                    />
                                                    {questForm.errors.report_title && (
                                                        <p className="mt-1 text-[11px] font-semibold text-[#9E1B1B]">
                                                            {questForm.errors.report_title}
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {(activeQuest.code === 'DAILY-PROG-COMMIT' ||
                                                activeQuest.code === 'DAILY-DKV-VISUAL') && (
                                                <div>
                                                    <label className="block font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-1">
                                                        {activeQuest.code === 'DAILY-PROG-COMMIT'
                                                            ? isEn
                                                                ? 'Commit Code / Hash (Required)'
                                                                : 'Kode / Hash Commit (Wajib)'
                                                            : isEn
                                                              ? 'Figma / Canva Link (Optional)'
                                                              : 'Link Figma / Canva (Opsional)'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required={
                                                            activeQuest.code === 'DAILY-PROG-COMMIT'
                                                        }
                                                        value={questForm.data.proof_ref}
                                                        onChange={(e) =>
                                                            questForm.setData(
                                                                'proof_ref',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={
                                                            activeQuest.code === 'DAILY-PROG-COMMIT'
                                                                ? 'mis. b2448ee atau feat/login-validation'
                                                                : 'https://figma.com/file/...'
                                                        }
                                                        className="w-full border-0 border-b border-[#6E4A2E]/65 bg-transparent px-0.5 py-1 font-mono text-xs font-medium text-[#1E0F08] placeholder:font-sans placeholder:text-[#7A593E]/80 focus:border-[#7A351E] focus:outline-none focus:ring-0"
                                                    />
                                                    {questForm.errors.proof_ref && (
                                                        <p className="mt-1 text-[11px] font-semibold text-[#9E1B1B]">
                                                            {questForm.errors.proof_ref}
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            <div>
                                                <label className="block font-cinzel text-[9px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-1">
                                                    {activeQuest.code === 'DAILY-CHECKIN'
                                                        ? isEn
                                                            ? "Today's Main Target (Required)"
                                                            : 'Target Kerja Utama Hari Ini (Wajib)'
                                                        : activeQuest.code === 'DAILY-PROGRESS'
                                                          ? isEn
                                                              ? 'Progress Summary (Required)'
                                                              : 'Catatan Hasil Project (Wajib)'
                                                          : activeQuest.code === 'DAILY-PROG-COMMIT'
                                                            ? isEn
                                                                ? 'Commit Notes (Optional)'
                                                                : 'Catatan Perubahan (Opsional)'
                                                            : activeQuest.code === 'DAILY-LOGBOOK'
                                                              ? isEn
                                                                  ? 'Activity & Blocker Recap (Required)'
                                                                  : 'Rekap Aktivitas & Kendala (Wajib)'
                                                              : isEn
                                                                ? 'Work Summary (Required)'
                                                                : 'Ringkasan Pengerjaan (Wajib)'}
                                                </label>
                                                <textarea
                                                    rows={
                                                        activeQuest.code === 'DAILY-LOGBOOK' ? 3 : 2
                                                    }
                                                    required={
                                                        activeQuest.code !== 'DAILY-PROG-COMMIT'
                                                    }
                                                    value={questForm.data.notes}
                                                    onChange={(e) =>
                                                        questForm.setData('notes', e.target.value)
                                                    }
                                                    placeholder={
                                                        activeQuest.code === 'DAILY-CHECKIN'
                                                            ? isEn
                                                                ? 'e.g. Build CRUD table and test validation'
                                                                : 'mis. Menyelesaikan modul CRUD & uji validasi'
                                                            : activeQuest.code === 'DAILY-PROG-COMMIT'
                                                              ? isEn
                                                                  ? 'Short note about what changed...'
                                                                  : 'Catatan singkat perubahan yang di-push...'
                                                              : isEn
                                                                ? 'Describe your progress today...'
                                                                : 'Jelaskan progres atau hasil pengerjaan hari ini...'
                                                    }
                                                    className="w-full resize-none border-0 border-b border-[#6E4A2E]/65 bg-transparent px-0.5 py-1 text-xs leading-relaxed text-[#1E0F08] placeholder:text-[#7A593E]/80 focus:border-[#7A351E] focus:outline-none focus:ring-0"
                                                />
                                                {questForm.errors.notes && (
                                                    <p className="mt-1 text-[11px] font-semibold text-[#9E1B1B]">
                                                        {questForm.errors.notes}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <label className="inline-flex items-center gap-1.5 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#7A351E] hover:text-[#1E0F08] cursor-pointer transition-colors">
                                                        <ImagePlus className="h-3.5 w-3.5" />
                                                        <input
                                                            ref={questFileInputRef}
                                                            type="file"
                                                            accept="image/jpeg,image/png,image/webp"
                                                            onChange={handleQuestProofImageChange}
                                                            className="hidden"
                                                        />
                                                        <span>
                                                            {questForm.data.proof_image
                                                                ? isEn
                                                                    ? 'Change Image'
                                                                    : 'Ganti Gambar'
                                                                : activeQuest.code ===
                                                                    'DAILY-CHECKIN'
                                                                  ? isEn
                                                                      ? 'Upload Location Photo (Required)'
                                                                      : 'Upload Foto Lokasi PKL (Wajib)'
                                                                  : activeQuest.code ===
                                                                      'DAILY-PROG-COMMIT'
                                                                    ? isEn
                                                                        ? 'Upload Terminal Screenshot (Required)'
                                                                        : 'Upload SS Terminal / Test (Wajib)'
                                                                    : activeQuest.code ===
                                                                        'DAILY-PROGRESS'
                                                                      ? isEn
                                                                          ? 'Upload Project Screenshot (Required)'
                                                                          : 'Upload SS Hasil Project (Wajib)'
                                                                      : isEn
                                                                        ? 'Attach Proof Image (Optional)'
                                                                        : 'Lampirkan Bukti Gambar (Opsional)'}
                                                        </span>
                                                    </label>
                                                    {questProofPreviewUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (questProofPreviewUrl) {
                                                                    URL.revokeObjectURL(
                                                                        questProofPreviewUrl,
                                                                    );
                                                                }
                                                                setQuestProofPreviewUrl(null);
                                                                questForm.setData(
                                                                    'proof_image',
                                                                    null,
                                                                );
                                                                if (questFileInputRef.current) {
                                                                    questFileInputRef.current.value =
                                                                        '';
                                                                }
                                                            }}
                                                            className="inline-flex items-center gap-1 font-cinzel text-[9px] font-bold uppercase tracking-[0.1em] text-[#9E1B1B] hover:underline cursor-pointer"
                                                        >
                                                            <X className="h-3 w-3" />
                                                            <span>
                                                                {isEn ? 'Remove' : 'Hapus'}
                                                            </span>
                                                        </button>
                                                    )}
                                                </div>

                                                {questProofPreviewUrl && (
                                                    <div className="flex items-center gap-2.5 pt-0.5">
                                                        <img
                                                            src={questProofPreviewUrl}
                                                            alt="Preview"
                                                            className="h-14 w-20 rounded-[3px] border border-[#6E4A2E]/65 object-cover"
                                                        />
                                                        <span className="text-[11px] text-[#5C3A24] truncate max-w-[200px]">
                                                            {questForm.data.proof_image?.name}
                                                        </span>
                                                    </div>
                                                )}
                                                {questForm.errors.proof_image && (
                                                    <p className="text-[11px] font-semibold text-[#9E1B1B]">
                                                        {questForm.errors.proof_image}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="pt-1 flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={closeQuestModal}
                                                    className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#5C3A24] hover:text-[#1E0F08] cursor-pointer"
                                                >
                                                    {isEn ? 'Cancel' : 'Batal'}
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={questForm.processing}
                                                    className="tavern-frame-btn !min-h-[34px] !px-4 !text-[10px]"
                                                >
                                                    <span>
                                                        {questForm.processing
                                                            ? isEn
                                                                ? 'Submitting...'
                                                                : 'Menyimpan...'
                                                            : isEn
                                                              ? `Submit (+${activeQuest.xpReward} XP)`
                                                              : `Setor & Selesaikan (+${activeQuest.xpReward} XP)`}
                                                    </span>
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </FantasyScrollPanel>
                        </div>
                    </div>
                )}
                {classLine && (
                    <ClassRankUpModal
                        open={rankUpModal.open}
                        mode="rpg"
                        lang={lang}
                        previousRank={rankUpModal.previousRank}
                        newRank={rankUpModal.newRank}
                        previousClassName={getRankClassName(rankUpModal.previousRank)}
                        newClassName={getRankClassName(rankUpModal.newRank)}
                        classSlug={classLine.slug}
                        domainFocus={classLine.domainFocus}
                        studentName={profile.name}
                        onClose={() => setRankUpModal((prev) => ({ ...prev, open: false }))}
                        onStartNextSurvey={() => {
                            setActiveTab('profile');
                            setView('desk');
                        }}
                    />
                )}
            </div>
        </>
    );
}
