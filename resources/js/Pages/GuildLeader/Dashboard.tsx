import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    ChevronLeft,
    ChevronRight,
    X,
} from 'lucide-react';
import { NormalGuildLeaderDashboard } from '@/Components/GuildLeader/NormalGuildLeaderDashboard';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { renderTextWithLinks } from '@/lib/linkifyText';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';
import type { SharedPageProps } from '@/types/auth';
import type {
    GuildLeaderDashboardProps,
    GuildLeaderReportItem,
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

const PAGE_SIZE = 6;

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
    const [sceneFading, setSceneFading] = useState(false);
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const [activePanel, setActivePanel] = useState<ActivePanel>(null);
    const [selectedStudent, setSelectedStudent] =
        useState<GuildLeaderStudent | null>(null);
    const [selectedReport, setSelectedReport] =
        useState<GuildLeaderReportItem | null>(null);
    const [focusedDockIndex, setFocusedDockIndex] = useState(0);
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [reportStudentFilter, setReportStudentFilter] = useState<string>('all');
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
        if (mode !== 'rpg') return;
        [...ROOM_LAYERS, ...TABLE_LAYERS].forEach((layer) => {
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
        setSelectedReport(null);
        setPage(1);
        setActivePanel(panel);
    };

    const switchScene = (next: SceneView) => {
        if (next === sceneView || sceneFading) return;
        setHoveredKey(null);
        setActivePanel(null);
        setSelectedStudent(null);
        setSelectedReport(null);
        setSceneFading(true);
        window.setTimeout(() => {
            setSceneView(next);
            setFocusedDockIndex(0);
            window.requestAnimationFrame(() => setSceneFading(false));
        }, 220);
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

    const filteredReports = useMemo(() => {
        if (reportStudentFilter === 'all') return recentReports;
        const targetId = Number(reportStudentFilter);
        const selectedStu = students.find((s) => s.id === targetId);
        if (selectedStu) {
            return selectedStu.recent_reports.map((r) => ({
                ...r,
                user_id: selectedStu.id,
                student_name: selectedStu.name,
                division: selectedStu.division,
            }));
        }
        return recentReports.filter((r) => r.user_id === targetId);
    }, [recentReports, students, reportStudentFilter]);

    // Paginated items per active view so paper modal NEVER overflows or shows a scrollbar
    const totalPages = useMemo(() => {
        if (activePanel === 'students' && !selectedStudent) {
            return Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
        }
        if (activePanel === 'students' && selectedStudent) {
            return Math.max(1, Math.ceil(selectedStudent.recent_reports.length / PAGE_SIZE));
        }
        if (activePanel === 'reports') {
            return Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
        }
        if (activePanel === 'periods') {
            return Math.max(1, Math.ceil(periods.length / PAGE_SIZE));
        }
        return 1;
    }, [activePanel, selectedStudent, filteredStudents.length, filteredReports.length, periods.length]);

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
        () => filteredReports.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [filteredReports, currentPage],
    );

    const pagedPeriods = useMemo(
        () => periods.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [periods, currentPage],
    );

    const dockItems = useMemo(
        () => [
            {
                key: 'students',
                highlightKey: sceneView === 'room' ? 'paper-students' : 'prop-map',
                label: isEn
                    ? `Students (${summary.totalStudents})`
                    : `Siswa (${summary.totalStudents})`,
                onOpen: () => openPanel('students'),
            },
            ...(sceneView === 'room'
                ? [
                      {
                          key: 'divisions',
                          highlightKey: 'paper-divisions',
                          label: isEn ? 'Divisions' : 'Sebaran Divisi',
                          onOpen: () => openPanel('students'),
                      },
                  ]
                : []),
            {
                key: 'reports',
                highlightKey: sceneView === 'room' ? 'paper-reports' : 'prop-scroll',
                label: isEn
                    ? `Reports (${summary.totalReports})`
                    : `Laporan (${summary.totalReports})`,
                onOpen: () => openPanel('reports'),
            },
            {
                key: 'periods',
                highlightKey: sceneView === 'room' ? 'paper-periods' : 'prop-compass',
                label: isEn ? 'PKL Periods' : 'Periode PKL',
                onOpen: () => openPanel('periods'),
            },
            ...(sceneView === 'room'
                ? [
                      {
                          key: 'quests',
                          highlightKey: 'paper-quests',
                          label: isEn ? 'Quest Progress' : 'Progres Quest',
                          onOpen: () => openPanel('students'),
                      },
                  ]
                : []),
            {
                key: 'scene',
                highlightKey: sceneView === 'room' ? 'front-table' : 'prop-pouch',
                label:
                    sceneView === 'room'
                        ? isEn
                            ? 'Inspect Desk'
                            : 'Meja Kerja'
                        : isEn
                          ? 'Quest Board'
                          : 'Papan Quest',
                onOpen: () => switchScene(sceneView === 'room' ? 'table' : 'room'),
            },
        ],
        [isEn, sceneView, summary.totalStudents, summary.totalReports],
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
        if (hoveredKey === 'paper-students') {
            return isEn
                ? 'Student Ledger · Click to view PKL student roster'
                : 'Catatan Siswa · Klik untuk melihat daftar siswa PKL';
        }
        if (hoveredKey === 'paper-divisions') {
            return isEn
                ? 'Division Spread · Click to inspect student divisions'
                : 'Sebaran Divisi · Klik untuk melihat divisi siswa';
        }
        if (hoveredKey === 'paper-reports') {
            return isEn
                ? 'Daily Reports · Click to read student field reports'
                : 'Laporan Harian · Klik untuk membaca laporan siswa';
        }
        if (hoveredKey === 'paper-periods') {
            return isEn
                ? 'PKL Period · Click to inspect active schedule'
                : 'Periode PKL · Klik untuk melihat jadwal aktif';
        }
        if (hoveredKey === 'paper-quests') {
            return isEn
                ? 'Quest Progress · Click to inspect student quest progress'
                : 'Progres Quest · Klik untuk melihat capaian quest siswa';
        }
        if (hoveredKey === 'front-table') {
            return isEn
                ? 'Supervisor Desk · Click to inspect the map, scrolls, and compass'
                : 'Meja Kerja · Klik untuk memeriksa peta, gulungan laporan, dan kompas';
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
                ? 'Click any pinned note on the Quest Board, or inspect the Desk below'
                : 'Klik kertas di Papan Quest untuk detail, atau periksa Meja Kerja di bawah'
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
                {/* Parallax Background & Interactive Layers with smooth zoom/cross-fade transition */}
                <div
                    className={`fixed inset-0 z-0 pointer-events-none transition-[opacity,transform] duration-300 ease-out ${
                        sceneFading ? 'opacity-0 scale-[1.06]' : 'opacity-100 scale-100'
                    }`}
                >
                    {activeLayers.map((layer, index) => {
                        const isHighlighted = hoveredKey === layer.key;
                        return (
                            <div
                                key={layer.key}
                                ref={(el) => {
                                    layerRefs.current[index] = el;
                                }}
                                className={`absolute inset-0 scale-[1.05] will-change-transform transition-transform duration-300 ${layer.zClass}`}
                            >
                                <img
                                    src={layer.src}
                                    alt=""
                                    draggable={false}
                                    className="block h-full w-full object-cover object-center transition-[filter,opacity,transform] duration-300"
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

                {/* Ambient vignette */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-10"
                    style={{
                        background:
                            'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.04) 0%, rgba(12,7,4,0.42) 100%)',
                    }}
                />

                {/* Top Navigation Bar matching DashboardLayout & SceneLayout */}
                <header className="pointer-events-none fixed top-0 inset-x-0 z-40 h-[64px] sm:h-[72px] px-3 sm:px-6 md:px-12 flex items-center justify-between gap-2 bg-gradient-to-b from-[rgba(22,13,9,0.84)] to-transparent">
                    <div className="pointer-events-auto flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            aria-label="CyberTavern"
                            className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                        >
                            <BrandLogo variant="rpg" />
                        </Link>
                        {sceneView === 'table' && (
                            <button
                                type="button"
                                onClick={() => switchScene('room')}
                                className="tavern-frame-btn !min-h-[30px] !px-2.5 !text-[10px] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
                            >
                                <ArrowLeft className="h-3 w-3" />
                                <span>{isEn ? 'Back to Hall' : 'Kembali ke Aula'}</span>
                            </button>
                        )}
                    </div>

                    <div className="pointer-events-auto flex items-center gap-2 sm:gap-4 md:gap-6 shrink-0">
                        <nav
                            aria-label={isEn ? 'Supervisor Navigation' : 'Navigasi Pembina'}
                            className="hidden lg:flex items-center gap-5 xl:gap-7"
                        >
                            {dockItems.slice(0, 4).map((item) => (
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
                                    className="font-cinzel text-[11px] xl:text-[12px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1]/90 hover:text-[#F6E3B0] transition-colors cursor-pointer"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                            <div
                                className="nav-thin-lang h-8 sm:h-10"
                                role="group"
                                aria-label="Language"
                            >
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
                                aria-label={
                                    isEn ? 'Normal Mode' : 'Mode Normal'
                                }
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

                {/* Subtle Role & Hover HUD right below CYBERTAVERN logo (matching DashboardLayout) */}
                <div className="pointer-events-none fixed top-[66px] sm:top-[74px] left-3 sm:left-6 md:left-12 z-30 max-w-md">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F0BE6E] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {isEn ? 'Guild Leader' : 'Pembina Sekolah'} ·{' '}
                        {guild?.name ?? userName}
                    </p>
                    <p className="font-sans text-[11.5px] text-[#FFF3DC]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] truncate">
                        {hudHint}
                    </p>
                </div>

                {/* ROOM VIEW: 5 Pinned Overview Notes directly inside the empty wooden Quest Board + Front Desk Hitbox */}
                {sceneView === 'room' ? (
                    <div className="fixed inset-0 z-20 pointer-events-none">
                        {/* Pinned Overview Papers using real /landing/board/paper-*.webp assets */}
                        <div className="pointer-events-auto fixed left-[23.5%] top-[18%] w-[53%] h-[42%] flex flex-col justify-center gap-2 sm:gap-3 px-2 sm:px-4">
                            {/* Top Row: 3 Pinned Papers */}
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 items-center">
                                {[
                                    {
                                        key: 'paper-students',
                                        src: '/landing/board/paper-1.webp',
                                        rotate: '-2deg',
                                        eyebrow: isEn ? 'PKL Students' : 'Siswa PKL',
                                        value: String(summary.totalStudents),
                                        sub: `${summary.activeStudents} ${isEn ? 'active' : 'aktif'} · ${summary.onboardedStudents} ${isEn ? 'placed' : 'berdivisi'}`,
                                        onClick: () => openPanel('students'),
                                    },
                                    {
                                        key: 'paper-divisions',
                                        src: '/landing/board/paper-2.webp',
                                        rotate: '1.2deg',
                                        eyebrow: isEn ? 'Divisions' : 'Sebaran Divisi',
                                        value: `${divisionCounts.prog} / ${divisionCounts.dkv} / ${divisionCounts.dm}`,
                                        sub: 'Prog · DKV · Digital',
                                        onClick: () => openPanel('students'),
                                    },
                                    {
                                        key: 'paper-reports',
                                        src: '/landing/board/paper-3.webp',
                                        rotate: '1.8deg',
                                        eyebrow: isEn ? 'Daily Reports' : 'Laporan Harian',
                                        value: String(summary.totalReports),
                                        sub: `${summary.todayReports} ${isEn ? 'today' : 'hari ini'}`,
                                        onClick: () => openPanel('reports'),
                                    },
                                ].map((item) => {
                                    const isLit = hoveredKey === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onMouseEnter={() => setHoveredKey(item.key)}
                                            onMouseLeave={() =>
                                                setHoveredKey((prev) =>
                                                    prev === item.key ? null : prev,
                                                )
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
                                                <p className="font-cinzel text-[11cqw] font-extrabold text-[#241814] leading-none tracking-tight truncate">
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

                            {/* Bottom Row: 2 Pinned Papers matching top row width */}
                            <div className="flex justify-center gap-3 sm:gap-5 items-center">
                                {[
                                    {
                                        key: 'paper-periods',
                                        src: '/landing/board/paper-4.webp',
                                        rotate: '1.4deg',
                                        eyebrow: isEn ? 'Active Period' : 'Periode PKL Aktif',
                                        value:
                                            activePeriod?.name ??
                                            (isEn ? 'No Period' : 'Belum Ada'),
                                        sub:
                                            activePeriod?.starts_at && activePeriod?.ends_at
                                                ? `${activePeriod.starts_at} — ${activePeriod.ends_at}`
                                                : isEn
                                                  ? 'Active batch schedule'
                                                  : 'Jadwal gelombang aktif',
                                        onClick: () => openPanel('periods'),
                                    },
                                    {
                                        key: 'paper-quests',
                                        src: '/landing/board/paper-5.webp',
                                        rotate: '-1.6deg',
                                        eyebrow: isEn ? 'Quest & Verdicts' : 'Progres & Kelulusan',
                                        value: `${questTotals.done} / ${questTotals.total}`,
                                        sub:
                                            summary.evaluatedCount > 0
                                                ? `Evaluated ${summary.evaluatedCount} · Golden ${summary.goldenTicketCount}`
                                                : isEn
                                                  ? 'Quests cleared · Open roster'
                                                  : 'Quest selesai · Buka daftar',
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
                                                setHoveredKey((prev) =>
                                                    prev === item.key ? null : prev,
                                                )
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
                                                <p className="font-cinzel text-[7.8cqw] font-extrabold text-[#241814] leading-snug line-clamp-2">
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

                        {/* Front Desk Hitbox -> switches to Top-Down Table */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('front-table')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'front-table' ? null : prev,
                                )
                            }
                            onClick={() => switchScene('table')}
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

                {/* Bottom WoodButton Selector matching other RPG Dashboards (no dark box) */}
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
                            aria-label={isEn ? 'Previous feature' : 'Pilih fitur sebelumnya'}
                            onClick={() => cycleDock(-1)}
                        />

                        <WoodButton
                            variant="primary"
                            pulse
                            onClick={activeDockItem.onOpen}
                        >
                            {activeDockItem.label}
                        </WoodButton>

                        <WoodButton
                            variant="icon"
                            icon="next"
                            iconSize="sm"
                            aria-label={isEn ? 'Next feature' : 'Pilih fitur berikutnya'}
                            onClick={() => cycleDock(1)}
                        />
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
                            setSelectedReport(null);
                        }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-[2px] p-4 scene-fade-in"
                    >
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-[min(94vw,860px)] aspect-[1200/826] max-h-[88dvh] flex flex-col justify-between bg-no-repeat bg-center bg-[length:100%_100%] px-14 sm:px-20 pt-11 sm:pt-14 pb-9 sm:pb-12 drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)] desk-paper-enter overflow-hidden"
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
                                        {selectedReport
                                            ? selectedReport.title
                                            : activePanel === 'students'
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
                                        setSelectedReport(null);
                                    }}
                                    aria-label="Close"
                                    className="rounded-full p-1.5 text-[#5C3A21] hover:bg-[#5C3A21]/12 transition-colors cursor-pointer"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            {/* Paper Body (2-column left-to-right grid, zero scrollbar) */}
                            <div className="flex-1 py-3 flex flex-col justify-start overflow-hidden">
                                {selectedReport ? (
                                    <div className="space-y-3 text-xs text-[#24130A] scene-fade-in">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedReport(null)}
                                                className="inline-flex items-center gap-1 font-cinzel text-[10.5px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                            >
                                                <ArrowLeft className="h-3.5 w-3.5" />
                                                <span>
                                                    {isEn ? 'Back to list' : 'Kembali ke daftar'}
                                                </span>
                                            </button>
                                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#5C3A21]">
                                                {selectedReport.student_name ??
                                                    selectedStudent?.name ??
                                                    ''}{' '}
                                                · {selectedReport.report_date ?? '-'} ·{' '}
                                                {selectedReport.type}
                                            </span>
                                        </div>

                                        <div className="rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] p-4 space-y-2">
                                            <div className="flex items-center justify-between gap-2 border-b border-[#6E4A2E]/20 pb-2">
                                                <p className="font-cinzel text-sm font-bold text-[#24130A]">
                                                    {selectedReport.title}
                                                </p>
                                                <span className="font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#6E2511]">
                                                    {selectedReport.status}
                                                </span>
                                            </div>
                                            <p className="text-[12.5px] leading-relaxed text-[#24130A] whitespace-pre-line">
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
                                ) : (
                                    <>
                                        {activePanel === 'students' && !selectedStudent && (
                                    <div className="space-y-3">
                                        {/* Ink-style underline tabs blending naturally into parchment */}
                                        <div className="flex flex-wrap items-center gap-4 border-b border-[#6E4A2E]/25 pb-1.5">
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
                                                    className={`relative pb-1 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                                                        divisionFilter === div
                                                            ? 'text-[#6E2511] after:absolute after:inset-x-0 after:-bottom-[7px] after:h-[2px] after:bg-[#6E2511]'
                                                            : 'text-[#5C3A21]/70 hover:text-[#24130A]'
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
                                                        className="flex flex-col justify-between gap-1.5 rounded-[3px] border border-[#6E4A2E]/22 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.085] px-3.5 py-2.5 text-xs text-[#24130A] hover:border-[#7A351E]/55 hover:-translate-y-0.5 transition-all duration-150"
                                                    >
                                                        <div>
                                                            <p className="font-cinzel font-bold text-[12.5px] truncate">
                                                                {s.name}
                                                            </p>
                                                            <p className="text-[11px] text-[#5C3A21] truncate">
                                                                {s.division_label ?? '-'} · Rank {s.class_rank} ({s.class_name ?? '-'})
                                                            </p>
                                                            <p className="text-[10.5px] text-[#5C3A21]/80 truncate">
                                                                {s.project_title ?? '-'}
                                                            </p>
                                                            {s.boss_evaluation && (
                                                                <p className="mt-0.5 text-[10.5px] font-bold text-[#6E2511] truncate">
                                                                    {s.boss_evaluation.decision_label} · Skor {s.boss_evaluation.total_score}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center justify-between pt-1.5 border-t border-[#6E4A2E]/18">
                                                            <span className="text-[11px] font-semibold text-[#3B2112]">
                                                                Quest: {s.quests_done}/{s.quests_total}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedStudent(s);
                                                                    setPage(1);
                                                                }}
                                                                className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45 hover:border-[#7A2A14] hover:text-[#4F1809] transition-colors cursor-pointer"
                                                            >
                                                                {isEn ? 'Reports' : 'Laporan'} ({s.reports_count}) →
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
                                                    <button
                                                        key={r.id}
                                                        type="button"
                                                        onClick={() => setSelectedReport(r)}
                                                        className="text-left rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.09] hover:border-[#7A351E]/55 p-3 space-y-1 transition-all duration-150 cursor-pointer flex flex-col justify-between"
                                                    >
                                                        <div>
                                                            <div className="flex justify-between gap-2 font-bold">
                                                                <span className="truncate">{r.title}</span>
                                                                <span className="text-[10.5px] font-normal text-[#5C3A21] shrink-0">
                                                                    {r.report_date ?? '-'}
                                                                </span>
                                                            </div>
                                                            <p className="text-[#3B2112] leading-snug line-clamp-2 mt-0.5">
                                                                {r.content}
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
                                )}

                                {activePanel === 'reports' && (
                                    <div className="space-y-2.5 text-xs text-[#24130A]">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="flex items-center gap-2 font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#5C3A21]">
                                                <span>{isEn ? 'Student:' : 'Filter Siswa:'}</span>
                                                <select
                                                    value={reportStudentFilter}
                                                    onChange={(e) => {
                                                        setReportStudentFilter(e.target.value);
                                                        setPage(1);
                                                    }}
                                                    className="rounded-[2px] border border-[#6E4A2E]/45 bg-[#FFF9ED]/85 px-2 py-1 font-sans text-[11px] font-semibold text-[#24130A] focus:border-[#7A2A14] focus:outline-none"
                                                >
                                                    <option value="all">
                                                        {isEn
                                                            ? `All Students (${recentReports.length})`
                                                            : `Semua Siswa (${recentReports.length})`}
                                                    </option>
                                                    {students.map((s) => (
                                                        <option key={s.id} value={String(s.id)}>
                                                            {s.name} ({s.reports_count})
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>
                                            <span className="font-cinzel text-[10px] font-bold uppercase text-[#7A351E]">
                                                {filteredReports.length}{' '}
                                                {isEn ? 'Reports' : 'Laporan'}
                                            </span>
                                        </div>

                                        <div
                                            key={`reports-${reportStudentFilter}-${currentPage}`}
                                            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 scene-fade-in"
                                        >
                                            {pagedReports.length === 0 ? (
                                                <p className="col-span-2 py-10 text-center text-[#5C3A21]">
                                                    {isEn
                                                        ? 'No daily reports for this filter.'
                                                        : 'Belum ada laporan untuk siswa ini.'}
                                                </p>
                                            ) : (
                                                pagedReports.map((rep) => (
                                                    <button
                                                        key={rep.id}
                                                        type="button"
                                                        onClick={() => setSelectedReport(rep)}
                                                        className="text-left rounded-[3px] border border-[#6E4A2E]/25 bg-[#5A3218]/[0.045] hover:bg-[#5A3218]/[0.09] hover:border-[#7A351E]/55 hover:-translate-y-0.5 p-3 space-y-1 transition-all duration-150 cursor-pointer flex flex-col justify-between"
                                                    >
                                                        <div>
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
                                                            <p className="text-[#3B2112] leading-snug line-clamp-2 mt-0.5">
                                                                {rep.content}
                                                            </p>
                                                        </div>
                                                        <span className="self-end font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A2A14] border-b border-[#7A2A14]/45">
                                                            {isEn ? 'Read Detail →' : 'Detail →'}
                                                        </span>
                                                    </button>
                                                ))
                                            )}
                                        </div>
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
                                    </>
                                )}
                            </div>

                            {/* Paper Footer: Clean Ink Pagination (no heavy boxes) */}
                            {!selectedReport && totalPages > 1 && (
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
                                        onClick={() =>
                                            setPage((p) => Math.min(totalPages, p + 1))
                                        }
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
