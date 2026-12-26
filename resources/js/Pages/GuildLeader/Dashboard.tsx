import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Compass,
    LogOut,
    ScrollText,
    Users,
    X,
} from 'lucide-react';
import { NormalGuildLeaderDashboard } from '@/Components/GuildLeader/NormalGuildLeaderDashboard';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
import type {
    GuildLeaderDashboardProps,
    GuildLeaderStudent,
} from '@/types/guildLeader';

type SceneView = 'room' | 'table';
type ActivePanel = 'students' | 'reports' | 'periods' | 'summary' | null;

interface ParallaxLayer {
    key: string;
    src: string;
    depth: number;
    zClass: string;
}

const ROOM_LAYERS: ParallaxLayer[] = [
    { key: 'room-bg', src: '/landing/guild-leader/room-bg.webp', depth: 4, zClass: 'z-[1]' },
    { key: 'quest-board-empty', src: '/landing/guild-leader/quest-board-empty.webp', depth: 10, zClass: 'z-[2]' },
    { key: 'left-rack', src: '/landing/guild-leader/left-rack.webp', depth: 14, zClass: 'z-[3]' },
    { key: 'right-rack', src: '/landing/guild-leader/right-rack.webp', depth: 14, zClass: 'z-[4]' },
    { key: 'front-table', src: '/landing/guild-leader/front-table.webp', depth: 20, zClass: 'z-[5]' },
];

const TABLE_LAYERS: ParallaxLayer[] = [
    { key: 'topdown-table', src: '/landing/guild-leader/topdown-table.webp', depth: 5, zClass: 'z-[1]' },
    { key: 'prop-map', src: '/landing/guild-leader/prop-map.webp', depth: 12, zClass: 'z-[2]' },
    { key: 'prop-scroll', src: '/landing/guild-leader/prop-scroll.webp', depth: 15, zClass: 'z-[3]' },
    { key: 'prop-compass', src: '/landing/guild-leader/prop-compass.webp', depth: 16, zClass: 'z-[4]' },
    { key: 'prop-pouch', src: '/landing/guild-leader/prop-pouch.webp', depth: 18, zClass: 'z-[5]' },
    { key: 'prop-coins', src: '/landing/guild-leader/prop-coins.webp', depth: 20, zClass: 'z-[6]' },
];

const PAGE_SIZE = 4;

