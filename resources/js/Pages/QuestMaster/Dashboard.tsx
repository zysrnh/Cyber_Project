import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Copy,
    Plus,
    X,
} from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { NormalQuestMasterDashboard } from '@/Components/QuestMaster/NormalQuestMasterDashboard';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import {
    MentorAssignmentEditor,
    type MentorScopeDraft,
} from '@/Components/Shared/MentorAssignmentEditor';
import { renderTextWithLinks } from '@/lib/linkifyText';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
import {
    buildCyberWarriorInviteLetter,
    type QuestMasterDashboardProps,
    type QuestMasterMentorItem,
    type QuestMasterReportItem,
    type QuestMasterToken,
} from '@/types/questMaster';

type ActivePanel = 'overview' | 'quests' | 'students' | 'reports' | 'tokens' | 'mentors' | 'themes' | null;

interface ParallaxLayer {
    key: string;
    src: string;
    depth: number;
    zClass: string;
}

const ROOM_LAYERS: ParallaxLayer[] = [
    { key: 'room-bg', src: '/landing/quest-master/room-bg.webp', depth: 4, zClass: 'z-[1]' },
    { key: 'banner-left', src: '/landing/quest-master/banner-left.webp', depth: 8, zClass: 'z-[2]' },
    { key: 'banner-center', src: '/landing/quest-master/banner-center.webp', depth: 8, zClass: 'z-[2]' },
    { key: 'banner-right', src: '/landing/quest-master/banner-right.webp', depth: 8, zClass: 'z-[2]' },
    { key: 'prop-bow', src: '/landing/quest-master/prop-bow.webp', depth: 11, zClass: 'z-[3]' },
    { key: 'prop-shield', src: '/landing/quest-master/prop-shield.webp', depth: 12, zClass: 'z-[3]' },
    { key: 'prop-candle', src: '/landing/quest-master/prop-candle.webp', depth: 12, zClass: 'z-[3]' },
    { key: 'left-shelf', src: '/landing/quest-master/left-shelf.webp', depth: 15, zClass: 'z-[4]' },
    { key: 'right-shelf', src: '/landing/quest-master/right-shelf.webp', depth: 15, zClass: 'z-[4]' },
    { key: 'front-table', src: '/landing/quest-master/front-table.webp', depth: 18, zClass: 'z-[5]' },
    { key: 'desk-papers', src: '/landing/quest-master/desk-papers.webp', depth: 22, zClass: 'z-[6]' },
    { key: 'desk-seal', src: '/landing/quest-master/desk-seal.webp', depth: 22, zClass: 'z-[6]' },
    { key: 'desk-orb', src: '/landing/quest-master/desk-orb.webp', depth: 23, zClass: 'z-[6]' },
];

const PAGE_SIZE = 6;

interface ParchmentSelectOption {
    value: string;
    label: string;
}

