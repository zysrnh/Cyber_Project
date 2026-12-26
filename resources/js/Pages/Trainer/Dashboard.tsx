import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Send,
    X,
} from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { NormalTrainerDashboard } from '@/Components/Trainer/NormalTrainerDashboard';
import { runInkViewTransition } from '@/lib/inkTransition';
import { renderTextWithLinks } from '@/lib/linkifyText';
import type { LandingLang, LandingMode, LandingTime } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
import type {
    TrainerDashboardProps,
    TrainerReportItem,
    TrainerStudent,
} from '@/types/trainer';

type ActivePanel = 'students' | 'themes' | 'logs' | 'reports' | null;

interface ParallaxLayer {
    key: string;
    src: string;
    depth: number;
    zClass: string;
}

const ROOM_LAYERS: ParallaxLayer[] = [
    { key: 'room-bg', src: '/landing/trainer/room-bg.webp', depth: 4, zClass: 'z-[1]' },
    { key: 'prop-bed', src: '/landing/trainer/prop-bed.webp', depth: 9, zClass: 'z-[2]' },
    { key: 'quest-board-empty', src: '/landing/trainer/quest-board-empty.webp', depth: 11, zClass: 'z-[3]' },
    { key: 'window-left', src: '/landing/trainer/window-left.webp', depth: 14, zClass: 'z-[4]' },
    { key: 'window-right', src: '/landing/trainer/window-right.webp', depth: 14, zClass: 'z-[4]' },
    { key: 'front-table', src: '/landing/trainer/front-table.webp', depth: 18, zClass: 'z-[5]' },
    { key: 'desk-papers-left', src: '/landing/trainer/desk-papers-left.webp', depth: 21, zClass: 'z-[6]' },
    { key: 'desk-papers-right', src: '/landing/trainer/desk-papers-right.webp', depth: 21, zClass: 'z-[6]' },
    { key: 'desk-candle', src: '/landing/trainer/desk-candle.webp', depth: 23, zClass: 'z-[7]' },
];

const PAGE_SIZE = 6;

const WINDOW_VISTA_LAYERS = [
    { key: 'sky', src: '/landing/dashboard/window-vista-sky.webp' },
    { key: 'far-peaks', src: '/landing/dashboard/window-vista-far-peaks.webp' },
    { key: 'mid-peaks', src: '/landing/dashboard/window-vista-mid-peaks.webp' },
    { key: 'valley', src: '/landing/dashboard/window-vista-valley.webp' },
    { key: 'cliffs', src: '/landing/dashboard/window-vista-cliffs.webp' },
];

