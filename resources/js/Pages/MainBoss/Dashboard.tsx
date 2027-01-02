import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CheckCircle2,
    Crown,
    Gavel,
    Lock,
    Search,
    Sparkles,
    X,
} from 'lucide-react';
import {
    FantasyGrimoireBook,
    type GrimoireBookmarkTab,
} from '@/Components/Admin/FantasyGrimoireBook';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { NormalMainBossDashboard } from '@/Components/MainBoss/NormalMainBossDashboard';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { runInkViewTransition } from '@/lib/inkTransition';
import { playBookFlipSfx } from '@/lib/scrollSfx';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
import type {
    BossDecision,
    BossStudentItem,
    MainBossDashboardProps,
} from '@/types/mainBoss';

type ActivePanel = 'queue' | 'evaluated' | 'golden' | 'schools' | null;

interface ParallaxLayer {
    key: string;
    src: string;
    depth: number;
    zClass: string;
}

const ROOM_LAYERS: ParallaxLayer[] = [
    { key: 'room-bg', src: '/landing/main-boss/room-bg.webp', depth: 4, zClass: 'z-[1]' },
    { key: 'side-walls', src: '/landing/main-boss/side-walls.webp', depth: 7, zClass: 'z-[2]' },
    { key: 'banner-left', src: '/landing/main-boss/banner-left.webp', depth: 10, zClass: 'z-[3]' },
    { key: 'banner-right', src: '/landing/main-boss/banner-right.webp', depth: 10, zClass: 'z-[3]' },
    { key: 'wall-board', src: '/landing/main-boss/wall-board.webp', depth: 12, zClass: 'z-[4]' },
    { key: 'front-table', src: '/landing/main-boss/front-table.webp', depth: 18, zClass: 'z-[5]' },
    { key: 'desk-tome', src: '/landing/main-boss/desk-tome.webp', depth: 22, zClass: 'z-[6]' },
    { key: 'desk-seal', src: '/landing/main-boss/desk-seal.webp', depth: 22, zClass: 'z-[6]' },
];

const PAGE_SIZE = 4;

