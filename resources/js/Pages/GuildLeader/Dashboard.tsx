import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    Compass,
    LogOut,
    ScrollText,
    Users,
    X,
} from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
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
    { key: 'quest-board', src: '/landing/guild-leader/quest-board.webp', depth: 10, zClass: 'z-[2]' },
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

    const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    // Preload all room & table layers
    useEffect(() => {
        [...ROOM_LAYERS, ...TABLE_LAYERS].forEach((layer) => {
            const img = new Image();
            img.src = layer.src;
        });
    }, []);

    // Subtle pointer parallax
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

    const filteredStudents = useMemo(() => {
        if (divisionFilter === 'all') return students;
        return students.filter((s) => s.division === divisionFilter);
    }, [students, divisionFilter]);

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
        if (hoveredKey === 'quest-board') {
            return isEn
                ? 'Quest Board · Click to inspect student roster & quest progress'
                : 'Papan Quest · Klik untuk melihat daftar siswa & progres quest';
        }
        if (hoveredKey === 'front-table') {
            return isEn
                ? 'Supervisor Desk · Click to inspect the top-down ledger & reports'
                : 'Meja Pembina · Klik untuk masuk ke meja top-down & laporan';
        }
        if (hoveredKey === 'prop-map') {
            return isEn
                ? 'Guild Map · View PKL student roster & divisions'
                : 'Peta Guild · Lihat daftar siswa PKL & divisi';
        }
        if (hoveredKey === 'prop-scroll') {
            return isEn
                ? 'Field Scrolls · Read latest daily student reports'
                : 'Gulungan Laporan · Baca laporan harian siswa terbaru';
        }
        if (hoveredKey === 'prop-compass') {
            return isEn
                ? 'Brass Compass · Check active PKL periods & timeline'
                : 'Kompas · Cek periode PKL & jadwal aktif';
        }
        if (hoveredKey === 'prop-pouch' || hoveredKey === 'prop-coins') {
            return isEn
                ? 'Guild Treasury · View attendance & report summary'
                : 'Ringkasan Guild · Lihat statistik keaktifan & laporan';
        }
        return sceneView === 'room'
            ? isEn
                ? 'Click the Quest Board for student progress, or the Front Desk for top-down view'
                : 'Klik Papan Quest untuk progres siswa, atau Meja Depan untuk tampilan top-down'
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

            <div className="landing-theme relative min-h-[100dvh] w-full overflow-hidden bg-[#120A07] text-[#FFF3DC] select-none">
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
                                    className="block h-full w-full object-cover object-center transition-[filter] duration-300"
                                    style={{
                                        filter: isHighlighted
                                            ? 'drop-shadow(0 0 12px rgba(255, 224, 130, 0.95)) brightness(1.16) saturate(1.08)'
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
                            'radial-gradient(ellipse 80% 78% at 50% 50%, rgba(0,0,0,0.04) 0%, rgba(12,7,4,0.45) 100%)',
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
                                className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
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
                        {/* Language Switch */}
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

                        {/* Mode Toggle (RPG <-> Normal with Ink Transition) */}
                        <button
                            type="button"
                            onClick={handleToggleMode}
                            aria-label={
                                isEn ? 'Switch to Normal Mode' : 'Beralih ke Mode Normal'
                            }
                            className="nav-thin-btn h-9 w-9"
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
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                                {isEn ? 'Sign Out' : 'Keluar'}
                            </span>
                        </button>
                    </div>
                </header>

                {/* Interactive Hitboxes */}
                {sceneView === 'room' ? (
                    <div className="fixed inset-0 z-20">
                        {/* Quest Board Hitbox */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('quest-board')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'quest-board' ? null : prev,
                                )
                            }
                            onClick={() => setActivePanel('students')}
                            aria-label="Quest Board"
                            className="fixed left-[23%] top-[16%] w-[54%] h-[46%] cursor-pointer focus:outline-none"
                        />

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
                            className="fixed left-[5%] top-[74%] w-[90%] h-[24%] cursor-pointer focus:outline-none"
                        />
                    </div>
                ) : (
                    <div className="fixed inset-0 z-20">
                        {/* Map Hitbox -> Students */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-map')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-map' ? null : prev,
                                )
                            }
                            onClick={() => setActivePanel('students')}
                            aria-label="Guild Map"
                            className="fixed left-[2%] top-[27%] w-[39%] h-[55%] cursor-pointer focus:outline-none"
                        />

                        {/* Scroll Hitbox -> Reports */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-scroll')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-scroll' ? null : prev,
                                )
                            }
                            onClick={() => setActivePanel('reports')}
                            aria-label="Field Scrolls"
                            className="fixed left-[28%] top-[57%] w-[15%] h-[32%] cursor-pointer focus:outline-none"
                        />

                        {/* Compass Hitbox -> Periods */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-compass')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-compass' ? null : prev,
                                )
                            }
                            onClick={() => setActivePanel('periods')}
                            aria-label="Brass Compass"
                            className="fixed left-[72%] top-[41%] w-[15%] h-[42%] cursor-pointer focus:outline-none"
                        />

                        {/* Coin Pouch Hitbox -> Summary */}
                        <button
                            type="button"
                            onMouseEnter={() => setHoveredKey('prop-pouch')}
                            onMouseLeave={() =>
                                setHoveredKey((prev) =>
                                    prev === 'prop-pouch' ? null : prev,
                                )
                            }
                            onClick={() => setActivePanel('summary')}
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
                            onClick={() => setActivePanel('students')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
                        >
                            <Users className="h-3.5 w-3.5" />
                            <span>
                                {isEn ? 'Students' : 'Siswa'} ({summary.totalStudents})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActivePanel('reports')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
                        >
                            <ScrollText className="h-3.5 w-3.5" />
                            <span>
                                {isEn ? 'Reports' : 'Laporan'} ({summary.totalReports})
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActivePanel('periods')}
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
                        >
                            <Compass className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Periods' : 'Periode'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setSceneView((v) => (v === 'room' ? 'table' : 'room'))
                            }
                            className="tavern-frame-btn !min-h-[34px] !px-3 !text-[10.5px]"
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

                {/* Parchment Modal Panel */}
                {activePanel && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        onClick={() => {
                            setActivePanel(null);
                            setSelectedStudent(null);
                        }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
                    >
                        <div
                            className="w-full max-w-3xl max-h-[86dvh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <FantasyScrollPanel className="w-full">
                                <div className="flex items-center justify-between gap-3 border-b border-[#6E4A2E]/35 pb-2.5 mb-3">
                                    <div>
                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                                            {guild?.name ??
                                                (isEn ? 'School Guild' : 'Guild Sekolah')}
                                        </p>
                                        <h2 className="font-cinzel text-lg font-bold text-[#24130A]">
                                            {activePanel === 'students'
                                                ? isEn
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
                                        className="rounded-full p-1.5 text-[#5C3A21] hover:bg-[#5C3A21]/10 cursor-pointer"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>

                                {activePanel === 'students' && !selectedStudent && (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {(['all', 'dkv', 'digital_marketer', 'programmer'] as const).map(
                                                (div) => (
                                                    <button
                                                        key={div}
                                                        type="button"
                                                        onClick={() => setDivisionFilter(div)}
                                                        className={`rounded-[3px] border px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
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
                                                ),
                                            )}
                                        </div>

                                        {filteredStudents.length === 0 ? (
                                            <p className="py-6 text-center text-xs text-[#5C3A21]">
                                                {isEn
                                                    ? 'No students found for this filter.'
                                                    : 'Belum ada siswa pada filter ini.'}
                                            </p>
                                        ) : (
                                            <div className="space-y-2 max-h-[52vh] overflow-y-auto pr-1">
                                                {filteredStudents.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 px-3 py-2.5 text-xs text-[#24130A]"
                                                    >
                                                        <div>
                                                            <p className="font-bold">
                                                                {s.name}{' '}
                                                                <span className="font-normal text-[#5C3A21]">
                                                                    · {s.division_label ?? '-'}
                                                                </span>
                                                            </p>
                                                            <p className="text-[11px] text-[#5C3A21]">
                                                                {s.class_name ?? '-'} ·{' '}
                                                                {s.project_title ?? '-'}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-[11px] font-semibold">
                                                                Quest: {s.quests_done}/{s.quests_total}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedStudent(s)}
                                                                className="rounded-[3px] border border-[#6E2511] px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase text-[#6E2511] hover:bg-[#6E2511] hover:text-[#FFF3DC] cursor-pointer"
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
                                        <button
                                            type="button"
                                            onClick={() => setSelectedStudent(null)}
                                            className="inline-flex items-center gap-1 font-cinzel text-[10px] font-bold uppercase text-[#7A351E] hover:underline cursor-pointer"
                                        >
                                            <ArrowLeft className="h-3.5 w-3.5" />
                                            <span>
                                                {isEn ? 'Back to roster' : 'Kembali ke daftar'}
                                            </span>
                                        </button>

                                        <div className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3">
                                            <p className="font-bold text-sm">{selectedStudent.name}</p>
                                            <p className="text-[#5C3A21]">
                                                {selectedStudent.division_label ?? '-'} ·{' '}
                                                {selectedStudent.class_name ?? '-'} ·{' '}
                                                {selectedStudent.project_title ?? '-'}
                                            </p>
                                        </div>

                                        <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
                                            {selectedStudent.recent_reports.length === 0 ? (
                                                <p className="text-[#5C3A21]">
                                                    {isEn
                                                        ? 'No reports submitted yet.'
                                                        : 'Belum ada laporan yang dikirim.'}
                                                </p>
                                            ) : (
                                                selectedStudent.recent_reports.map((r) => (
                                                    <div
                                                        key={r.id}
                                                        className="rounded-[3px] border border-[#6E4A2E]/25 bg-white/60 p-2.5 space-y-1"
                                                    >
                                                        <div className="flex justify-between gap-2 font-semibold">
                                                            <span>{r.title}</span>
                                                            <span className="text-[11px] text-[#5C3A21]">
                                                                {r.report_date ?? '-'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[#3B2112] leading-relaxed">
                                                            {r.content}
                                                        </p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activePanel === 'reports' && (
                                    <div className="space-y-2 max-h-[56vh] overflow-y-auto pr-1 text-xs text-[#24130A]">
                                        {recentReports.length === 0 ? (
                                            <p className="py-6 text-center text-[#5C3A21]">
                                                {isEn
                                                    ? 'No daily reports yet.'
                                                    : 'Belum ada laporan harian masuk.'}
                                            </p>
                                        ) : (
                                            recentReports.map((rep) => (
                                                <div
                                                    key={rep.id}
                                                    className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3 space-y-1"
                                                >
                                                    <div className="flex flex-wrap justify-between gap-2 font-bold">
                                                        <span>
                                                            {rep.student_name} · {rep.title}
                                                        </span>
                                                        <span className="text-[11px] font-normal text-[#5C3A21]">
                                                            {rep.report_date ?? '-'} · {rep.type}
                                                        </span>
                                                    </div>
                                                    <p className="text-[#3B2112] leading-relaxed">
                                                        {rep.content}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}

                                {activePanel === 'periods' && (
                                    <div className="space-y-2 text-xs text-[#24130A]">
                                        {periods.length === 0 ? (
                                            <p className="py-6 text-center text-[#5C3A21]">
                                                {isEn
                                                    ? 'No PKL periods configured.'
                                                    : 'Belum ada periode PKL terdaftar.'}
                                            </p>
                                        ) : (
                                            periods.map((p) => (
                                                <div
                                                    key={p.id}
                                                    className="flex items-center justify-between gap-2 rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 px-3 py-2.5"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 text-[#7A351E]" />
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
                                    <div className="grid grid-cols-2 gap-3 text-xs text-[#24130A]">
                                        <div className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Total Students' : 'Total Siswa PKL'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.totalStudents}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Division Placed' : 'Sudah Pilih Divisi'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.onboardedStudents}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Total Reports' : 'Total Laporan'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.totalReports}
                                            </p>
                                        </div>
                                        <div className="rounded-[3px] border border-[#6E4A2E]/30 bg-[#FFF9ED]/70 p-3">
                                            <p className="text-[#5C3A21]">
                                                {isEn ? 'Reports Today' : 'Laporan Hari Ini'}
                                            </p>
                                            <p className="mt-1 font-cinzel text-2xl font-bold">
                                                {summary.todayReports}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </FantasyScrollPanel>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