export default function TrainerDashboard(props: TrainerDashboardProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const { students, themes, recentLogs, recentReports, summary } = props;

    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [timeMode, setTimeMode] = useState<LandingTime>(() => {
        if (typeof window === 'undefined') return 'night';
        return window.localStorage.getItem('landing_time') === 'sunset' ? 'sunset' : 'night';
    });
    const [isWindowOpen, setIsWindowOpen] = useState(true);
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const [activePanel, setActivePanel] = useState<ActivePanel>(null);
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
    const [selectedReport, setSelectedReport] = useState<TrainerReportItem | null>(null);
    const [studentSubTab, setStudentSubTab] = useState<'feedback' | 'logs' | 'reports'>('feedback');
    const [focusedDockIndex, setFocusedDockIndex] = useState(0);
    const [page, setPage] = useState(1);

    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
    const feedbackForm = useForm({ message: '' });

    const selectedStudent: TrainerStudent | null = useMemo(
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
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);

    useEffect(() => {
        ROOM_LAYERS.forEach((layer) => {
            const img = new Image();
            img.src = layer.src;
        });
        const paper = new Image();
        paper.src = '/landing/login/register-parchment.webp';
    }, []);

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
        setSelectedStudentId(null);
        setSelectedReport(null);
        setStudentSubTab('feedback');
        setPage(1);
        setActivePanel(panel);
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
    const isNight = timeMode === 'night';
    const userName = auth.user?.name ?? (isEn ? 'Trainer' : 'Mentor Teknis');

    const dockItems = useMemo(
        () => [
            {
                key: 'students',
                highlightKey: 'paper-mentees',
                label: isEn ? `Main Quest (${summary.totalStudents})` : `Main Quest (${summary.totalStudents})`,
                onOpen: () => openPanel('students'),
            },
            {
                key: 'themes',
                highlightKey: 'paper-themes',
                label: isEn ? 'Project Themes' : 'Tema Project',
                onOpen: () => openPanel('themes'),
            },
            {
                key: 'logs',
                highlightKey: 'paper-quests',
                label: isEn ? `Quest Proofs (${summary.totalCompletedQuests})` : `Bukti Quest (${summary.totalCompletedQuests})`,
                onOpen: () => openPanel('logs'),
            },
            {
                key: 'reports',
                highlightKey: 'desk-papers-right',
                label: isEn ? 'Student Reports' : 'Laporan Siswa',
                onOpen: () => openPanel('reports'),
            },
        ],
        [isEn, summary.totalStudents, summary.totalCompletedQuests],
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
        if (activePanel === 'students' && !selectedStudent) {
            return Math.max(1, Math.ceil(students.length / PAGE_SIZE));
        }
        if (activePanel === 'themes') return Math.max(1, Math.ceil(themes.length / PAGE_SIZE));
        if (activePanel === 'logs') return Math.max(1, Math.ceil(recentLogs.length / PAGE_SIZE));
        if (activePanel === 'reports' && !selectedReport) {
            return Math.max(1, Math.ceil(recentReports.length / PAGE_SIZE));
        }
        return 1;
    }, [activePanel, selectedStudent, selectedReport, students.length, themes.length, recentLogs.length, recentReports.length]);

    const currentPage = Math.min(page, totalPages);

    if (mode === 'normal') {
        return (
            <>
                <Head title={isEn ? 'Technical Mentor — CyberTavern' : 'Mentor Teknis — CyberTavern'} />
                <NormalTrainerDashboard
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
        if (hoveredKey === 'paper-mentees') {
            return isEn
                ? 'Main Quest Roster · Inspect student project progress & send feedback'
                : 'Progres Main Quest · Pantau project siswa & kirim feedback bimbingan';
        }
        if (hoveredKey === 'paper-themes') {
            return isEn
                ? 'Project Themes · View active Main Quest themes'
                : 'Tema Main Quest · Lihat daftar tema project yang diambil siswa';
        }
        if (hoveredKey === 'paper-quests') {
            return isEn
                ? 'Quest Proofs · Inspect completed quests & proof images'
                : 'Bukti Quest · Cek riwayat quest selesai & lampiran bukti';
        }
        if (hoveredKey === 'paper-divisions') {
            return isEn
                ? 'Division Spread · Inspect mentees by division'
                : 'Sebaran Divisi · Pantau siswa bimbingan per divisi';
        }
        if (hoveredKey === 'paper-feedbacks') {
            return isEn
                ? 'Mentor Notes · Send guidance feedback to mentees'
                : 'Catatan Bimbingan · Kirim feedback untuk progres siswa';
        }
        if (hoveredKey === 'desk-papers-left') {
            return isEn
                ? 'Desk Ledger · Open Main Quest progress & feedback'
                : 'Catatan Meja · Buka progres Main Quest & kirim feedback';
        }
        if (hoveredKey === 'desk-papers-right') {
            return isEn
                ? 'Field Reports · Read student project & WordPress reports'
                : 'Laporan Siswa · Baca laporan & link WordPress siswa';
        }
        if (hoveredKey === 'window-left' || hoveredKey === 'window-right') {
            return isWindowOpen
                ? isEn
                    ? 'Window Shutters · Click to close shutters'
                    : 'Daun Jendela · Klik untuk menutup jendela'
                : isEn
                  ? 'Window Shutters · Click to open shutters'
                  : 'Daun Jendela · Klik untuk membuka jendela';
        }
        return isEn
            ? 'Click any pinned note on the board or desk papers to inspect Main Quests'
            : 'Klik kertas di papan atau catatan di meja untuk pantau Main Quest & kirim feedback';
    })();

    const pagedStudents = students.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedThemes = themes.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedLogs = recentLogs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const pagedReports = recentReports.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return (
        <>
            <Head title={isEn ? 'Mentor Quarters — CyberTavern' : 'Ruang Mentor — CyberTavern'} />

            <div className="landing-theme relative h-[100dvh] w-full overflow-hidden bg-[#120A07] text-[#FFF3DC] select-none">
                {/* LAYER 0: Outdoor Mountain Valley Vista inside arched right window (Day without moon vs Night with moon) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-0"
                >
                    <div
                        className="absolute overflow-hidden"
                        style={{
                            left: '82%',
                            top: '16.5%',
                            width: '15%',
                            height: '54%',
                        }}
                    >
                        {WINDOW_VISTA_LAYERS.map((vista) => (
                            <img
                                key={vista.key}
                                src={vista.src}
                                alt=""
                                draggable={false}
                                className={`absolute inset-0 h-full w-full object-cover object-center transition-[filter] duration-700 ${
                                    isNight ? 'brightness-[0.42] saturate-[0.75]' : 'brightness-[1.06] saturate-[1.08]'
                                }`}
                            />
                        ))}
                        <div
                            className={`absolute inset-0 transition-opacity duration-700 ${
                                isNight ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(to bottom, rgba(10, 14, 34, 0.62) 0%, rgba(14, 18, 42, 0.35) 55%, rgba(8, 10, 24, 0.45) 100%)',
                                    mixBlendMode: 'multiply',
                                }}
                            />
                            <span
                                className="absolute left-[48%] top-[16%] h-5 w-5 rounded-full"
                                style={{
                                    boxShadow: 'inset -5px -2px 0 0 #F9EAC3',
                                    filter: 'drop-shadow(0 0 8px rgba(246,227,176,0.75))',
                                }}
                            />
                        </div>
                        {/* Wood backing seal when shutters close so zero sky leaks at arch edges */}
                        <div
                            className={`absolute inset-0 bg-[#2C180E] transition-opacity duration-500 ${
                                isWindowOpen ? 'opacity-0' : 'opacity-95'
                            }`}
                        />
                    </div>
                </div>

                {/* 9-Layer Parallax Room */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    {ROOM_LAYERS.map((layer, index) => {
                        const isHighlighted = hoveredKey === layer.key;
                        const isLeftShutter = layer.key === 'window-left';
                        const isRightShutter = layer.key === 'window-right';
                        const shutterTransform =
                            isLeftShutter && !isWindowOpen
                                ? 'perspective(1400px) rotateY(152deg) scaleX(0.68) skewY(-3deg) translateY(2.6%)'
                                : isRightShutter && !isWindowOpen
                                  ? 'perspective(1400px) rotateY(-150deg) scaleX(1.2) skewY(2deg) translateY(1%)'
                                  : isHighlighted
                                    ? 'scale(1.012)'
                                    : undefined;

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
                                    className="block h-full w-full object-cover object-center transition-[filter,transform] duration-500 ease-out"
                                    style={{
                                        transformOrigin: isLeftShutter
                                            ? '84.1% 43%'
                                            : isRightShutter
                                              ? '95.0% 42%'
                                              : undefined,
                                        filter: isHighlighted
                                            ? 'drop-shadow(0 0 14px rgba(255, 224, 130, 0.96)) brightness(1.16) saturate(1.08)'
                                            : layer.key === 'desk-candle' && (isNight || !isWindowOpen)
                                              ? 'drop-shadow(0 0 22px rgba(255, 190, 95, 0.72)) brightness(1.08)'
                                              : !isNight && isWindowOpen
                                                ? 'brightness(1.08) saturate(1.06)'
                                                : 'brightness(0.9) saturate(0.95)',
                                        transform: shutterTransform,
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Day/Sunset Window Sunbeam & Ambient Lighting (only when window is open) */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-700 ${
                        !isNight && isWindowOpen ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                        background:
                            'radial-gradient(ellipse 32% 52% at 92% 45%, rgba(255, 214, 135, 0.36) 0%, rgba(255, 178, 86, 0.16) 45%, transparent 78%), linear-gradient(245deg, rgba(255, 215, 140, 0.14) 0%, transparent 52%)',
                        mixBlendMode: 'screen',
                    }}
                />

                {/* Ambient vignette */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-10 transition-all duration-700"
                    style={{
                        background:
                            isNight || !isWindowOpen
                                ? 'radial-gradient(ellipse 75% 75% at 50% 50%, rgba(0,0,0,0.06) 0%, rgba(8,10,22,0.54) 100%)'
                                : 'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(255,210,130,0.04) 0%, rgba(16,10,6,0.34) 100%)',
                    }}
                />

                {/* Top Navigation Bar */}
                <header className="pointer-events-none fixed top-0 inset-x-0 z-40 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.84)] to-transparent">
                    <div className="pointer-events-auto flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="font-cinzel text-[13px] sm:text-[20px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0 drop-shadow-[0_2px_6px_rgba(12,6,4,0.75)]"
                        >
                            CyberTavern
                        </Link>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-2 sm:gap-4 md:gap-6 shrink-0">
                        <nav
                            aria-label={isEn ? 'Mentor Navigation' : 'Navigasi Mentor'}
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
                                onClick={() => setTimeMode((t) => (t === 'night' ? 'sunset' : 'night'))}
                                aria-label={
                                    isNight
                                        ? isEn
                                            ? 'Daylight Mode'
                                            : 'Mode Siang'
                                        : isEn
                                          ? 'Night Mode'
                                          : 'Mode Malam'
                                }
                                className="nav-thin-btn h-8 w-8 sm:h-10 sm:w-10"
                            >
                                <img
                                    src={
                                        isNight
                                            ? '/landing/ui/nav-time-moon.webp'
                                            : '/landing/ui/nav-time-sun.webp'
                                    }
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                                <span role="tooltip" className="wood-tooltip hidden sm:block">
                                    {isNight
                                        ? isEn
                                            ? 'Daylight Mode'
                                            : 'Mode Siang'
                                        : isEn
                                          ? 'Night Mode'
                                          : 'Mode Malam'}
                                </span>
                            </button>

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

                {/* Role & Hover HUD */}
                <div className="pointer-events-none fixed top-[66px] sm:top-[74px] left-3 sm:left-6 md:left-12 z-30 max-w-xl">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F0BE6E] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {isEn ? 'Trainer' : 'Mentor Teknis'} · {userName}
                    </p>
                    <p className="font-sans text-[11.5px] text-[#FFF3DC]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {hudHint}
                    </p>
                </div>

                {/* 5 Pinned Papers inside Empty Wooden Board + Desk Paper Hitboxes */}
                <div className="fixed inset-0 z-20 pointer-events-none">
                    <div className="pointer-events-auto fixed left-[31%] top-[26.5%] w-[38%] h-[36%] flex flex-col justify-center gap-2 sm:gap-3 px-2 sm:px-3">
                        {/* Top Row: 3 Papers */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-3.5 items-center">
                            {[
                                {
                                    key: 'paper-mentees',
                                    src: '/landing/board/paper-1.webp',
                                    rotate: '-2deg',
                                    eyebrow: isEn ? 'Mentees' : 'Siswa Bimbingan',
                                    value: String(summary.totalStudents),
                                    sub: `${summary.withMainQuest} ${isEn ? 'on Main Quest' : 'ambil Main Quest'}`,
                                    onClick: () => openPanel('students'),
                                },
                                {
                                    key: 'paper-themes',
                                    src: '/landing/board/paper-2.webp',
                                    rotate: '1.2deg',
                                    eyebrow: isEn ? 'Project Themes' : 'Tema Project',
                                    value: String(themes.length),
                                    sub: isEn ? 'Active Main Quests' : 'Tema Main Quest',
                                    onClick: () => openPanel('themes'),
                                },
                                {
                                    key: 'paper-quests',
                                    src: '/landing/board/paper-3.webp',
                                    rotate: '1.8deg',
                                    eyebrow: isEn ? 'Quest Proofs' : 'Quest Selesai',
                                    value: String(summary.totalCompletedQuests),
                                    sub: `${summary.totalXpEarned} XP`,
                                    onClick: () => openPanel('logs'),
                                },
                            ].map((item) => {
                                const isLit = hoveredKey === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onMouseEnter={() => setHoveredKey(item.key)}
                                        onMouseLeave={() =>
                                            setHoveredKey((p) => (p === item.key ? null : p))
                                        }
                                        onClick={item.onClick}
                                        style={{
                                            transform: isLit
                                                ? 'translateY(-6px) scale(1.05) rotate(0deg)'
                                                : `rotate(${item.rotate})`,
                                            filter: isLit
                                                ? 'drop-shadow(0 14px 24px rgba(10,5,3,0.82)) drop-shadow(0 0 16px rgba(255,222,128,0.78)) brightness(1.08)'
                                                : 'drop-shadow(0 8px 14px rgba(10,5,3,0.68))',
                                            containerType: 'inline-size',
                                        }}
                                        className={`group relative w-full aspect-[720/493] text-left cursor-pointer transition-[transform,filter] duration-200 focus:outline-none ${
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
                                    </button>
                                );
                            })}
                        </div>

                        {/* Bottom Row: 2 Papers */}
                        <div className="flex justify-center gap-3 sm:gap-5 items-center">
                            {[
                                {
                                    key: 'paper-divisions',
                                    src: '/landing/board/paper-4.webp',
                                    rotate: '1.4deg',
                                    eyebrow: isEn ? 'Divisions' : 'Sebaran Divisi',
                                    value: `${summary.progCount} / ${summary.dkvCount} / ${summary.dmCount}`,
                                    sub: 'Prog · DKV · Digital',
                                    onClick: () => openPanel('students'),
                                },
                                {
                                    key: 'paper-feedbacks',
                                    src: '/landing/board/paper-5.webp',
                                    rotate: '-1.6deg',
                                    eyebrow: isEn ? 'Mentor Feedback' : 'Feedback Mentor',
                                    value: String(summary.totalFeedbacks),
                                    sub: isEn ? 'Click to guide mentees' : 'Klik untuk beri arahan',
                                    onClick: () => openPanel('students'),
                                },
                            ].map((item) => {
                                const isLit = hoveredKey === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onMouseEnter={() => setHoveredKey(item.key)}
                                        onMouseLeave={() =>
                                            setHoveredKey((p) => (p === item.key ? null : p))
                                        }
                                        onClick={item.onClick}
                                        style={{
                                            transform: isLit
                                                ? 'translateY(-6px) scale(1.05) rotate(0deg)'
                                                : `rotate(${item.rotate})`,
                                            filter: isLit
                                                ? 'drop-shadow(0 14px 24px rgba(10,5,3,0.82)) drop-shadow(0 0 16px rgba(255,222,128,0.78)) brightness(1.08)'
                                                : 'drop-shadow(0 8px 14px rgba(10,5,3,0.68))',
                                            containerType: 'inline-size',
                                        }}
                                        className={`group relative w-[33%] aspect-[720/493] text-left cursor-pointer transition-[transform,filter] duration-200 focus:outline-none ${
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
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Desk Papers Left -> Main Quest Progress & Feedback */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-papers-left')}
                        onMouseLeave={() =>
                            setHoveredKey((p) => (p === 'desk-papers-left' ? null : p))
                        }
                        onClick={() => openPanel('students')}
                        aria-label="Main Quest Progress"
                        className="pointer-events-auto fixed left-[13%] top-[80%] w-[16%] h-[14%] cursor-pointer focus:outline-none"
                    />

                    {/* Desk Papers Right -> Student Reports */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('desk-papers-right')}
                        onMouseLeave={() =>
                            setHoveredKey((p) => (p === 'desk-papers-right' ? null : p))
                        }
                        onClick={() => openPanel('reports')}
                        aria-label="Student Reports"
                        className="pointer-events-auto fixed left-[75%] top-[80%] w-[16%] h-[14%] cursor-pointer focus:outline-none"
                    />

                    {/* Window Shutters Hitbox -> Click to open/close window shutters */}
                    <button
                        type="button"
                        onMouseEnter={() => setHoveredKey('window-left')}
                        onMouseLeave={() =>
                            setHoveredKey((p) => (p === 'window-left' ? null : p))
                        }
                        onClick={() => setIsWindowOpen((o) => !o)}
                        aria-label={isWindowOpen ? 'Close window shutters' : 'Open window shutters'}
                        className="pointer-events-auto fixed left-[77%] top-[18%] w-[23%] h-[55%] cursor-pointer focus:outline-none"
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
                            setSelectedStudentId(null);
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
                                        Cyberlabs · Mentor Teknis
                                    </p>
                                    <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#24130A]">
                                        {selectedReport
                                            ? selectedReport.title
                                            : selectedStudent
                                              ? `${selectedStudent.name} · ${selectedStudent.main_quest_title ?? (isEn ? 'Main Quest' : 'Project Utama')}`
                                              : activePanel === 'students'
                                                ? isEn
                                                    ? 'Main Quest Progress & Feedback'
                                                    : 'Progres Main Quest & Feedback'
                                                : activePanel === 'themes'
                                                  ? isEn
                                                      ? 'Active Main Quest Themes'
                                                      : 'Tema Main Quest Aktif'
                                                  : activePanel === 'logs'
                                                    ? isEn
                                                        ? 'Recent Quest Proofs'
                                                        : 'Bukti Quest Terbaru'
                                                    : isEn
                                                      ? 'Student Reports'
                                                      : 'Laporan Project Siswa'}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActivePanel(null);
                                        setSelectedStudentId(null);
                                        setSelectedReport(null);
                                    }}
                                    aria-label="Close"
                                    className="rounded-full p-1.5 text-[#5C3A21] hover:bg-[#5C3A21]/12 transition-colors cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>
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
                                                {selectedReport.student_name ?? selectedStudent?.name ?? '-'} ·{' '}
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
                                                        className="max-h-40 rounded-[3px] border border-[#6E4A2E]/35 object-contain bg-black/5"
                                                    />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ) : selectedStudent ? (
                                    <div className="space-y-3 scene-fade-in">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedStudentId(null)}
                                                className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                            >
                                                <ArrowLeft className="h-3.5 w-3.5" />
                                                <span>{isEn ? 'Back to roster' : 'Kembali ke daftar'}</span>
                                            </button>
                                            <div className="flex items-center gap-4 border-b border-[#6E4A2E]/25 pb-1">
                                                {(
                                                    [
                                                        ['feedback', isEn ? 'Feedback' : 'Beri Feedback'],
                                                        ['logs', isEn ? 'Quest Proofs' : 'Bukti Quest'],
                                                        ['reports', isEn ? 'Reports' : 'Laporan'],
                                                    ] as const
                                                ).map(([k, lbl]) => (
                                                    <button
                                                        key={k}
                                                        type="button"
                                                        onClick={() => setStudentSubTab(k)}
                                                        className={`font-cinzel text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                                                            studentSubTab === k
                                                                ? 'text-[#6E2511] underline underline-offset-4'
                                                                : 'text-[#5C3A21]/70 hover:text-[#24130A]'
                                                        }`}
                                                    >
                                                        {lbl}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {studentSubTab === 'feedback' ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <form
                                                    onSubmit={(e) => {
                                                        e.preventDefault();
                                                        feedbackForm.post(
                                                            `/trainer/students/${selectedStudent.id}/feedback`,
                                                            {
                                                                onSuccess: () => feedbackForm.reset('message'),
                                                            },
                                                        );
                                                    }}
                                                    className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3.5 flex flex-col justify-between gap-2.5"
                                                >
                                                    <div>
                                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#7A351E]">
                                                            {selectedStudent.project_theme_name ?? 'Main Quest'} ·{' '}
                                                            {selectedStudent.total_xp} XP
                                                        </p>
                                                        <textarea
                                                            required
                                                            rows={4}
                                                            value={feedbackForm.data.message}
                                                            onChange={(e) =>
                                                                feedbackForm.setData('message', e.target.value)
                                                            }
                                                            placeholder={
                                                                isEn
                                                                    ? 'Write Main Quest guidance or feedback...'
                                                                    : 'Tulis arahan / feedback progres Main Quest...'
                                                            }
                                                            className="mt-2 w-full resize-none border-0 border-b-2 border-[#6E4A2E]/55 bg-transparent px-1 py-1 text-xs text-[#24130A] placeholder:text-[#6E4A2E]/60 focus:border-[#7A2A14] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <WoodButton
                                                            variant="compact"
                                                            type="submit"
                                                            disabled={feedbackForm.processing}
                                                        >
                                                            <span className="inline-flex items-center gap-1.5">
                                                                <Send className="h-3 w-3" />
                                                                <span>{isEn ? 'Send' : 'Kirim Feedback'}</span>
                                                            </span>
                                                        </WoodButton>
                                                    </div>
                                                </form>

                                                <div className="space-y-2">
                                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#5C3A21]">
                                                        {isEn ? 'Recent Feedback' : 'Riwayat Feedback'} (
                                                        {selectedStudent.feedbacks.length})
                                                    </p>
                                                    {selectedStudent.feedbacks.length === 0 ? (
                                                        <p className="text-[11px] text-[#5C3A21]">
                                                            {isEn ? 'No feedback sent yet.' : 'Belum ada feedback.'}
                                                        </p>
                                                    ) : (
                                                        selectedStudent.feedbacks.slice(0, 3).map((fb) => (
                                                            <div
                                                                key={fb.id}
                                                                className="rounded-[3px] border border-[#6E4A2E]/22 bg-[#5A3218]/[0.04] p-2.5 space-y-0.5"
                                                            >
                                                                <div className="flex justify-between text-[10px] text-[#5C3A21]">
                                                                    <span className="font-bold">{fb.trainer_name}</span>
                                                                    <span>{fb.created_at ?? '-'}</span>
                                                                </div>
                                                                <p className="text-[11.5px] leading-snug line-clamp-2">
                                                                    {fb.message}
                                                                </p>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        ) : studentSubTab === 'logs' ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {selectedStudent.recent_logs.slice(0, 4).map((log) => (
                                                    <div
                                                        key={log.id}
                                                        className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-2.5 flex items-start justify-between gap-2"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="font-bold truncate">{log.quest_title}</p>
                                                            <p className="text-[10.5px] text-[#5C3A21]">
                                                                +{log.xp_earned} XP · {log.completed_at ?? '-'}
                                                            </p>
                                                            {log.notes && (
                                                                <p className="text-[11px] line-clamp-2 mt-0.5">
                                                                    {renderTextWithLinks(log.notes)}
                                                                </p>
                                                            )}
                                                        </div>
                                                        {log.proof_image_url && (
                                                            <a
                                                                href={log.proof_image_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="shrink-0"
                                                            >
                                                                <img
                                                                    src={log.proof_image_url}
                                                                    alt={log.quest_title}
                                                                    className="h-12 w-16 rounded-[2px] border border-[#6E4A2E]/35 object-cover"
                                                                />
                                                            </a>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {selectedStudent.recent_reports.slice(0, 4).map((rep) => (
                                                    <button
                                                        key={rep.id}
                                                        type="button"
                                                        onClick={() => setSelectedReport(rep)}
                                                        className="text-left rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.09] p-2.5 space-y-1 cursor-pointer"
                                                    >
                                                        <div className="flex justify-between font-bold">
                                                            <span className="truncate">{rep.title}</span>
                                                            <span className="text-[10px] font-normal text-[#5C3A21]">
                                                                {rep.report_date ?? '-'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] line-clamp-2 text-[#3B2112]">
                                                            {rep.content}
                                                        </p>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : activePanel === 'students' ? (
                                    <div key={`st-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedStudents.map((s) => (
                                            <div
                                                key={s.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.08] px-3.5 py-2.5 flex flex-col justify-between gap-1.5 transition-all"
                                            >
                                                <div>
                                                    <p className="font-cinzel font-bold text-[12.5px] truncate">
                                                        {s.name}
                                                    </p>
                                                    <p className="text-[11px] font-semibold text-[#7A351E] truncate">
                                                        {s.main_quest_title ?? (isEn ? 'No project title' : 'Belum ada judul project')}
                                                    </p>
                                                    <p className="text-[10.5px] text-[#5C3A21] truncate">
                                                        {s.project_theme_name ?? '-'} · {s.division_label ?? '-'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-between pt-1 border-t border-[#6E4A2E]/15">
                                                    <span className="text-[11px] font-semibold">
                                                        {s.quests_done}/{s.quests_total} Quest · {s.total_xp} XP
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedStudentId(s.id);
                                                            setStudentSubTab('feedback');
                                                        }}
                                                        className="font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45 hover:border-[#7A2A14] cursor-pointer"
                                                    >
                                                        {isEn ? 'Feedback' : 'Beri Feedback'} ({s.feedbacks_count}) →
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : activePanel === 'themes' ? (
                                    <div key={`thm-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedThemes.map((t) => (
                                            <div
                                                key={t.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] px-3.5 py-3 flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-cinzel font-bold truncate">{t.name_rpg}</p>
                                                    <p className="text-[11px] text-[#5C3A21] truncate">{t.name_normal}</p>
                                                </div>
                                                <span className="font-cinzel text-xs font-bold text-[#6E2511] shrink-0">
                                                    {t.students_count} {isEn ? 'students' : 'siswa'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : activePanel === 'logs' ? (
                                    <div key={`lg-${currentPage}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in">
                                        {pagedLogs.map((log) => (
                                            <div
                                                key={log.id}
                                                className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-3 flex items-start justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-bold truncate">{log.student_name}</p>
                                                    <p className="font-semibold text-[#7A351E] truncate">
                                                        {log.quest_title} (+{log.xp_earned} XP)
                                                    </p>
                                                    <p className="text-[10.5px] text-[#5C3A21]">{log.completed_at ?? '-'}</p>
                                                </div>
                                                {log.proof_image_url && (
                                                    <a
                                                        href={log.proof_image_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="shrink-0"
                                                    >
                                                        <img
                                                            src={log.proof_image_url}
                                                            alt={log.quest_title}
                                                            className="h-12 w-16 rounded-[2px] border border-[#6E4A2E]/35 object-cover"
                                                        />
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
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
                                                    <p className="text-[#3B2112] leading-snug line-clamp-2 mt-0.5">
                                                        {rep.content}
                                                    </p>
                                                </div>
                                                <span className="self-end font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45">
                                                    {isEn ? 'Read Detail →' : 'Detail →'}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Pagination Footer */}
                            {!selectedStudent && !selectedReport && totalPages > 1 && (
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