export default function GuildLeaderDashboard(props: GuildLeaderDashboardProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const { guild, periods, students, recentReports, summary } = props;

    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal'
            ? 'normal'
            : 'rpg';
    });
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [sceneView, setSceneView] = useState<SceneView>('room');
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const [activePanel, setActivePanel] = useState<ActivePanel>(null);
    const [selectedStudent, setSelectedStudent] =
        useState<GuildLeaderStudent | null>(null);
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [page, setPage] = useState(1);

    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    useEffect(() => {
        [...ROOM_LAYERS, ...TABLE_LAYERS].forEach((layer) => {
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
            const layers = sceneView === 'room' ? ROOM_LAYERS : TABLE_LAYERS;
            layers.forEach((layer, idx) => {
                const el = layerRefs.current[idx];
                if (!el) return;
                el.style.transform = `translate3d(${(-nx * layer.depth).toFixed(1)}px, ${(-ny * layer.depth * 0.7).toFixed(1)}px, 0) scale(1.05)`;
            });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
    }, [mode, sceneView]);

    const openPanel = (panel: ActivePanel) => {
        setSelectedStudent(null);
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
    const userName = auth.user?.name ?? (isEn ? 'Guild Leader' : 'Pembina Sekolah');

    const divisionCounts = useMemo(() => {
        return {
            dkv: students.filter((s) => s.division === 'dkv').length,
            dm: students.filter((s) => s.division === 'digital_marketer').length,
            prog: students.filter((s) => s.division === 'programmer').length,
        };
    }, [students]);

    const activePeriod = useMemo(
        () => periods.find((p) => p.is_active) ?? periods[0] ?? null,
        [periods],
    );

    const questTotals = useMemo(() => {
        const done = students.reduce((acc, s) => acc + s.quests_done, 0);
        const total = students.reduce((acc, s) => acc + s.quests_total, 0);
        return { done, total };
    }, [students]);

    const filteredStudents = useMemo(() => {
        if (divisionFilter === 'all') return students;
        return students.filter((s) => s.division === divisionFilter);
    }, [students, divisionFilter]);

    // Paginated items per active view so paper modal NEVER overflows or shows a scrollbar
    const totalPages = useMemo(() => {
        if (activePanel === 'students' && !selectedStudent) {
            return Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
        }
        if (activePanel === 'students' && selectedStudent) {
            return Math.max(1, Math.ceil(selectedStudent.recent_reports.length / PAGE_SIZE));
        }
        if (activePanel === 'reports') {
            return Math.max(1, Math.ceil(recentReports.length / PAGE_SIZE));
        }
        if (activePanel === 'periods') {
            return Math.max(1, Math.ceil(periods.length / PAGE_SIZE));
        }
        return 1;
    }, [activePanel, selectedStudent, filteredStudents.length, recentReports.length, periods.length]);

    const currentPage = Math.min(page, totalPages);

    const pagedStudents = useMemo(
        () => filteredStudents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [filteredStudents, currentPage],
    );

    const pagedStudentReports = useMemo(
        () =>
            selectedStudent
                ? selectedStudent.recent_reports.slice(
                      (currentPage - 1) * PAGE_SIZE,
                      currentPage * PAGE_SIZE,
                  )
                : [],
        [selectedStudent, currentPage],
    );

    const pagedReports = useMemo(
        () => recentReports.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [recentReports, currentPage],
    );

    const pagedPeriods = useMemo(
        () => periods.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [periods, currentPage],
    );

    if (mode === 'normal') {
        return (
            <>
                <Head
                    title={
                        isEn
                            ? 'School Supervisor Dashboard — CyberTavern'
                            : 'Dashboard Pembina Sekolah — CyberTavern'
                    }
                />
                <NormalGuildLeaderDashboard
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

    const activeLayers = sceneView === 'room' ? ROOM_LAYERS : TABLE_LAYERS;

    const hudHint = (() => {
        if (hoveredKey === 'front-table') {
            return isEn
                ? 'Supervisor Desk · Click to inspect the top-down desk'
                : 'Meja Pembina · Klik untuk masuk ke tampilan meja top-down';
        }
        if (hoveredKey === 'prop-map') {
            return isEn
                ? 'Guild Map · Open student roster & divisions'
                : 'Peta Guild · Buka daftar siswa PKL & divisi';
        }
        if (hoveredKey === 'prop-scroll') {
            return isEn
                ? 'Field Scrolls · Open latest daily student reports'
                : 'Gulungan Laporan · Buka laporan harian siswa terbaru';
        }
        if (hoveredKey === 'prop-compass') {
            return isEn
                ? 'Brass Compass · Check active PKL periods'
                : 'Kompas · Cek periode PKL aktif';
        }
        if (hoveredKey === 'prop-pouch' || hoveredKey === 'prop-coins') {
            return isEn
                ? 'Guild Treasury · View attendance & report summary'
                : 'Ringkasan Guild · Lihat statistik keaktifan & laporan';
        }
        return sceneView === 'room'
            ? isEn
                ? 'Click any pinned note on the Quest Board, or click the Front Desk'
                : 'Klik kertas di Papan Quest untuk detail, atau klik Meja Depan'
            : isEn
              ? 'Click the Map, Scroll, Compass, or Coin Pouch on the desk'
              : 'Klik Peta, Gulungan, Kompas, atau Kantong Koin di atas meja';
    })();

    return (
        <>
            <Head
                title={
                    isEn
                        ? 'Guild Leader Hall — CyberTavern'
                        : 'Ruang Pembina Sekolah — CyberTavern'
                }
            />

            <div className="landing-theme relative h-[100dvh] w-full overflow-hidden bg-[#120A07] text-[#FFF3DC] select-none">
                {/* Parallax Background & Interactive Layers */}
                <div className="fixed inset-0 z-0 pointer-events-none">
                    {activeLayers.map((layer, index) => {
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
                                    className="block h-full w-full object-cover object-center transition-[filter,opacity] duration-300"
                                    style={{
                                        filter: isHighlighted
                                            ? 'drop-shadow(0 0 14px rgba(255, 224, 130, 0.96)) brightness(1.16) saturate(1.08)'
                                            : undefined,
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
                            'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.04) 0%, rgba(12,7,4,0.42) 100%)',
                    }}
                />

                {/* Top Navigation Bar */}
                <header className="fixed top-0 inset-x-0 z-40 flex items-center justify-between gap-4 px-5 sm:px-8 py-3.5 bg-gradient-to-b from-[#0E0704]/85 via-[#0E0704]/45 to-transparent">
                    <div className="flex items-center gap-3 min-w-0">
                        {sceneView === 'table' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setActivePanel(null);
                                    setHoveredKey(null);
                                    setSceneView('room');
                                }}
                                className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Back to Hall' : 'Kembali ke Ruang'}</span>
                            </button>
                        )}
                        <div className="min-w-0">
                            <p className="font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#F0BE6E] truncate">
                                {isEn ? 'Guild Leader' : 'Pembina Sekolah'} ·{' '}
                                {guild?.name ?? userName}
                            </p>
                            <p className="font-sans text-xs text-[#FFF3DC]/85 truncate">
                                {hudHint}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <div className="nav-thin-lang" role="group" aria-label="Language">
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
                            aria-label={
                                isEn ? 'Switch to Normal Mode' : 'Beralih ke Mode Normal'
                            }
                            className="nav-thin-btn h-9 w-9 transition-transform duration-150 hover:scale-105"
                        >
                            <img
                                src="/landing/ui/nav-mode-rpg.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03]"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                                {isEn ? 'Sign Out' : 'Keluar'}
                            </span>
                        </button>
                    </div>
                </header>

                {/* ROOM VIEW: 5 Pinned Overview Notes directly inside the empty wooden Quest Board + Front Desk Hitbox */}
                {sceneView === 'room' ? (
                    <div className="fixed inset-0 z-20 pointer-events-none">
                        {/* Pinned Overview Notes inside Board area */}
                        <div className="pointer-events-auto fixed left-[25%] top-[19.5%] w-[50%] h-[39%] flex flex-col justify-center gap-2.5 sm:gap-3.5 px-2 sm:px-4">
                            {/* Top Row: 3 Pinned Notes */}
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                                {/* Note 1: Students */}
                                <button
                                    type="button"
                                    onClick={() => openPanel('students')}
                                    className="group relative -rotate-[1.5deg] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer text-left rounded-[2px] border border-[#8E6239]/75 bg-[#EAD3A6] px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-[0_6px_14px_rgba(0,0,0,0.55)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.72)] focus:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-[#3B1D0E] bg-[#8B3A1E] shadow-sm"
                                    />
                                    <p className="font-cinzel text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                                        {isEn ? 'PKL Students' : 'Siswa PKL'}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-lg sm:text-2xl font-bold text-[#24130A] leading-none">
                                        {summary.totalStudents}
                                    </p>
                                    <p className="mt-1 text-[9.5px] sm:text-[11px] font-medium text-[#4A2E1B] truncate">
                                        {summary.activeStudents}{' '}
                                        {isEn ? 'active' : 'aktif'} ·{' '}
                                        {summary.onboardedStudents}{' '}
                                        {isEn ? 'placed' : 'berdivisi'}
                                    </p>
                                </button>

                                {/* Note 2: Divisions */}
                                <button
                                    type="button"
                                    onClick={() => openPanel('students')}
                                    className="group relative rotate-[0.8deg] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer text-left rounded-[2px] border border-[#8E6239]/75 bg-[#EBD5AA] px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-[0_6px_14px_rgba(0,0,0,0.55)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.72)] focus:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-[#3B1D0E] bg-[#8B3A1E] shadow-sm"
                                    />
                                    <p className="font-cinzel text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                                        {isEn ? 'Divisions' : 'Sebaran Divisi'}
                                    </p>
                                    <div className="mt-1 space-y-0.5 text-[9.5px] sm:text-[11px] font-semibold text-[#24130A]">
                                        <p className="flex justify-between">
                                            <span>Programmer</span>
                                            <span>{divisionCounts.prog}</span>
                                        </p>
                                        <p className="flex justify-between">
                                            <span>DKV / Digital</span>
                                            <span>
                                                {divisionCounts.dkv} / {divisionCounts.dm}
                                            </span>
                                        </p>
                                    </div>
                                </button>

                                {/* Note 3: Daily Reports */}
                                <button
                                    type="button"
                                    onClick={() => openPanel('reports')}
                                    className="group relative rotate-[1.4deg] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer text-left rounded-[2px] border border-[#8E6239]/75 bg-[#E8CF9F] px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-[0_6px_14px_rgba(0,0,0,0.55)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.72)] focus:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-[#3B1D0E] bg-[#8B3A1E] shadow-sm"
                                    />
                                    <p className="font-cinzel text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                                        {isEn ? 'Daily Reports' : 'Laporan Harian'}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-lg sm:text-2xl font-bold text-[#24130A] leading-none">
                                        {summary.totalReports}
                                    </p>
                                    <p className="mt-1 text-[9.5px] sm:text-[11px] font-medium text-[#4A2E1B] truncate">
                                        {summary.todayReports}{' '}
                                        {isEn ? 'submitted today' : 'masuk hari ini'}
                                    </p>
                                </button>
                            </div>

                            {/* Bottom Row: 2 Pinned Notes */}
                            <div className="grid grid-cols-2 gap-3 sm:gap-5 px-4 sm:px-10">
                                {/* Note 4: Active Period */}
                                <button
                                    type="button"
                                    onClick={() => openPanel('periods')}
                                    className="group relative rotate-[1deg] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer text-left rounded-[2px] border border-[#8E6239]/75 bg-[#EBD5AA] px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_6px_14px_rgba(0,0,0,0.55)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.72)] focus:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-[#3B1D0E] bg-[#8B3A1E] shadow-sm"
                                    />
                                    <p className="font-cinzel text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                                        {isEn ? 'Active Period' : 'Periode PKL Aktif'}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-xs sm:text-sm font-bold text-[#24130A] truncate">
                                        {activePeriod?.name ??
                                            (isEn ? 'No active period' : 'Belum ada periode')}
                                    </p>
                                    <p className="mt-0.5 text-[9.5px] sm:text-[10.5px] text-[#4A2E1B] truncate">
                                        {activePeriod
                                            ? `${activePeriod.starts_at ?? '-'} — ${activePeriod.ends_at ?? '-'}`
                                            : isEn
                                              ? 'Click to inspect periods'
                                              : 'Klik untuk lihat daftar periode'}
                                    </p>
                                </button>

                                {/* Note 5: Quest Progress */}
                                <button
                                    type="button"
                                    onClick={() => openPanel('students')}
                                    className="group relative -rotate-[1.1deg] hover:rotate-0 hover:-translate-y-1.5 transition-all duration-200 cursor-pointer text-left rounded-[2px] border border-[#8E6239]/75 bg-[#E7CE9D] px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_6px_14px_rgba(0,0,0,0.55)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.72)] focus:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-[#3B1D0E] bg-[#8B3A1E] shadow-sm"
                                    />
                                    <p className="font-cinzel text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7A351E]">
                                        {isEn ? 'Quest Completion' : 'Progres Quest Siswa'}
                                    </p>
                                    <p className="mt-0.5 font-cinzel text-xs sm:text-sm font-bold text-[#24130A]">
                                        {questTotals.done} / {questTotals.total}{' '}
                                        <span className="font-sans text-[10px] font-medium text-[#4A2E1B]">
                                            {isEn ? 'quests cleared' : 'quest selesai'}
                                        </span>
                                    </p>
                                    <p className="mt-0.5 text-[9.5px] sm:text-[10.5px] text-[#7A351E] font-semibold">
                                        {isEn
                                            ? 'Click to open student roster →'
                                            : 'Klik untuk buka daftar siswa →'}
                                    </p>
                                </button>
                            </div>
                        </div>

                        {/* Front Desk Hitbox -> switches to Top-Down Table */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('front-table')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'front-table' ? null : prev,
                                )
                            }
                            onClick={() => {
                                setHoveredKey(null);
                                setSceneView('table');
                            }}
                            aria-label="Supervisor Desk"
                            className="pointer-events-auto fixed left-[5%] top-[74%] w-[90%] h-[24%] cursor-pointer focus:outline-none"
                        />
                    </div>
                ) : (
                    <div className="fixed inset-0 z-20">
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-map')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-map' ? null : prev,
                                )
                            }
                            onClick={() => openPanel('students')}
                            aria-label="Guild Map"
                            className="fixed left-[2%] top-[27%] w-[39%] h-[55%] cursor-pointer focus:outline-none"
                        />

                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-scroll')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-scroll' ? null : prev,
                                )
                            }
                            onClick={() => openPanel('reports')}
                            aria-label="Field Scrolls"
                            className="fixed left-[28%] top-[57%] w-[15%] h-[32%] cursor-pointer focus:outline-none"
                        />

                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-compass')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-compass' ? null : prev,
                                )
                            }
                            onClick={() => openPanel('periods')}
                            aria-label="Brass Compass"
                            className="fixed left-[72%] top-[41%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                        />

                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-pouch')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-pouch' ? null : prev,
                                )
                            }
                            onClick={() => openPanel('summary')}
                            aria-label="Guild Treasury"
                            className="fixed left-[83%] top-[57%] w-[15%] h-[30%] cursor-pointer focus:outline-none"
                        />
                    </div>
                )}

                {/* Quick Bottom Dock */}
                <div className="fixed bottom-4 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
                    <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-[4px] border border-[#C89448]/70 bg-[#140B07]/90 px-3 py-2 shadow-[0_14px_34px_rgba(0,0,0,0.85)]">
                        <button
                            type="button"
                            onClick={() => openPanel('students')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03]"
                        >
                            <Users className="h-3.5 w-3.5" />
                            <span>
                                {isEn ? 'Students' : 'Siswa'} ({summary.totalStudents})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openPanel('reports')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03]"
                        >
                            <ScrollText className="h-3.5 w-3.5" />
                            <span>
                                {isEn ? 'Reports' : 'Laporan'} ({summary.totalReports})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openPanel('periods')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03]"
                        >
                            <Compass className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Periods' : 'Periode'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setSceneView((v) => (v === 'room' ? 'table' : 'room'))
                            }
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px] transition-transform duration-150 hover:scale-[1.03]"
                        >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>
                                {sceneView === 'room'
                                    ? isEn
                                        ? 'Top-Down Desk'
                                        : 'Meja Top-Down'
                                    : isEn
                                      ? 'Room View'
                                      : 'Lihat Ruangan'}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Horizontal Parchment Sheet Modal (Left-to-Right, ZERO scrollbars) */}
                {activePanel && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={() => {
                            setActivePanel(null);
                            setSelectedStudent(null);
                        }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-[2px] p-4 scene-fade-in"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-[min(94vw,860px)] aspect-[1200/826] max-h-[88dvh] flex flex-col justify-between bg-no-repeat bg-center bg-[length:100%_100%] px-10 sm:px-16 py-9 sm:py-12 drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)] desk-paper-enter overflow-hidden"
                            style={{
                                backgroundImage:
                                    "url('/landing/login/register-parchment.webp')",
                            }}
                        >
                            {/* Paper Header */}
                            <div className="flex items-start justify-between gap-3 border-b border-[#6E4A2E]/35 pb-2.5 shrink-0">
                                <div>
                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                        {guild?.name ??
                                            (isEn ? 'School Guild' : 'Guild Sekolah')}
                                    </p>
                                    <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#24130A]">
                                        {activePanel === 'students'
                                            ? selectedStudent
                                                ? selectedStudent.name
                                                : isEn
                                                  ? 'PKL Student Roster'
                                                  : 'Daftar Siswa PKL'
                                            : activePanel === 'reports'
                                              ? isEn
                                                  ? 'Recent Daily Reports'
                                                  : 'Laporan Harian Terbaru'
                                              : activePanel === 'periods'
                                                ? isEn
                                                    ? 'Active PKL Periods'
                                                    : 'Periode PKL'
                                                : isEn
                                                  ? 'Guild Summary'
                                                  : 'Ringkasan Pembina'}
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActivePanel(null);
                                        setSelectedStudent(null);
                                    }}
                                    aria-label="Close"
                                    className="rounded-full p-1.5 text-[#5C3A21] hover:bg-[#5C3A21]/12 transition-colors cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Paper Body (2-column left-to-right grid, zero scrollbar) */}
                            <div className="flex-1 py-3 flex flex-col justify-start overflow-hidden">
                                {activePanel === 'students' && !selectedStudent && (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {(
                                                [
                                                    'all',
                                                    'dkv',
                                                    'digital_marketer',
                                                    'programmer',
                                                ] as const
                                            ).map((div) => (
                                                <button
                                                    key={div}
                                                    type="button"
                                                    onClick={() => {
                                                        setDivisionFilter(div);
                                                        setPage(1);
                                                    }}
                                                    className={`rounded-[3px] border px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                                                        divisionFilter === div
                                                            ? 'border-[#6E2511] bg-[#6E2511] text-[#FFF3DC]'
                                                            : 'border-[#6E4A2E]/40 text-[#3B2112] hover:bg-[#6E4A2E]/10'
                                                    }`}
                                                >
                                                    {div === 'all'
                                                        ? isEn
                                                            ? 'All'
                                                            : 'Semua'
                                                        : div.replace('_', ' ')}
                                                </button>
                                            ))}
                                        </div>

                                        {pagedStudents.length === 0 ? (
                                            <p className="py-10 text-center text-xs text-[#5C3A21]">
                                                {isEn
                                                    ? 'No students found for this filter.'
                                                    : 'Belum ada siswa pada filter ini.'}
                                            </p>
                                        ) : (
                                            <div
                                                key={`students-${currentPage}-${divisionFilter}`}
                                                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in"
                                            >
                                                {pagedStudents.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        className="flex flex-col justify-between gap-2 rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 px-3.5 py-2.5 text-xs text-[#24130A] hover:border-[#7A351E] hover:-translate-y-0.5 transition-all duration-150"
                                                    >
                                                        <div>
                                                            <p className="font-bold truncate">
                                                                {s.name}
                                                            </p>
                                                            <p className="text-[11px] text-[#5C3A21] truncate">
                                                                {s.division_label ?? '-'} ·{' '}
                                                                {s.class_name ?? '-'}
                                                            </p>
                                                            <p className="text-[11px] text-[#5C3A21] truncate">
                                                                {s.project_title ?? '-'}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center justify-between pt-1 border-t border-[#6E4A2E]/20">
                                                            <span className="text-[11px] font-semibold">
                                                                Quest: {s.quests_done}/{s.quests_total}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedStudent(s);
                                                                    setPage(1);
                                                                }}
                                                                className="rounded-[3px] border border-[#6E2511] px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase text-[#6E2511] hover:bg-[#6E2511] hover:text-[#FFF3DC] transition-colors cursor-pointer"
                                                            >
                                                                {isEn ? 'Reports' : 'Laporan'} ({s.reports_count})
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activePanel === 'students' && selectedStudent && (
                                    <div className="space-y-3 text-xs text-[#24130A]">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedStudent(null);
                                                    setPage(1);
                                                }}
                                                className="inline-flex items-center gap-1 font-cinzel text-[10px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                            >
                                                <ArrowLeft className="h-3.5 w-3.5" />
                                                <span>
                                                    {isEn ? 'Back to roster' : 'Kembali ke daftar'}
                                                </span>
                                            </button>
                                            <span className="text-[11px] text-[#5C3A21]">
                                                {selectedStudent.division_label ?? '-'} ·{' '}
                                                {selectedStudent.class_name ?? '-'} ·{' '}
                                                {selectedStudent.project_title ?? '-'}
                                            </span>
                                        </div>

                                        {pagedStudentReports.length === 0 ? (
                                            <p className="py-10 text-center text-[#5C3A21]">
                                                {isEn
                                                    ? 'No reports submitted yet.'
                                                    : 'Belum ada laporan yang dikirim.'}
                                            </p>
                                        ) : (
                                            <div
                                                key={`student-reps-${currentPage}`}
                                                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in"
                                            >
                                                {pagedStudentReports.map((r) => (
                                                    <div
                                                        key={r.id}
                                                        className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/65 p-3 space-y-1"
                                                    >
                                                        <div className="flex justify-between gap-2 font-bold">
                                                            <span className="truncate">{r.title}</span>
                                                            <span className="text-[10.5px] font-normal text-[#5C3A21] shrink-0">
                                                                {r.report_date ?? '-'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[#3B2112] leading-relaxed line-clamp-4">
                                                            {r.content}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activePanel === 'reports' && (
                                    <div
                                        key={`reports-${currentPage}`}
                                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#24130A] scene-fade-in"
                                    >
                                        {pagedReports.length === 0 ? (
                                            <p className="col-span-2 py-10 text-center text-[#5C3A21]">
                                                {isEn
                                                    ? 'No daily reports yet.'
                                                    : 'Belum ada laporan harian masuk.'}
                                            </p>
                                        ) : (
                                            pagedReports.map((rep) => (
                                                <div
                                                    key={rep.id}
                                                    className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 p-3 space-y-1"
                                                >
                                                    <div className="flex justify-between gap-2 font-bold">
                                                        <span className="truncate">
                                                            {rep.student_name}
                                                        </span>
                                                        <span className="text-[10.5px] font-normal text-[#5C3A21] shrink-0">
                                                            {rep.report_date ?? '-'}
                                                        </span>
                                                    </div>
                                                    <p className="font-semibold text-[#7A351E] truncate">
                                                        {rep.title}
                                                    </p>
                                                    <p className="text-[#3B2112] leading-relaxed line-clamp-3">
                                                        {rep.content}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}

                                {activePanel === 'periods' && (
                                    <div
                                        key={`periods-${currentPage}`}
                                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#24130A] scene-fade-in"
                                    >
                                        {pagedPeriods.length === 0 ? (
                                            <p className="col-span-2 py-10 text-center text-[#5C3A21]">
                                                {isEn
                                                    ? 'No PKL periods configured.'
                                                    : 'Belum ada periode PKL terdaftar.'}
                                            </p>
                                        ) : (
                                            pagedPeriods.map((p) => (
                                                <div
                                                    key={p.id}
                                                    className="flex items-center justify-between gap-2 rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 px-3.5 py-3"
                                                >
                                                    <div className="flex items-center gap-2.5">
                                                        <Calendar className="h-4 w-4 text-[#7A351E] shrink-0" />
                                                        <div>
                                                            <p className="font-bold">{p.name}</p>
                                                            <p className="text-[11px] text-[#5C3A21]">
                                                                {p.starts_at ?? '-'} —{' '}
                                                                {p.ends_at ?? '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="font-cinzel text-[10px] font-bold uppercase text-[#6E2511]">
                                                        {p.is_active
                                                            ? isEn
                                                                ? 'Active'
                                                                : 'Aktif'
                                                            : isEn
                                                              ? 'Inactive'
                                                              : 'Nonaktif'}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}

                                {activePanel === 'summary' && (
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#24130A] scene-fade-in">
                                        <div className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 p-3.5">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Total Students' : 'Total Siswa PKL'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.totalStudents}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 p-3.5">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Division Placed' : 'Sudah Pilih Divisi'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.onboardedStudents}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 p-3.5">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Total Reports' : 'Total Laporan'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.totalReports}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/35 bg-[#FFF9ED]/65 p-3.5">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Reports Today' : 'Laporan Hari Ini'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.todayReports}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Paper Footer: Clean Left-Right Pagination (no scrollbar) */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between border-t border-[#6E4A2E]/30 pt-2.5 shrink-0 text-xs text-[#3B2112]">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#6E4A2E]/45 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase disabled:opacity-35 hover:bg-[#6E4A2E]/10 transition-colors cursor-pointer disabled:cursor-default"
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                        <span>{isEn ? 'Prev' : 'Sebelumnya'}</span>
                                    </button>
                                    <span className="font-cinzel text-[10.5px] font-bold uppercase tracking-wider">
                                        {isEn ? 'Page' : 'Hal'} {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={currentPage >= totalPages}
                                        onClick={() =>
                                            setPage((p) => Math.min(totalPages, p + 1))
                                        }
                                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#6E4A2E]/45 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase disabled:opacity-35 hover:bg-[#6E4A2E]/10 transition-colors cursor-pointer disabled:cursor-default"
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