function ParchmentSelect({
    value,
    onChange,
    options,
}: {
    value: string;
    onChange: (value: string) => void;
    options: ParchmentSelectOption[];
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;
        const onDocClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDocClick);
        return () => document.removeEventListener('mousedown', onDocClick);
    }, [open]);

    const current = options.find((o) => o.value === value) ?? options[0];

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-2 border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-left text-xs font-semibold text-[#24130A] hover:border-[#7A2A14] focus:outline-none cursor-pointer"
            >
                <span className="truncate">{current?.label ?? '-'}</span>
                <ChevronDown
                    className={`h-3.5 w-3.5 text-[#5C3A21] shrink-0 transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>
            {open && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-[3px] border border-[#6E4A2E]/65 bg-[#F2DFB6] py-1 shadow-[0_12px_26px_rgba(20,10,4,0.45)] scene-fade-in max-h-44 overflow-y-auto">
                    {options.map((opt) => {
                        const active = opt.value === value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                className={`w-full px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                                    active
                                        ? 'bg-[#6E2511] text-[#FFF3DC] font-semibold'
                                        : 'text-[#24130A] hover:bg-[#6E4A2E]/15'
                                }`}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default function QuestMasterDashboard(props: QuestMasterDashboardProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const { students, recentReports, quests, guilds, periods, themes, tokens, mentors, summary } = props;

    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const [activePanel, setActivePanel] = useState<ActivePanel>(null);
    const [selectedReport, setSelectedReport] = useState<QuestMasterReportItem | null>(null);
    const [editingMentor, setEditingMentor] = useState<QuestMasterMentorItem | null>(null);
    const [mentorDraft, setMentorDraft] = useState<MentorScopeDraft>({
        all_guilds: false,
        guild_ids: [],
        all_divisions: false,
        divisions: [],
    });
    const [savingMentor, setSavingMentor] = useState(false);
    const [focusedDockIndex, setFocusedDockIndex] = useState(0);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [showCreateToken, setShowCreateToken] = useState(false);
    const [showCreateQuest, setShowCreateQuest] = useState(false);
    const [schoolMode, setSchoolMode] = useState<'existing' | 'new'>('existing');

    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

    const tokenForm = useForm({
        label: '',
        target_role: 'traveler' as 'traveler' | 'guild_leader',
        guild_id: guilds[0]?.id ? String(guilds[0].id) : '',
        new_guild_name: '',
        new_guild_city: '',
        pkl_period_id: periods[0]?.id ? String(periods[0].id) : '',
        max_uses: 25,
    });

    const questForm = useForm({
        title: '',
        frequency: 'daily' as 'daily' | 'weekly',
        division: '',
        category: 'Umum',
        description: '',
        xp_reward: 25,
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    useEffect(() => {
        if (mode !== 'rpg') return;
        ROOM_LAYERS.forEach((layer) => {
            const img = new Image();
            img.src = layer.src;
        });
        const paper = new Image();
        paper.src = '/landing/login/register-parchment.webp';
    }, [mode]);

    useEffect(() => {
        if (mode !== 'rpg') return;
        const onMove = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            ROOM_LAYERS.forEach((layer, idx) => {
                const el = layerRefs.current[idx];
                if (!el) return;
                el.style.transform = `translate3d(${(-nx * layer.depth).toFixed(1)}px, ${(-ny * layer.depth * 0.7).toFixed(1)}px, 0) scale(1.05)`;
            });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
    }, [mode]);

    const openPanel = (panel: ActivePanel) => {
        setSelectedReport(null);
        setEditingMentor(null);
        setShowCreateToken(false);
        setShowCreateQuest(false);
        setPage(1);
        setActivePanel(panel);
    };

    const openMentorEditor = (mentor: QuestMasterMentorItem) => {
        setEditingMentor(mentor);
        setMentorDraft({
            all_guilds: mentor.scope.all_guilds,
            guild_ids: mentor.scope.guild_ids,
            all_divisions: mentor.scope.all_divisions,
            divisions: mentor.scope.divisions,
        });
    };

    const saveMentorScope = () => {
        if (!editingMentor) return;
        setSavingMentor(true);
        router.put(
            `/quest-master/mentors/${editingMentor.id}/assignments`,
            {
                all_guilds: mentorDraft.all_guilds,
                guild_ids: mentorDraft.guild_ids,
                all_divisions: mentorDraft.all_divisions,
                divisions: mentorDraft.divisions,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setEditingMentor(null),
                onFinish: () => setSavingMentor(false),
            },
        );
    };

    const handleToggleMode = (event?: React.MouseEvent<HTMLButtonElement>) => {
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

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleCopyLetter = async (token: QuestMasterToken) => {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const text = buildCyberWarriorInviteLetter(token, origin, lang);
        await navigator.clipboard.writeText(text);
        setCopiedId(token.id);
        window.setTimeout(() => setCopiedId((prev) => (prev === token.id ? null : prev)), 2200);
    };

    const isEn = lang === 'en';
    const userName = auth.user?.name ?? (isEn ? 'Quest Master' : 'Pembina Cyberlabs');

    const dockItems = useMemo(
        () => [
            {
                key: 'overview',
                highlightKey: 'banner-center',
                label: isEn ? 'Division Stats' : 'Ringkasan Divisi',
                onOpen: () => openPanel('overview'),
            },
            {
                key: 'quests',
                highlightKey: 'banner-left',
                label: isEn ? `Quests (${summary.activeQuests})` : `Quest (${summary.activeQuests})`,
                onOpen: () => openPanel('quests'),
            },
            {
                key: 'students',
                highlightKey: 'desk-papers',
                label: isEn ? `Students (${summary.totalStudents})` : `Siswa (${summary.totalStudents})`,
                onOpen: () => openPanel('students'),
            },
            {
                key: 'reports',
                highlightKey: 'left-shelf',
                label: isEn ? `Reports (${summary.totalReports})` : `Pantau Laporan (${summary.totalReports})`,
                onOpen: () => openPanel('reports'),
            },
            {
                key: 'tokens',
                highlightKey: 'desk-seal',
                label: isEn ? 'Invite Seals' : 'Surat Undangan',
                onOpen: () => openPanel('tokens'),
            },
            {
                key: 'mentors',
                highlightKey: 'right-shelf',
                label: isEn ? `Mentors (${mentors.length})` : `Atur Mentor (${mentors.length})`,
                onOpen: () => openPanel('mentors'),
            },
            {
                key: 'themes',
                highlightKey: 'desk-orb',
                label: isEn ? 'Project Themes' : 'Tema Project',
                onOpen: () => openPanel('themes'),
            },
        ],
        [isEn, summary.activeQuests, summary.totalStudents, summary.totalReports, mentors.length],
    );

    const activeDockItem = dockItems[focusedDockIndex % dockItems.length] ?? dockItems[0];

    const cycleDock = (delta: number) => {
        const nextIdx = (focusedDockIndex + delta + dockItems.length) % dockItems.length;
        setFocusedDockIndex(nextIdx);
        const target = dockItems[nextIdx];
        if (target) {
            setHoveredKey(target.highlightKey);
        }
    };

    const totalPages = useMemo(() => {
        if (activePanel === 'students') return Math.max(1, Math.ceil(students.length / PAGE_SIZE));
        if (activePanel === 'reports') return Math.max(1, Math.ceil(recentReports.length / PAGE_SIZE));
        if (activePanel === 'quests') return Math.max(1, Math.ceil(quests.length / PAGE_SIZE));
        if (activePanel === 'tokens') return Math.max(1, Math.ceil(tokens.length / PAGE_SIZE));
        if (activePanel === 'mentors') return Math.max(1, Math.ceil(mentors.length / PAGE_SIZE));
        if (activePanel === 'themes') return Math.max(1, Math.ceil(themes.length / PAGE_SIZE));
        return 1;
    }, [activePanel, students.length, recentReports.length, quests.length, tokens.length, mentors.length, themes.length]);

    const currentPage = Math.min(page, totalPages);

    if (mode === 'normal') {
        return (
            <>
                <Head
                    title={
                        isEn
                            ? 'Cyberlabs Supervisor — CyberTavern'
                            : 'Pembina Cyberlabs — CyberTavern'
                    }
                />
                <NormalQuestMasterDashboard
                    {...props}
                    userName={userName}
                    lang={lang}
                    onChangeLang={setLang}
                    onToggleMode={handleToggleMode}
                    onLogout={handleLogout}
                />
            </>
        );
    }

    const hudHint = (() => {
        if (hoveredKey === 'banner-center') {
            return isEn
                ? 'Cyberlabs Crest · Division summary & active PKL overview'
                : 'Panji Cyberlabs · Ringkasan divisi & statistik PKL aktif';
        }
        if (hoveredKey === 'banner-left' || hoveredKey === 'prop-bow' || hoveredKey === 'prop-shield') {
            return isEn
                ? 'Quest Arsenal · Manage daily & weekly PKL quests'
                : 'Gudang Quest · Kelola quest harian & mingguan peserta';
        }
        if (hoveredKey === 'desk-papers') {
            return isEn
                ? 'Traveler Dossiers · Inspect PKL students across schools'
                : 'Berkas Peserta · Pantau siswa PKL dari berbagai sekolah';
        }
        if (hoveredKey === 'left-shelf' || hoveredKey === 'prop-candle') {
            return isEn
                ? 'Field Scrolls · Monitor student daily reports (read-only)'
                : 'Gulungan Laporan · Pantau laporan harian siswa';
        }
        if (hoveredKey === 'desk-seal') {
            return isEn
                ? 'Cyber Warrior Seal · Create & copy school invitation letters'
                : 'Segel Undangan · Buat & salin Surat Undangan Cyber Warrior';
        }
        if (hoveredKey === 'right-shelf') {
            return isEn
                ? 'Mentor Archive · Assign schools & divisions supervised by each Mentor'
                : 'Arsip Mentor · Atur sekolah & jurusan yang diawasi tiap Mentor';
        }
        if (hoveredKey === 'desk-orb') {
            return isEn
                ? 'Oracle Orb · Inspect main project themes & periods'
                : 'Bola Kristal · Lihat tema project utama & periode aktif';
        }
        return isEn
            ? 'Hover and click the banners, dossiers, wax seal, or crystal orb'
            : 'Klik panji, berkas siswa, segel undangan, atau bola kristal di meja';
    })();

    const pagedStudents = students.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedReports = recentReports.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedQuests = quests.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedTokens = tokens.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedMentors = mentors.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedThemes = themes.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <>
            <Head
                title={
                    isEn
                        ? 'Quest Master Sanctum — CyberTavern'
                        : 'Ruang Pembina Cyberlabs — CyberTavern'
                }
            />

            <div className="landing-theme relative h-[100dvh] w-full overflow-hidden bg-[#120A07] text-[#FFF3DC] select-none">
                {/* 13-Layer Parallax Room */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    {ROOM_LAYERS.map((layer, index) => {
                        const isHighlighted = hoveredKey === layer.key;
                        return (
                            <div
                                key={layer.key}
                                ref={(el) => {
                                    layerRefs.current[index] = el;
                                }}
                                className={`absolute inset-0 scale-[1.05] will-change-transform ${layer.zClass}`}
                            >
                                <img
                                    src={layer.src}
                                    alt=""
                                    draggable={false}
                                    className="block h-full w-full object-cover object-center transition-[filter,transform] duration-300"
                                    style={{
                                        filter: isHighlighted
                                            ? 'drop-shadow(0 0 14px rgba(255, 224, 130, 0.96)) brightness(1.18) saturate(1.1)'
                                            : undefined,
                                        transform: isHighlighted ? 'scale(1.012)' : undefined,
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Ambient vignette */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-10"
                    style={{
                        background:
                            'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.04) 0%, rgba(12,7,4,0.44) 100%)',
                    }}
                />

                {/* Top Navigation Bar matching DashboardLayout & GuildLeader */}
                <header className="pointer-events-none fixed top-0 inset-x-0 z-40 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.84)] to-transparent">
                    <div className="pointer-events-auto flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            aria-label="CyberTavern"
                            className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                        >
                            <BrandLogo variant="rpg" />
                        </Link>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-2 sm:gap-4 md:gap-6 shrink-0">
                        <nav
                            aria-label={isEn ? 'Quest Master Navigation' : 'Navigasi Pembina Cyberlabs'}
                            className="hidden lg:flex items-center gap-5 xl:gap-6"
                        >
                            {dockItems.slice(0, 5).map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onMouseEnter={() => setHoveredKey(item.highlightKey)}
                                    onMouseLeave={() =>
                                        setHoveredKey((prev) =>
                                            prev === item.highlightKey ? null : prev,
                                        )
                                    }
                                    onClick={item.onOpen}
                                    className="font-cinzel text-[11px] xl:text-[12px] font-bold uppercase tracking-[0.1em] text-[#FFF8F1]/90 hover:text-[#F6E3B0] transition-colors cursor-pointer"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                            <div className="nav-thin-lang h-8 sm:h-10" role="group" aria-label="Language">
                                <img
                                    src={
                                        lang === 'en'
                                            ? '/landing/ui/nav-lang-en.webp'
                                            : '/landing/ui/nav-lang-id.webp'
                                    }
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                                <button
                                    type="button"
                                    aria-label="Bahasa Indonesia"
                                    aria-pressed={lang === 'id'}
                                    onClick={() => setLang('id')}
                                    className="nav-thin-lang__btn nav-thin-lang__btn--id"
                                />
                                <button
                                    type="button"
                                    aria-label="English"
                                    aria-pressed={lang === 'en'}
                                    onClick={() => setLang('en')}
                                    className="nav-thin-lang__btn nav-thin-lang__btn--en"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={handleToggleMode}
                                aria-label={isEn ? 'Normal Mode' : 'Mode Normal'}
                                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
                            >
                                <img
                                    src="/landing/ui/nav-mode-rpg.webp"
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                                <span role="tooltip" className="wood-tooltip hidden sm:block">
                                    {isEn ? 'Normal Mode' : 'Mode Normal'}
                                </span>
                            </button>

                            <Link
                                href="/"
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
                                <span role="tooltip" className="wood-tooltip hidden sm:block">
                                    {isEn ? 'Main Gate' : 'Gerbang Utama'}
                                </span>
                            </Link>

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
                                <span role="tooltip" className="wood-tooltip hidden sm:block">
                                    {isEn ? 'Sign Out' : 'Keluar'}
                                </span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Role & Hover HUD right below CYBERTAVERN logo */}
                <div className="pointer-events-none fixed top-[66px] sm:top-[74px] left-3 sm:left-6 md:left-12 z-30 max-w-md">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F0BE6E] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {isEn ? 'Quest Master' : 'Pembina Cyberlabs'} · {userName}
                    </p>
                    <p className="font-sans text-[11.5px] text-[#FFF3DC]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] truncate">
                        {hudHint}
                    </p>
                </div>

                {/* Interactive Room Hitboxes */}
                <div className="fixed inset-0 z-20">
                    {/* Center Banner -> Overview */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('banner-center')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'banner-center' ? null : p))}
                        onClick={() => openPanel('overview')}
                        aria-label="Division Stats"
                        className="fixed left-[39%] top-[8%] w-[22%] h-[52%] cursor-pointer focus:outline-none"
                    />

                    {/* Left Banner -> Quests */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('banner-left')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'banner-left' ? null : p))}
                        onClick={() => openPanel('quests')}
                        aria-label="Quests"
                        className="fixed left-[21%] top-[10%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                    />

                    {/* Right Banner -> Themes */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('banner-right')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'banner-right' ? null : p))}
                        onClick={() => openPanel('themes')}
                        aria-label="Project Themes"
                        className="fixed left-[64%] top-[10%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                    />

                    {/* Left Shelf Scrolls -> Read-only Reports */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('left-shelf')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'left-shelf' ? null : p))}
                        onClick={() => openPanel('reports')}
                        aria-label="Daily Reports"
                        className="fixed left-[0%] top-[55%] w-[14%] h-[24%] cursor-pointer focus:outline-none"
                    />

                    {/* Desk Papers -> Student Roster */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-papers')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'desk-papers' ? null : p))}
                        onClick={() => openPanel('students')}
                        aria-label="Student Dossiers"
                        className="fixed left-[13%] top-[74%] w-[22%] h-[18%] cursor-pointer focus:outline-none"
                    />

                    {/* Wax Seal -> Invitation Codes & Cyber Warrior Letter */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-seal')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'desk-seal' ? null : p))}
                        onClick={() => openPanel('tokens')}
                        aria-label="Invitation Seals"
                        className="fixed left-[65%] top-[70%] w-[11%] h-[20%] cursor-pointer focus:outline-none"
                    />

                    {/* Right Shelf -> Mentor Assignments */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('right-shelf')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'right-shelf' ? null : p))}
                        onClick={() => openPanel('mentors')}
                        aria-label="Assign Mentors"
                        className="fixed left-[84%] top-[28%] w-[16%] h-[35%] cursor-pointer focus:outline-none"
                    />

                    {/* Crystal Orb -> Project Themes */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-orb')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'desk-orb' ? null : p))}
                        onClick={() => openPanel('themes')}
                        aria-label="Crystal Orb"
                        className="fixed left-[76%] top-[63%] w-[14%] h-[28%] cursor-pointer focus:outline-none"
                    />
                </div>

                {/* Bottom WoodButton Selector */}
                <div className="pointer-events-none fixed inset-x-0 bottom-4 sm:bottom-6 z-30 flex flex-col items-center justify-center gap-2.5 px-3 sm:px-4 pb-[env(safe-area-inset-bottom)]">
                    <div className="lg:hidden pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 max-w-md">
                        {dockItems.map((item, idx) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => {
                                    setFocusedDockIndex(idx);
                                    item.onOpen();
                                }}
                                className={`tavern-frame-btn !min-h-[32px] !px-2.5 !text-[9.5px] ${
                                    idx === focusedDockIndex
                                        ? '!text-[#FFE8B0] brightness-115'
                                        : 'opacity-90'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="hidden lg:flex pointer-events-auto items-center gap-3">
                        <WoodButton
                            variant="icon"
                            icon="prev"
                            iconSize="sm"
                            aria-label={isEn ? 'Previous' : 'Sebelumnya'}
                            onClick={() => cycleDock(-1)}
                        />
                        <WoodButton variant="primary" pulse onClick={activeDockItem.onOpen}>
                            {activeDockItem.label}
                        </WoodButton>
                        <WoodButton
                            variant="icon"
                            icon="next"
                            iconSize="sm"
                            aria-label={isEn ? 'Next' : 'Berikutnya'}
                            onClick={() => cycleDock(1)}
                        />
                    </div>
                </div>

                {/* Horizontal Parchment Sheet Modal (zero scrollbar) */}
                {activePanel && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={() => {
                            setActivePanel(null);
                            setSelectedReport(null);
                        }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-[2px] p-4 scene-fade-in"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-[min(94vw,860px)] aspect-[1200/826] max-h-[88dvh] flex flex-col justify-between bg-no-repeat bg-center bg-[length:100%_100%] px-14 sm:px-20 pt-11 sm:pt-14 pb-9 sm:pb-12 drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)] desk-paper-enter overflow-hidden"
                            style={{ backgroundImage: "url('/landing/login/register-parchment.webp')" }}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between gap-3 border-b border-[#6E4A2E]/35 pb-2.5 shrink-0">
                                <div>
                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        Cyberlabs · Quest Master
                                    </p>
                                    <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#24130A]">
                                        {selectedReport
                                            ? selectedReport.title
                                            : activePanel === 'overview'
                                              ? isEn
                                                  ? 'Cyberlabs Division Overview'
                                                  : 'Ringkasan Divisi Cyberlabs'
                                              : activePanel === 'quests'
                                                ? isEn
                                                    ? 'Quest Ledger'
                                                    : 'Daftar Quest Peserta'
                                                : activePanel === 'students'
                                                  ? isEn
                                                      ? 'PKL Students Across Schools'
                                                      : 'Siswa PKL Lintas Sekolah'
                                                  : activePanel === 'reports'
                                                    ? isEn
                                                        ? 'Daily Reports Monitor'
                                                        : 'Pantau Laporan Harian'
                                                    : activePanel === 'tokens'
                                                      ? isEn
                                                          ? 'Cyber Warrior Invitation Seals'
                                                          : 'Segel & Surat Undangan Cyber Warrior'
                                                      : activePanel === 'mentors'
                                                        ? editingMentor
                                                            ? editingMentor.name
                                                            : isEn
                                                              ? 'Mentor Scope Assignments'
                                                              : 'Pengaturan Sekolah & Jurusan Mentor'
                                                        : isEn
                                                          ? 'Main Project Themes'
                                                          : 'Tema Project Utama'}
                                    </h2>
                                </div>
                                <div className="flex items-center gap-2">
                                    {activePanel === 'tokens' && !selectedReport && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateToken((v) => !v)}
                                            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#6E2511] border-b border-[#6E2511]/50 hover:border-[#6E2511] cursor-pointer"
                                        >
                                            {showCreateToken ? (
                                                <>
                                                    <ArrowLeft className="h-3.5 w-3.5" />
                                                    <span>{isEn ? 'Back to List' : 'Kembali ke Daftar'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-3.5 w-3.5" />
                                                    <span>{isEn ? 'New Invite' : 'Buat Undangan'}</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                    {activePanel === 'quests' && !selectedReport && (
                                        <button
                                            type="button"
                                            onClick={() => setShowCreateQuest((v) => !v)}
                                            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#6E2511] border-b border-[#6E2511]/50 hover:border-[#6E2511] cursor-pointer"
                                        >
                                            {showCreateQuest ? (
                                                <>
                                                    <ArrowLeft className="h-3.5 w-3.5" />
                                                    <span>{isEn ? 'Back to List' : 'Kembali ke Daftar'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-3.5 w-3.5" />
                                                    <span>{isEn ? 'New Quest' : 'Tambah Quest'}</span>
                                                </>
                                            )}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActivePanel(null);
                                            setSelectedReport(null);
                                        }}
                                        aria-label="Close"
                                        className="rounded-full p-1.5 text-[#5C3A21] hover:bg-[#5C3A21]/12 transition-colors cursor-pointer"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="flex-1 py-3 flex flex-col justify-start overflow-visible text-xs text-[#24130A]">
                                {selectedReport ? (
                                    <div className="space-y-3 scene-fade-in">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedReport(null)}
                                                className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                            >
                                                <ArrowLeft className="h-3.5 w-3.5" />
                                                <span>{isEn ? 'Back to list' : 'Kembali ke daftar'}</span>
                                            </button>
                                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#5C3A21]">
                                                {selectedReport.student_name ?? '-'} ·{' '}
                                                {selectedReport.guild_name ?? '-'} ·{' '}
                                                {selectedReport.report_date ?? '-'}
                                            </span>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-4 space-y-2">
                                            <p className="font-cinzel text-sm font-bold">{selectedReport.title}</p>
                                            <p className="text-[12.5px] leading-relaxed whitespace-pre-line">
                                                {renderTextWithLinks(selectedReport.content)}
                                            </p>
                                            {selectedReport.image_url && (
                                                <a
                                                    href={selectedReport.image_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block pt-1"
                                                >
                                                    <img
                                                        src={selectedReport.image_url}
                                                        alt={selectedReport.title}
                                                        className="max-h-40 rounded-[3px] border border-[#6E4A2E]/35 object-contain bg-black/5 hover:opacity-90 transition-opacity"
                                                    />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ) : activePanel === 'overview' ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 scene-fade-in">
                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3.5">
                                            <p className="text-[#5C3A21]">{isEn ? 'Total Students' : 'Total Siswa'}</p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">{summary.totalStudents}</p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3.5">
                                            <p className="text-[#5C3A21]">Programmer</p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">{summary.progCount}</p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3.5">
                                            <p className="text-[#5C3A21]">DKV</p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">{summary.dkvCount}</p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3.5">
                                            <p className="text-[#5C3A21]">Digital Marketing</p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">{summary.dmCount}</p>
                                        </div>
                                    </div>
                                ) : activePanel === 'students' ? (
                                    <div key={`st-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedStudents.map((s) => (
                                            <div
                                                key={s.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-2.5 flex flex-col justify-between gap-1"
                                            >
                                                <div>
                                                    <p className="font-cinzel font-bold text-[12.5px] truncate">{s.name}</p>
                                                    <p className="text-[11px] text-[#5C3A21] truncate">
                                                        {s.guild_name ?? '-'} · {s.division_label ?? '-'}
                                                    </p>
                                                </div>
                                                <div className="flex justify-between text-[11px] font-semibold pt-1 border-t border-[#6E4A2E]/15">
                                                    <span>Quest: {s.quests_done}/{s.quests_total}</span>
                                                    <span>{isEn ? 'Reports' : 'Laporan'}: {s.reports_count}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : activePanel === 'reports' ? (
                                    <div key={`rep-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedReports.map((rep) => (
                                            <button
                                                key={rep.id}
                                                type="button"
                                                onClick={() => setSelectedReport(rep)}
                                                className="text-left rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.09] hover:-translate-y-0.5 p-3 flex flex-col justify-between gap-1 transition-all cursor-pointer"
                                            >
                                                <div>
                                                    <div className="flex justify-between gap-2 font-bold">
                                                        <span className="truncate">{rep.student_name}</span>
                                                        <span className="text-[10.5px] font-normal text-[#5C3A21] shrink-0">
                                                            {rep.report_date ?? '-'}
                                                        </span>
                                                    </div>
                                                    <p className="font-semibold text-[#7A351E] truncate">{rep.title}</p>
                                                    <p className="text-[#3B2112] leading-snug line-clamp-2 mt-0.5">{rep.content}</p>
                                                </div>
                                                <span className="self-end font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45">
                                                    {isEn ? 'Read Detail →' : 'Detail →'}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                ) : activePanel === 'quests' && showCreateQuest ? (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            questForm.post('/quest-master/quests', {
                                                onSuccess: () => {
                                                    questForm.reset('title', 'description');
                                                    setShowCreateQuest(false);
                                                },
                                            });
                                        }}
                                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-4 scene-fade-in"
                                    >
                                        <div className="sm:col-span-2">
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'Quest Title' : 'Judul Quest'}
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={questForm.data.title}
                                                onChange={(e) => questForm.setData('title', e.target.value)}
                                                placeholder={isEn ? 'e.g. Daily Standup & Commit' : 'misal: Laporan Progress & Push Git'}
                                                className="w-full border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-xs font-semibold text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'Frequency' : 'Frekuensi'}
                                            </label>
                                            <ParchmentSelect
                                                value={questForm.data.frequency}
                                                onChange={(v) => questForm.setData('frequency', v as 'daily' | 'weekly')}
                                                options={[
                                                    { value: 'daily', label: isEn ? 'Daily' : 'Harian' },
                                                    { value: 'weekly', label: isEn ? 'Weekly' : 'Mingguan' },
                                                ]}
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'Division' : 'Divisi'}
                                            </label>
                                            <ParchmentSelect
                                                value={questForm.data.division}
                                                onChange={(v) => questForm.setData('division', v)}
                                                options={[
                                                    { value: '', label: isEn ? 'All Divisions' : 'Semua Divisi' },
                                                    { value: 'dkv', label: 'DKV' },
                                                    { value: 'digital_marketer', label: 'Digital Marketing' },
                                                    { value: 'programmer', label: 'Programmer' },
                                                ]}
                                            />
                                        </div>
                                        <div className="sm:col-span-2 flex justify-end pt-1">
                                            <WoodButton
                                                variant="compact"
                                                type="submit"
                                                disabled={questForm.processing}
                                            >
                                                {isEn ? 'Publish Quest' : 'Terbitkan Quest'}
                                            </WoodButton>
                                        </div>
                                    </form>
                                ) : activePanel === 'quests' ? (
                                    <div key={`q-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedQuests.map((q) => (
                                            <div
                                                key={q.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-2.5 flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-bold truncate">{q.title}</p>
                                                    <p className="text-[11px] text-[#5C3A21] truncate">
                                                        {q.frequency} · {q.division ?? 'Semua'} · {q.xp_reward} XP
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => router.patch(`/quest-master/quests/${q.id}/toggle`)}
                                                    className={`shrink-0 font-cinzel text-[9.5px] font-bold uppercase border-b cursor-pointer ${
                                                        q.is_active
                                                            ? 'text-[#6E2511] border-[#6E2511]'
                                                            : 'text-[#5C3A21]/60 border-[#5C3A21]/40'
                                                    }`}
                                                >
                                                    {q.is_active ? (isEn ? 'Active' : 'Aktif') : isEn ? 'Off' : 'Nonaktif'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : activePanel === 'tokens' && showCreateToken ? (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            tokenForm.post('/quest-master/tokens', {
                                                onSuccess: () => {
                                                    tokenForm.reset('label', 'new_guild_name', 'new_guild_city');
                                                    setSchoolMode('existing');
                                                    setShowCreateToken(false);
                                                },
                                            });
                                        }}
                                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-4 scene-fade-in"
                                    >
                                        <div className="sm:col-span-2">
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'Invitation Label' : 'Label Undangan (Sekolah / Angkatan)'}
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={tokenForm.data.label}
                                                onChange={(e) => tokenForm.setData('label', e.target.value)}
                                                placeholder={isEn ? 'e.g. SMKN 2 Bandung Batch 1' : 'misal: SMKN 2 Bandung Gelombang 1'}
                                                className="w-full border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-xs font-semibold text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'School / Guild' : 'Sekolah / Guild'}
                                            </label>
                                            <ParchmentSelect
                                                value={schoolMode === 'new' ? '__new__' : tokenForm.data.guild_id}
                                                onChange={(val) => {
                                                    if (val === '__new__') {
                                                        setSchoolMode('new');
                                                        tokenForm.setData('guild_id', '');
                                                    } else {
                                                        setSchoolMode('existing');
                                                        tokenForm.setData({
                                                            ...tokenForm.data,
                                                            guild_id: val,
                                                            new_guild_name: '',
                                                            new_guild_city: '',
                                                        });
                                                    }
                                                }}
                                                options={[
                                                    { value: '', label: isEn ? 'All Schools (General)' : 'Semua Sekolah (Umum)' },
                                                    ...guilds.map((g) => ({ value: String(g.id), label: g.name })),
                                                    {
                                                        value: '__new__',
                                                        label: isEn ? '+ Other / New School...' : '+ Sekolah Lain (Ketik Nama)...',
                                                    },
                                                ]}
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                {isEn ? 'Target Role & Quota' : 'Peran & Kuota'}
                                            </label>
                                            <div className="flex items-end gap-2.5">
                                                <div className="flex-1">
                                                    <ParchmentSelect
                                                        value={tokenForm.data.target_role}
                                                        onChange={(val) =>
                                                            tokenForm.setData('target_role', val as 'traveler' | 'guild_leader')
                                                        }
                                                        options={[
                                                            { value: 'traveler', label: isEn ? 'PKL Student' : 'Siswa PKL' },
                                                            {
                                                                value: 'guild_leader',
                                                                label: isEn ? 'School Supervisor' : 'Pembina Sekolah',
                                                            },
                                                        ]}
                                                    />
                                                </div>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={500}
                                                    value={tokenForm.data.max_uses}
                                                    onChange={(e) => tokenForm.setData('max_uses', Number(e.target.value) || 1)}
                                                    className="w-16 border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-center text-xs font-bold text-[#24130A] focus:border-[#7A2A14] focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        {schoolMode === 'new' && (
                                            <>
                                                <div>
                                                    <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                        {isEn ? 'New School Name' : 'Nama Sekolah Baru'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        value={tokenForm.data.new_guild_name}
                                                        onChange={(e) => tokenForm.setData('new_guild_name', e.target.value)}
                                                        placeholder={isEn ? 'e.g. SMKN 4 Bandung' : 'misal: SMKN 4 Bandung'}
                                                        className="w-full border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-xs font-semibold text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block font-cinzel text-[10px] font-bold uppercase text-[#5C3A21] mb-1">
                                                        {isEn ? 'City (Optional)' : 'Kota (Opsional)'}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={tokenForm.data.new_guild_city}
                                                        onChange={(e) => tokenForm.setData('new_guild_city', e.target.value)}
                                                        placeholder={isEn ? 'e.g. Bandung' : 'misal: Bandung'}
                                                        className="w-full border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-1.5 text-xs font-semibold text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                                    />
                                                </div>
                                            </>
                                        )}
                                        <div className="sm:col-span-2 flex justify-end pt-1">
                                            <WoodButton
                                                variant="compact"
                                                type="submit"
                                                disabled={tokenForm.processing}
                                            >
                                                {isEn ? 'Stamp Seal Code' : 'Terbitkan Segel Undangan'}
                                            </WoodButton>
                                        </div>
                                    </form>
                                ) : activePanel === 'tokens' ? (
                                    <div key={`tok-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedTokens.map((tok) => (
                                            <div
                                                key={tok.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-2.5 flex flex-col justify-between gap-1.5"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-mono font-bold text-[#6E2511]">{tok.code}</span>
                                                        <span className="text-[10.5px] text-[#5C3A21]">
                                                            {tok.used_count}/{tok.max_uses}
                                                        </span>
                                                    </div>
                                                    <p className="font-semibold truncate">{tok.label}</p>
                                                    <p className="text-[10.5px] text-[#5C3A21] truncate">
                                                        {tok.guild_name ?? 'Umum'} · {tok.target_role_label}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-between pt-1 border-t border-[#6E4A2E]/15">
                                                    <button
                                                        type="button"
                                                        onClick={() => void handleCopyLetter(tok)}
                                                        className="inline-flex items-center gap-1 font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45 hover:border-[#7A2A14] cursor-pointer"
                                                    >
                                                        {copiedId === tok.id ? (
                                                            <>
                                                                <Check className="h-3 w-3" />
                                                                <span>{isEn ? 'Copied!' : 'Surat Tersalin!'}</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3 w-3" />
                                                                <span>{isEn ? 'Copy Invite Letter' : 'Salin Surat Undangan'}</span>
                                                            </>
                                                        )}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => router.patch(`/quest-master/tokens/${tok.id}/toggle`)}
                                                        className="font-cinzel text-[9.5px] font-bold uppercase text-[#5C3A21] hover:text-[#24130A] cursor-pointer"
                                                    >
                                                        {tok.is_active ? (isEn ? 'Active' : 'Aktif') : isEn ? 'Off' : 'Nonaktif'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : activePanel === 'mentors' ? (
                                    editingMentor ? (
                                        <div className="space-y-3 scene-fade-in">
                                            <div className="flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingMentor(null)}
                                                    className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                                >
                                                    <ArrowLeft className="h-3.5 w-3.5" />
                                                    <span>{isEn ? 'Back to Mentor list' : 'Kembali ke daftar Mentor'}</span>
                                                </button>
                                                <span className="text-[11px] text-[#5C3A21]">{editingMentor.email}</span>
                                            </div>
                                            <MentorAssignmentEditor
                                                guilds={guilds}
                                                value={mentorDraft}
                                                onChange={setMentorDraft}
                                                onSave={saveMentorScope}
                                                saving={savingMentor}
                                                variant="parchment"
                                                lang={lang}
                                            />
                                        </div>
                                    ) : (
                                        <div key={`mnt-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                            {pagedMentors.map((m) => (
                                                <div
                                                    key={m.id}
                                                    className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-2.5 flex flex-col justify-between gap-1.5"
                                                >
                                                    <div>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="font-cinzel font-bold truncate">{m.name}</p>
                                                            <span className="text-[10px] font-semibold text-[#5C3A21]">
                                                                {m.is_active ? (isEn ? 'Active' : 'Aktif') : isEn ? 'Off' : 'Nonaktif'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[10.5px] text-[#5C3A21] truncate">{m.email}</p>
                                                        <p className="mt-1 text-[11px] font-semibold text-[#6E2511] line-clamp-2">
                                                            {m.scope.summary_label}
                                                        </p>
                                                    </div>
                                                    <div className="pt-1 border-t border-[#6E4A2E]/15 flex justify-end">
                                                        <button
                                                            type="button"
                                                            onClick={() => openMentorEditor(m)}
                                                            className="font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45 hover:border-[#7A2A14] cursor-pointer"
                                                        >
                                                            {isEn ? 'Assign School & Division' : 'Atur Sekolah & Jurusan'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                ) : (
                                    <div key={`thm-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedThemes.map((t) => (
                                            <div
                                                key={t.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-2.5 space-y-1"
                                            >
                                                <p className="font-cinzel font-bold truncate">{t.name_rpg}</p>
                                                <p className="text-[11px] font-semibold text-[#7A351E] truncate">{t.name_normal}</p>
                                                <p className="text-[11px] text-[#3B2112] line-clamp-2">
                                                    {t.description_normal ?? t.description_rpg ?? '-'}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Pagination Footer */}
                            {!selectedReport && !editingMentor && !showCreateQuest && !showCreateToken && totalPages > 1 && (
                                <div className="flex items-center justify-between border-t border-[#6E4A2E]/25 pt-2.5 shrink-0 text-xs text-[#3B2112]">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase tracking-wider text-[#6E2511] disabled:opacity-30 hover:-translate-x-0.5 transition-all cursor-pointer disabled:cursor-default"
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                        <span>{isEn ? 'Prev' : 'Sebelumnya'}</span>
                                    </button>
                                    <span className="font-cinzel text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#4A2E1B]">
                                        {isEn ? 'Page' : 'Hal'} {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={currentPage >= totalPages}
                                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                        className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase tracking-wider text-[#6E2511] disabled:opacity-30 hover:translate-x-0.5 transition-all cursor-pointer disabled:cursor-default"
                                    >
                                        <span>{isEn ? 'Next' : 'Berikutnya'}</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