export default function MainBossDashboard(props: MainBossDashboardProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const { students, goldenWinners, guildBreakdown, summary } = props;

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
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [focusedDockIndex, setFocusedDockIndex] = useState(0);
    const [page, setPage] = useState(1);

    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

    const evalForm = useForm<{
        score_project: number;
        score_uiux: number;
        score_presentation: number;
        decision: BossDecision;
        notes: string;
    }>({
        score_project: 85,
        score_uiux: 85,
        score_presentation: 85,
        decision: 'regular_pass',
        notes: '',
    });

    const selectedStudent: BossStudentItem | null = useMemo(
        () => students.find((s) => s.id === selectedStudentId) ?? null,
        [students, selectedStudentId],
    );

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
        [
            '/landing/dashboard/gmt-book-cover.webp',
            '/landing/dashboard/gmt-book-left.webp',
            '/landing/dashboard/gmt-book-right.webp',
            '/landing/dashboard/gmt-page-leaf.webp',
        ].forEach((src) => {
            const img = new Image();
            img.src = src;
        });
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
        if (!panel) {
            setActivePanel(null);
            setSelectedStudentId(null);
            return;
        }
        playBookFlipSfx();
        setSearchQuery('');
        setPage(1);
        setActivePanel(panel);

        const nextList =
            panel === 'queue'
                ? queueStudents
                : panel === 'evaluated'
                  ? evaluatedStudents
                  : panel === 'golden'
                    ? goldenWinners
                    : [];

        if (nextList[0]) {
            selectStudentForEvaluation(nextList[0]);
        } else {
            setSelectedStudentId(null);
        }
    };

    useEffect(() => {
        if (!activePanel) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setActivePanel(null);
                setSelectedStudentId(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activePanel]);

    const selectStudentForEvaluation = (student: BossStudentItem) => {
        evalForm.setData({
            score_project: student.evaluation?.score_project ?? 85,
            score_uiux: student.evaluation?.score_uiux ?? 85,
            score_presentation: student.evaluation?.score_presentation ?? 85,
            decision: student.evaluation?.decision ?? 'regular_pass',
            notes: student.evaluation?.notes ?? '',
        });
        setSelectedStudentId(student.id);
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

    const isEn = lang === 'en';
    const userName = auth.user?.name ?? (isEn ? 'Main Boss' : 'Penilai Utama');

    const queueStudents = useMemo(
        () => students.filter((s) => s.can_evaluate),
        [students],
    );
    const evaluatedStudents = useMemo(
        () => students.filter((s) => s.evaluation !== null),
        [students],
    );

    const dockItems = useMemo(
        () => [
            {
                key: 'queue',
                highlightKey: 'desk-tome',
                label: isEn
                    ? `Judgement Queue (${summary.pendingCount})`
                    : `Antrian Sidang (${summary.pendingCount})`,
                onOpen: () => openPanel('queue'),
            },
            {
                key: 'evaluated',
                highlightKey: 'paper-evaluated',
                label: isEn
                    ? `Evaluated (${summary.evaluatedCount})`
                    : `Sudah Dinilai (${summary.evaluatedCount})`,
                onOpen: () => openPanel('evaluated'),
            },
            {
                key: 'golden',
                highlightKey: 'desk-seal',
                label: isEn
                    ? `Golden Ticket (${summary.goldenTicketCount})`
                    : `Golden Ticket (${summary.goldenTicketCount})`,
                onOpen: () => openPanel('golden'),
            },
            {
                key: 'schools',
                highlightKey: 'banner-left',
                label: isEn ? 'Schools Recap' : 'Rekap Sekolah',
                onOpen: () => openPanel('schools'),
            },
        ],
        [isEn, summary.pendingCount, summary.evaluatedCount, summary.goldenTicketCount],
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

    const activeList = useMemo(() => {
        const base =
            activePanel === 'queue'
                ? queueStudents
                : activePanel === 'evaluated'
                  ? evaluatedStudents
                  : activePanel === 'golden'
                    ? goldenWinners
                    : [];
        const q = searchQuery.trim().toLowerCase();
        if (!q) return base;
        return base.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.guild_name ?? '').toLowerCase().includes(q) ||
                (s.main_quest_title ?? '').toLowerCase().includes(q) ||
                (s.class_name ?? '').toLowerCase().includes(q),
        );
    }, [activePanel, queueStudents, evaluatedStudents, goldenWinners, searchQuery]);

    const filteredGuilds = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return guildBreakdown;
        return guildBreakdown.filter((g) => g.guild_name.toLowerCase().includes(q));
    }, [guildBreakdown, searchQuery]);

    const totalPages = useMemo(() => {
        if (activePanel === 'schools') return Math.max(1, Math.ceil(filteredGuilds.length / PAGE_SIZE));
        return Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
    }, [activePanel, filteredGuilds.length, activeList.length]);

    const currentPage = Math.min(page, totalPages);

    if (mode === 'normal') {
        return (
            <>
                <Head title={isEn ? 'Chief Examiner — CyberTavern' : 'Penilai Utama — CyberTavern'} />
                <NormalMainBossDashboard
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
        if (hoveredKey === 'desk-tome' || hoveredKey === 'paper-queue') {
            return isEn
                ? 'Judgement Tome · Evaluate final projects & lock verdicts'
                : 'Kitab Penghakiman · Uji kandidat Judgement Day & kunci nilai final';
        }
        if (hoveredKey === 'desk-seal' || hoveredKey === 'paper-golden') {
            return isEn
                ? 'Royal Golden Seal · View Golden Ticket winners & final honors'
                : 'Segel Emas · Lihat daftar peraih Golden Ticket Cyberlabs';
        }
        if (hoveredKey === 'paper-evaluated') {
            return isEn
                ? 'Final Verdicts · Inspect completed Judgement Day records'
                : 'Putusan Final · Lihat daftar siswa yang sudah selesai dievaluasi';
        }
        if (hoveredKey === 'paper-avg' || hoveredKey === 'paper-pass') {
            return isEn
                ? 'Council Board · Final grades & graduation overview'
                : 'Papan Rekap · Rata-rata skor akhir & kelulusan PKL';
        }
        if (hoveredKey === 'banner-left' || hoveredKey === 'banner-right') {
            return isEn
                ? 'Guild Banners · Final graduation summary per school'
                : 'Panji Kerajaan · Rekap evaluasi & Golden Ticket per sekolah';
        }
        return isEn
            ? 'Board papers display council stats · Click the Judgement Tome on the left desk to inspect candidates & seal verdicts'
            : 'Papan dinding menampilkan ringkasan statistik · Klik Kitab Sidang di meja kiri untuk buka data siswa & evaluasi';
    })();

    const pagedItems = activeList.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedGuilds = filteredGuilds.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const previewAvg = Math.round(
        ((Number(evalForm.data.score_project) || 0) +
            (Number(evalForm.data.score_uiux) || 0) +
            (Number(evalForm.data.score_presentation) || 0)) /
            3,
    );

    return (
        <>
            <Head title={isEn ? 'Judgement Hall — CyberTavern' : 'Aula Penilai Utama — CyberTavern'} />

            <div className="landing-theme relative h-[100dvh] w-full overflow-hidden bg-[#120A07] text-[#FFF3DC] select-none">
                {/* 8-Layer Parallax Room */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    {ROOM_LAYERS.map((layer, index) => {
                        const isHighlighted =
                            hoveredKey === layer.key ||
                            ((hoveredKey === 'banner-left' || hoveredKey === 'banner-right') &&
                                (layer.key === 'banner-left' || layer.key === 'banner-right'));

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
                                            ? 'drop-shadow(0 0 14px rgba(255, 224, 130, 0.96)) brightness(1.16) saturate(1.08)'
                                            : undefined,
                                        transform: isHighlighted ? 'scale(1.012)' : undefined,
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Warm royal amber vignette */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-10"
                    style={{
                        background:
                            'radial-gradient(ellipse 78% 76% at 50% 50%, rgba(255,205,120,0.03) 0%, rgba(12,7,4,0.46) 100%)',
                    }}
                />

                {/* Top Navigation Bar */}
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
                            aria-label={isEn ? 'Main Boss Navigation' : 'Navigasi Penilai Utama'}
                            className="hidden lg:flex items-center gap-5 xl:gap-6"
                        >
                            {dockItems.map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onMouseEnter={() => setHoveredKey(item.highlightKey)}
                                    onMouseLeave={() =>
                                        setHoveredKey((p) => (p === item.highlightKey ? null : p))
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
                                href="/enter"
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

                {/* Role & Hover HUD */}
                <div className="pointer-events-none fixed top-[66px] sm:top-[74px] left-3 sm:left-6 md:left-12 z-30 max-w-xl">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F0BE6E] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {isEn ? 'Main Boss · Chief Examiner' : 'Main Boss · Penilai Utama'} · {userName}
                    </p>
                    <p className="font-sans text-[11.5px] text-[#FFF3DC]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {hudHint}
                    </p>
                </div>

                {/* 5 Pinned Parchment Papers Inside wall-board + Room Hitboxes */}
                <div className="fixed inset-0 z-20 pointer-events-none">
                    <div className="pointer-events-auto fixed left-[29.5%] top-[23%] w-[41%] h-[39%] flex flex-col justify-center gap-2 sm:gap-3 px-2 sm:px-3">
                        {/* Top 3 Papers (Wall Board Stats Overview — detail ada di Kitab Sidang) */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-3.5 items-center">
                            {[
                                {
                                    key: 'paper-queue',
                                    src: '/landing/board/paper-1.webp',
                                    rotate: '-1.8deg',
                                    eyebrow: isEn ? 'Queue' : 'Antrian Sidang',
                                    value: String(summary.pendingCount),
                                    sub: `${summary.totalStudents} ${isEn ? 'total' : 'kandidat'}`,
                                },
                                {
                                    key: 'paper-evaluated',
                                    src: '/landing/board/paper-2.webp',
                                    rotate: '1.1deg',
                                    eyebrow: isEn ? 'Evaluated' : 'Sudah Dinilai',
                                    value: String(summary.evaluatedCount),
                                    sub: isEn ? 'Locked final' : 'Putusan final',
                                },
                                {
                                    key: 'paper-golden',
                                    src: '/landing/board/paper-3.webp',
                                    rotate: '1.8deg',
                                    eyebrow: 'Golden Ticket',
                                    value: String(summary.goldenTicketCount),
                                    sub: isEn ? 'Top priority' : 'Prioritas rekrutmen',
                                },
                            ].map((item) => {
                                const isLit = hoveredKey === item.key;
                                return (
                                    <div
                                        key={item.key}
                                        onMouseEnter={() => setHoveredKey(item.key)}
                                        onMouseLeave={() =>
                                            setHoveredKey((p) => (p === item.key ? null : p))
                                        }
                                        style={{
                                            transform: isLit
                                                ? 'translateY(-4px) scale(1.03) rotate(0deg)'
                                                : `rotate(${item.rotate})`,
                                            filter: isLit
                                                ? 'drop-shadow(0 12px 20px rgba(10,5,3,0.78)) brightness(1.05)'
                                                : 'drop-shadow(0 8px 14px rgba(10,5,3,0.68))',
                                            containerType: 'inline-size',
                                        }}
                                        className={`relative w-full aspect-[720/493] text-left transition-[transform,filter] duration-200 ${
                                            isLit ? 'z-30' : 'hover:z-30'
                                        }`}
                                    >
                                        <img
                                            src={item.src}
                                            alt=""
                                            draggable={false}
                                            className="h-full w-full object-contain select-none pointer-events-none"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className={`absolute top-[5%] left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border shadow-sm transition-colors ${
                                                isLit
                                                    ? 'border-[#241814] bg-[#872408] ring-2 ring-[#F7D475]'
                                                    : 'border-[#5C411C] bg-[#D8B165]'
                                            }`}
                                        />
                                        <div className="absolute inset-x-[14%] inset-y-[17%] flex flex-col justify-between text-[#241814] overflow-hidden">
                                            <p className="font-cinzel text-[4.8cqw] font-bold uppercase tracking-[0.12em] text-[#7A2A14] border-b border-[#7A2A14]/20 pb-[1.5cqw] truncate">
                                                {item.eyebrow}
                                            </p>
                                            <p className="font-cinzel text-[11cqw] font-extrabold text-[#241814] leading-none truncate">
                                                {item.value}
                                            </p>
                                            <p className="font-sans text-[5cqw] font-semibold text-[#4A2E1B] truncate">
                                                {item.sub}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Bottom 2 Papers */}
                        <div className="flex justify-center gap-3 sm:gap-5 items-center">
                            {[
                                {
                                    key: 'paper-avg',
                                    src: '/landing/board/paper-4.webp',
                                    rotate: '1.3deg',
                                    eyebrow: isEn ? 'Average Score' : 'Rata-rata Nilai',
                                    value: String(summary.averageScore),
                                    sub: isEn ? 'Final average' : 'Skor akhir evaluasi',
                                },
                                {
                                    key: 'paper-pass',
                                    src: '/landing/board/paper-5.webp',
                                    rotate: '-1.5deg',
                                    eyebrow: isEn ? 'Graduates' : 'Rekap Lulus',
                                    value: `${summary.classUpgradeCount} / ${summary.regularPassCount}`,
                                    sub: 'Upgrade · Reguler',
                                },
                            ].map((item) => {
                                const isLit = hoveredKey === item.key;
                                return (
                                    <div
                                        key={item.key}
                                        onMouseEnter={() => setHoveredKey(item.key)}
                                        onMouseLeave={() =>
                                            setHoveredKey((p) => (p === item.key ? null : p))
                                        }
                                        style={{
                                            transform: isLit
                                                ? 'translateY(-4px) scale(1.03) rotate(0deg)'
                                                : `rotate(${item.rotate})`,
                                            filter: isLit
                                                ? 'drop-shadow(0 12px 20px rgba(10,5,3,0.78)) brightness(1.05)'
                                                : 'drop-shadow(0 8px 14px rgba(10,5,3,0.68))',
                                            containerType: 'inline-size',
                                        }}
                                        className={`relative w-[33%] aspect-[720/493] text-left transition-[transform,filter] duration-200 ${
                                            isLit ? 'z-30' : 'hover:z-30'
                                        }`}
                                    >
                                        <img
                                            src={item.src}
                                            alt=""
                                            draggable={false}
                                            className="h-full w-full object-contain select-none pointer-events-none"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className={`absolute top-[5%] left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border shadow-sm transition-colors ${
                                                isLit
                                                    ? 'border-[#241814] bg-[#872408] ring-2 ring-[#F7D475]'
                                                    : 'border-[#5C411C] bg-[#D8B165]'
                                            }`}
                                        />
                                        <div className="absolute inset-x-[14%] inset-y-[17%] flex flex-col justify-between text-[#241814] overflow-hidden">
                                            <p className="font-cinzel text-[4.8cqw] font-bold uppercase tracking-[0.12em] text-[#7A2A14] border-b border-[#7A2A14]/20 pb-[1.5cqw] truncate">
                                                {item.eyebrow}
                                            </p>
                                            <p className="font-cinzel text-[10.5cqw] font-extrabold text-[#241814] leading-none truncate">
                                                {item.value}
                                            </p>
                                            <p className="font-sans text-[4.8cqw] font-semibold text-[#4A2E1B] truncate">
                                                {item.sub}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Side Royal Banners -> Schools Recap */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('banner-left')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'banner-left' ? null : p))}
                        onClick={() => openPanel('schools')}
                        aria-label="Schools Recap Left"
                        className="pointer-events-auto fixed left-[10%] top-[17%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                    />
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('banner-right')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'banner-right' ? null : p))}
                        onClick={() => openPanel('schools')}
                        aria-label="Schools Recap Right"
                        className="pointer-events-auto fixed left-[75%] top-[17%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                    />

                    {/* Judgement Tome (Left Desk) -> Pending Queue & Evaluate */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-tome')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'desk-tome' ? null : p))}
                        onClick={() => openPanel('queue')}
                        aria-label="Judgement Tome"
                        className="pointer-events-auto fixed left-[11%] top-[66%] w-[26%] h-[29%] cursor-pointer focus:outline-none"
                    />

                    {/* Golden Seal (Right Desk) -> Golden Ticket Winners */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-seal')}
                        onMouseLeave={() => setHoveredKey((p) => (p === 'desk-seal' ? null : p))}
                        onClick={() => openPanel('golden')}
                        aria-label="Golden Seal"
                        className="pointer-events-auto fixed left-[68%] top-[69%] w-[23%] h-[25%] cursor-pointer focus:outline-none"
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

                {/* Judgement Tome Grimoire Spread (Open Leather Book) */}
                {activePanel && (() => {
                    const bookBookmarks: GrimoireBookmarkTab[] = [
                        {
                            id: 'queue',
                            label: isEn
                                ? `Queue (${queueStudents.length})`
                                : `Antrian (${queueStudents.length})`,
                            shortLabel: isEn ? 'Queue' : 'Sidang',
                            icon: <Gavel className="h-3.5 w-3.5" />,
                        },
                        {
                            id: 'evaluated',
                            label: isEn
                                ? `Evaluated (${evaluatedStudents.length})`
                                : `Dinilai (${evaluatedStudents.length})`,
                            shortLabel: isEn ? 'Done' : 'Dinilai',
                            icon: <CheckCircle2 className="h-3.5 w-3.5" />,
                        },
                        {
                            id: 'golden',
                            label: `Golden (${goldenWinners.length})`,
                            shortLabel: 'Golden',
                            icon: <Crown className="h-3.5 w-3.5" />,
                        },
                        {
                            id: 'schools',
                            label: isEn ? 'Schools' : 'Sekolah',
                            shortLabel: isEn ? 'Guilds' : 'Guild',
                            icon: <Building2 className="h-3.5 w-3.5" />,
                        },
                    ];

                    const chapterTitle =
                        activePanel === 'queue'
                            ? isEn
                                ? 'Judgement Queue'
                                : 'Antrian Sidang'
                            : activePanel === 'evaluated'
                              ? isEn
                                  ? 'Final Verdicts'
                                  : 'Putusan Sidang'
                              : activePanel === 'golden'
                                ? 'Golden Ticket'
                                : isEn
                                  ? 'Schools Recap'
                                  : 'Rekap Sekolah';

                    const leftBookPage = (
                        <div className="flex h-full flex-col justify-between gap-2.5 text-[#24130A]">
                            <div className="space-y-2">
                                <div className="border-b border-[#6E4A2E]/35 pb-2">
                                    <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        Cyberlabs · Kitab Sidang
                                    </p>
                                    <h2 className="font-cinzel text-base sm:text-lg font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                                        {chapterTitle}
                                    </h2>
                                </div>

                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4A2E]" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setPage(1);
                                        }}
                                        placeholder={
                                            activePanel === 'schools'
                                                ? isEn
                                                    ? 'Search school...'
                                                    : 'Cari sekolah / guild...'
                                                : isEn
                                                  ? 'Search candidate / project...'
                                                  : 'Cari siswa / proyek / class...'
                                        }
                                        className="w-full rounded-[2px] border border-[#6E4A2E]/40 bg-[#5A3218]/[0.05] py-1.5 pl-7 pr-2.5 text-[11px] text-[#1E0F08] placeholder:text-[#6E4A2E]/70 focus:border-[#7A2A14] focus:outline-none"
                                    />
                                </div>

                                {activePanel === 'schools' ? (
                                    pagedGuilds.length === 0 ? (
                                        <p className="py-6 text-center text-xs italic text-[#5C3A21]">
                                            {isEn ? 'No schools found.' : 'Sekolah tidak ditemukan.'}
                                        </p>
                                    ) : (
                                        <div className="space-y-2">
                                            {pagedGuilds.map((g) => (
                                                <div
                                                    key={g.guild_name}
                                                    className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#5A3218]/[0.05] px-3 py-2 flex items-center justify-between gap-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="font-cinzel text-xs font-bold truncate">
                                                            {g.guild_name}
                                                        </p>
                                                        <p className="text-[10.5px] text-[#5C3A21]">
                                                            {g.total_students} {isEn ? 'candidates' : 'kandidat'} ·{' '}
                                                            {g.evaluated_count} {isEn ? 'evaluated' : 'selesai'}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 inline-flex items-center gap-1 font-cinzel text-[11px] font-bold text-[#7A2A14]">
                                                        <Crown className="h-3.5 w-3.5" />
                                                        <span>{g.golden_count}</span>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                ) : pagedItems.length === 0 ? (
                                    <div className="py-8 text-center space-y-1">
                                        <p className="font-cinzel text-xs font-bold text-[#6E2511]">
                                            {activePanel === 'queue'
                                                ? isEn
                                                    ? 'All Candidates Evaluated'
                                                    : 'Semua Kandidat Sudah Dievaluasi'
                                                : activePanel === 'golden'
                                                  ? isEn
                                                      ? 'No Golden Ticket Winners Yet'
                                                      : 'Belum Ada Peraih Golden Ticket'
                                                  : isEn
                                                    ? 'No Final Verdicts Yet'
                                                    : 'Belum Ada Putusan Sidang'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-1.5">
                                        {pagedItems.map((s) => {
                                            const active = selectedStudent?.id === s.id;
                                            return (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    onClick={() => selectStudentForEvaluation(s)}
                                                    className={`w-full text-left rounded-[3px] border px-2.5 py-2 transition-all cursor-pointer ${
                                                        active
                                                            ? 'border-[#7A2A14] bg-[#7A2A14]/[0.13] shadow-[inset_3px_0_0_#7A2A14]'
                                                            : 'border-[#6E4A2E]/30 bg-[#5A3218]/[0.04] hover:bg-[#5A3218]/[0.09]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="font-cinzel text-xs font-bold truncate text-[#1E0F08]">
                                                            {s.name}
                                                        </p>
                                                        <span className="shrink-0 rounded-[2px] border border-[#6E4A2E]/40 bg-[#5A3218]/[0.08] px-1.5 py-0.5 font-cinzel text-[9px] font-bold text-[#6E2511]">
                                                            Rank {s.class_rank}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-[10.5px] font-semibold text-[#7A351E] truncate">
                                                        {s.main_quest_title ??
                                                            (isEn ? 'No project title' : 'Belum ada judul project')}
                                                    </p>
                                                    <div className="mt-0.5 flex items-center justify-between text-[10px] text-[#5C3A21]">
                                                        <span className="truncate">
                                                            {s.guild_name ?? '-'} · {s.class_name ?? '-'}
                                                        </span>
                                                        <span className="shrink-0 font-semibold">
                                                            {s.total_xp} XP
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <p className="border-t border-[#6E4A2E]/25 pt-1.5 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#5C3A21]">
                                {activePanel === 'schools'
                                    ? `${filteredGuilds.length} ${isEn ? 'Schools' : 'Sekolah'}`
                                    : `${activeList.length} ${isEn ? 'Candidates' : 'Kandidat'}`}{' '}
                                · {isEn ? 'Page' : 'Hal'} {currentPage}/{totalPages}
                            </p>
                        </div>
                    );

                    const rightBookPage = (
                        <div className="flex h-full flex-col justify-between gap-2.5 text-[#24130A]">
                            {activePanel === 'schools' ? (
                                <div className="space-y-3">
                                    <div className="border-b border-[#6E4A2E]/35 pb-2">
                                        <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                            {isEn ? 'Council Summary' : 'Ringkasan Dewan'}
                                        </p>
                                        <h3 className="font-cinzel text-base sm:text-lg font-bold uppercase text-[#1E0F08]">
                                            {isEn ? 'Overall Graduation Status' : 'Status Evaluasi Global'}
                                        </h3>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2.5">
                                        {[
                                            { label: isEn ? 'Candidates' : 'Total Kandidat', val: summary.totalStudents },
                                            { label: isEn ? 'Queue' : 'Antrian Sidang', val: summary.pendingCount },
                                            { label: isEn ? 'Evaluated' : 'Sudah Dinilai', val: summary.evaluatedCount },
                                            { label: isEn ? 'Avg Score' : 'Rata-rata Nilai', val: summary.averageScore },
                                            { label: 'Class Upgrade', val: summary.classUpgradeCount },
                                            { label: 'Golden Ticket', val: summary.goldenTicketCount },
                                        ].map((st) => (
                                            <div
                                                key={st.label}
                                                className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#5A3218]/[0.05] px-3 py-2"
                                            >
                                                <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] text-[#7A351E]">
                                                    {st.label}
                                                </p>
                                                <p className="mt-0.5 font-cinzel text-base font-extrabold text-[#1E0F08]">
                                                    {st.val}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-[#5C3A21]">
                                        {isEn
                                            ? 'Select the Queue tab on the right bookmark edge to grade candidates and approve Class Upgrades.'
                                            : 'Pilih bookmark tab Sidang di pinggir kanan buku untuk mulai menilai kandidat atau memberi ACC Naik Class.'}
                                    </p>
                                </div>
                            ) : !selectedStudent ? (
                                <div className="my-auto py-10 text-center space-y-2">
                                    <BookOpen className="mx-auto h-7 w-7 text-[#7A351E]/65" />
                                    <p className="font-cinzel text-xs font-bold uppercase tracking-[0.12em] text-[#5C3A21]">
                                        {isEn
                                            ? 'Select a candidate on the left page'
                                            : 'Pilih satu siswa di halaman kiri'}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2.5 text-xs">
                                    {/* Candidate Identity */}
                                    <div className="border-b border-[#6E4A2E]/35 pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="font-cinzel text-[9px] font-bold uppercase tracking-[0.18em] text-[#7A351E]">
                                                    {selectedStudent.guild_name ?? 'Cyberlabs'} · {selectedStudent.division_label ?? '-'}
                                                </p>
                                                <h3 className="font-cinzel text-base font-bold uppercase text-[#1E0F08] truncate">
                                                    {selectedStudent.name}
                                                </h3>
                                            </div>
                                            <span className="shrink-0 rounded-[2px] border border-[#6E2511]/45 bg-[#6E2511]/10 px-2 py-0.5 font-cinzel text-[9.5px] font-bold text-[#6E2511]">
                                                Rank {selectedStudent.class_rank} · {selectedStudent.current_stage_label}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] font-semibold text-[#3B2112] truncate">
                                            {selectedStudent.main_quest_title ??
                                                (isEn ? 'No project title' : 'Belum menentukan judul project')}
                                        </p>
                                        <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-[2px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.04] px-2 py-1 text-center text-[10px]">
                                            <div>
                                                <span className="font-bold text-[#1E0F08]">
                                                    {selectedStudent.total_xp} XP
                                                </span>
                                            </div>
                                            <div className="border-x border-[#6E4A2E]/25">
                                                <span className="font-bold text-[#1E0F08]">
                                                    {selectedStudent.quests_done}/{selectedStudent.quests_total} Quest
                                                </span>
                                            </div>
                                            <div>
                                                <span className="font-bold text-[#1E0F08]">
                                                    {selectedStudent.reports_count} {isEn ? 'Logs' : 'Laporan'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedStudent.mentor_feedbacks.length > 0 && (
                                        <div className="rounded-[2px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.04] px-2.5 py-1.5 text-[10.5px] text-[#4A2E1B]">
                                            <span className="font-cinzel font-bold text-[9px] uppercase text-[#7A351E]">
                                                {isEn ? 'Mentor Note' : 'Catatan Mentor'} ({selectedStudent.mentor_feedbacks[0].trainer_name}):
                                            </span>{' '}
                                            “{selectedStudent.mentor_feedbacks[0].message}”
                                        </div>
                                    )}

                                    {!selectedStudent.can_evaluate && selectedStudent.evaluation ? (
                                        <div className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#5A3218]/[0.06] p-3 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 font-cinzel text-xs font-bold text-[#6E2511]">
                                                    <Lock className="h-3.5 w-3.5" />
                                                    <span>{selectedStudent.evaluation.decision_label}</span>
                                                </span>
                                                <span className="rounded-[2px] bg-[#6E2511] px-2 py-0.5 font-cinzel text-[10.5px] font-bold text-[#FFF3DC]">
                                                    {isEn ? 'Score' : 'Skor'}: {selectedStudent.evaluation.total_score}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 border-y border-[#6E4A2E]/20 py-1.5 text-center">
                                                <div>
                                                    <p className="text-[9px] uppercase text-[#5C3A21]">Project</p>
                                                    <p className="font-cinzel text-sm font-bold">
                                                        {selectedStudent.evaluation.score_project}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] uppercase text-[#5C3A21]">UI / UX</p>
                                                    <p className="font-cinzel text-sm font-bold">
                                                        {selectedStudent.evaluation.score_uiux}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] uppercase text-[#5C3A21]">
                                                        {isEn ? 'Pres.' : 'Presentasi'}
                                                    </p>
                                                    <p className="font-cinzel text-sm font-bold">
                                                        {selectedStudent.evaluation.score_presentation}
                                                    </p>
                                                </div>
                                            </div>
                                            {selectedStudent.evaluation.notes && (
                                                <p className="text-[11px] leading-snug text-[#24130A]">
                                                    “{selectedStudent.evaluation.notes}”
                                                </p>
                                            )}
                                            <p className="text-[10px] text-[#5C3A21]">
                                                {selectedStudent.evaluation.evaluator_name} ·{' '}
                                                {selectedStudent.evaluation.evaluated_at ?? '-'}
                                            </p>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                evalForm.post(
                                                    `/main-boss/students/${selectedStudent.id}/evaluate`,
                                                    { preserveScroll: true },
                                                );
                                            }}
                                            className="space-y-2.5"
                                        >
                                            <div className="grid grid-cols-3 gap-2 rounded-[3px] border border-[#6E4A2E]/30 bg-[#5A3218]/[0.05] p-2">
                                                {(
                                                    [
                                                        ['score_project', 'Project'],
                                                        ['score_uiux', 'UI / UX'],
                                                        ['score_presentation', isEn ? 'Pres.' : 'Presentasi'],
                                                    ] as const
                                                ).map(([field, label]) => (
                                                    <div key={field}>
                                                        <label className="block font-cinzel text-[8.5px] font-bold uppercase text-[#5C3A21]">
                                                            {label}
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min={0}
                                                            max={100}
                                                            required
                                                            value={evalForm.data[field]}
                                                            onChange={(e) =>
                                                                evalForm.setData(
                                                                    field,
                                                                    Math.max(
                                                                        0,
                                                                        Math.min(100, Number(e.target.value) || 0),
                                                                    ),
                                                                )
                                                            }
                                                            className="mt-0.5 w-full border-0 border-b-2 border-[#6E4A2E]/60 bg-transparent px-1 py-0.5 font-cinzel text-xs font-bold text-[#24130A] focus:border-[#7A2A14] focus:outline-none"
                                                        />
                                                    </div>
                                                ))}
                                            </div>

                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <p className="font-cinzel text-[9.5px] font-bold uppercase text-[#5C3A21]">
                                                        {isEn ? 'Final Verdict' : 'Putusan'} · Avg: {previewAvg}
                                                    </p>
                                                    {selectedStudent.next_class_rank && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6E2511]">
                                                            <Sparkles className="h-3 w-3" />
                                                            {selectedStudent.class_rank} → {selectedStudent.next_class_rank} ({selectedStudent.next_class_name})
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="grid grid-cols-3 gap-1.5">
                                                    {(
                                                        [
                                                            ['class_upgrade', 'Class Upgrade'],
                                                            ['regular_pass', isEn ? 'Regular' : 'Lulus Reguler'],
                                                            ['golden_ticket', 'Golden Ticket'],
                                                        ] as const
                                                    ).map(([val, label]) => (
                                                        <button
                                                            key={val}
                                                            type="button"
                                                            onClick={() => evalForm.setData('decision', val)}
                                                            className={`rounded-[2px] border px-1.5 py-1.5 font-cinzel text-[9px] font-bold uppercase tracking-wide cursor-pointer transition-colors ${
                                                                evalForm.data.decision === val
                                                                    ? 'border-[#6E2511] bg-[#6E2511] text-[#FFF3DC]'
                                                                    : 'border-[#6E4A2E]/45 bg-[#5A3218]/[0.05] text-[#24130A] hover:border-[#6E2511]'
                                                            }`}
                                                        >
                                                            {label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <textarea
                                                    rows={2}
                                                    value={evalForm.data.notes}
                                                    onChange={(e) => evalForm.setData('notes', e.target.value)}
                                                    placeholder={
                                                        isEn
                                                            ? 'Final examiner notes...'
                                                            : 'Catatan & alasan keputusan final...'
                                                    }
                                                    className="w-full resize-none border-0 border-b-2 border-[#6E4A2E]/55 bg-transparent px-1 py-1 text-[11px] text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                                />
                                            </div>

                                            <div className="flex justify-end pt-0.5">
                                                <WoodButton
                                                    variant="compact"
                                                    type="submit"
                                                    disabled={evalForm.processing}
                                                >
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Gavel className="h-3.5 w-3.5" />
                                                        <span>
                                                            {isEn ? 'Seal Final Verdict' : 'Kunci Putusan Final'}
                                                        </span>
                                                    </span>
                                                </WoodButton>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>
                    );

                    return (
                        <div
                            role="dialog"
                            aria-modal="true"
                            onClick={() => openPanel(null)}
                            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-3 sm:p-6 scene-fade-in"
                        >
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="relative w-full max-w-[1040px]"
                            >
                                <button
                                    type="button"
                                    onClick={() => openPanel(null)}
                                    aria-label={isEn ? 'Close book' : 'Tutup kitab'}
                                    className="absolute -top-2 right-0 sm:right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4A15A]/60 bg-[#1B110C]/95 text-[#F6E3B0] shadow-lg transition-colors hover:bg-[#3A2115] cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>

                                <FantasyGrimoireBook
                                    leftPage={leftBookPage}
                                    rightPage={rightBookPage}
                                    bookmarks={bookBookmarks}
                                    activeBookmarkId={activePanel}
                                    onSelectBookmark={(id) => openPanel(id as ActivePanel)}
                                    canPrev={currentPage > 1}
                                    canNext={currentPage < totalPages}
                                    onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
                                    onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    pageLabel={`${chapterTitle} · ${isEn ? 'Page' : 'Hal'} ${currentPage}/${totalPages}`}
                                    spreadKey={`${activePanel}-${currentPage}-${selectedStudent?.id ?? 'none'}`}
                                />
                            </div>
                        </div>
                    );
                })()}
            </div>
        </>
    );
}
