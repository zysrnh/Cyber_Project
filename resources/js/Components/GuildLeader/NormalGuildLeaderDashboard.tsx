import type React from 'react';
import { useMemo, useState } from 'react';
import {
    ArrowLeft,
    BookOpen,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    FileText,
    LayoutDashboard,
    Users,
} from 'lucide-react';
import { ReportInboxPanel } from '@/Components/Shared/ReportInboxPanel';
import { NdSelect } from '@/Components/ui/NdSelect';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import { renderTextWithLinks } from '@/lib/linkifyText';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type {
    GuildLeaderDashboardProps,
    GuildLeaderPeriod,
    GuildLeaderReportItem,
    GuildLeaderStudent,
} from '@/types/guildLeader';

export type NormalGuildLeaderTabKey = 'overview' | 'students' | 'reports';

interface NormalGuildLeaderDashboardProps extends GuildLeaderDashboardProps {
    userName: string;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
}

const STUDENTS_PER_PAGE = 6;

const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_ID = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
const DAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeReportType(raw: string): 'daily' | 'weekly' | 'milestone' | 'issue' {
    const v = raw.toLowerCase();
    if (v.includes('minggu') || v === 'weekly') return 'weekly';
    if (v.includes('milestone')) return 'milestone';
    if (v.includes('kendala') || v.includes('issue')) return 'issue';
    return 'daily';
}

function GuildLeaderMiniCalendar({
    lang,
    periods,
}: {
    lang: LandingLang;
    periods: GuildLeaderPeriod[];
}) {
    const isEn = lang === 'en';
    const today = useMemo(() => new Date(), []);
    const [viewDate, setViewDate] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1),
    );

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const markedDays = useMemo(() => {
        const set = new Set<number>();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
        periods.forEach((p) => {
            if (p.starts_at?.startsWith(prefix)) {
                const d = Number(p.starts_at.slice(8, 10));
                if (!Number.isNaN(d)) set.add(d);
            }
            if (p.ends_at?.startsWith(prefix)) {
                const d = Number(p.ends_at.slice(8, 10));
                if (!Number.isNaN(d)) set.add(d);
            }
        });
        return set;
    }, [periods, year, month]);

    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const todayDay = today.getDate();

    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDow; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

    return (
        <section className="nd-card">
            <div className="nd-cal-head">
                <span className="nd-cal-month">
                    {(isEn ? MONTHS_EN : MONTHS_ID)[month]} {year}
                </span>
                <div className="nd-cal-nav">
                    <button
                        type="button"
                        aria-label={isEn ? 'Previous month' : 'Bulan sebelumnya'}
                        onClick={() => setViewDate(new Date(year, month - 1, 1))}
                    >
                        <ChevronLeft size={14} />
                    </button>
                    <button
                        type="button"
                        aria-label={isEn ? 'Next month' : 'Bulan berikutnya'}
                        onClick={() => setViewDate(new Date(year, month + 1, 1))}
                    >
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            <div className="nd-cal-grid">
                {(isEn ? DAYS_EN : DAYS_ID).map((dow) => (
                    <span key={dow} className="nd-cal-dow">
                        {dow}
                    </span>
                ))}
                {cells.map((day, idx) =>
                    day === null ? (
                        <span key={`empty-${idx}`} />
                    ) : (
                        <span
                            key={day}
                            className={`nd-cal-day ${
                                isCurrentMonth && day === todayDay ? 'nd-cal-day--today' : ''
                            } ${markedDays.has(day) ? 'nd-cal-day--marked' : ''}`}
                        >
                            {day}
                        </span>
                    ),
                )}
            </div>
        </section>
    );
}

export function NormalGuildLeaderDashboard({
    userName,
    guild,
    periods,
    students,
    recentReports,
    summary,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
}: NormalGuildLeaderDashboardProps) {
    const isEn = lang === 'en';
    const [activeTab, setActiveTab] = useState<NormalGuildLeaderTabKey>('overview');
    const [search, setSearch] = useState('');
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [periodFilter, setPeriodFilter] = useState<string>('all');
    const [reportTypeFilter, setReportTypeFilter] = useState<
        'all' | 'daily' | 'weekly' | 'milestone' | 'issue'
    >('all');
    const [reportStudentId, setReportStudentId] = useState<number | 'all'>('all');
    const [studentPage, setStudentPage] = useState(1);
    const [selectedStudent, setSelectedStudent] =
        useState<GuildLeaderStudent | null>(null);
    const [selectedReport, setSelectedReport] =
        useState<GuildLeaderReportItem | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const navItems: NormalDashboardNavItem<NormalGuildLeaderTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'students',
                label: isEn ? 'Students' : 'Daftar Siswa',
                icon: Users,
                badge: students.length,
            },
            {
                key: 'reports',
                label: isEn ? 'Daily Reports' : 'Laporan Harian',
                icon: FileText,
                badge: recentReports.length,
            },
        ],
        [isEn, students.length, recentReports.length],
    );

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            if (divisionFilter !== 'all' && s.division !== divisionFilter) {
                return false;
            }
            if (periodFilter !== 'all' && String(s.period_id ?? '') !== periodFilter) {
                return false;
            }
            if (!q) return true;
            return (
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.class_name ?? '').toLowerCase().includes(q) ||
                (s.project_title ?? '').toLowerCase().includes(q)
            );
        });
    }, [students, search, divisionFilter, periodFilter]);

    const totalStudentPages = Math.max(
        1,
        Math.ceil(filteredStudents.length / STUDENTS_PER_PAGE),
    );
    const safeStudentPage = Math.min(studentPage, totalStudentPages);
    const pagedStudents = useMemo(
        () =>
            filteredStudents.slice(
                (safeStudentPage - 1) * STUDENTS_PER_PAGE,
                safeStudentPage * STUDENTS_PER_PAGE,
            ),
        [filteredStudents, safeStudentPage],
    );

    const reportStudentsList = useMemo(() => {
        const q = search.trim().toLowerCase();
        return [...students]
            .filter((s) => {
                if (!q) return true;
                return (
                    s.name.toLowerCase().includes(q) ||
                    (s.division_label ?? '').toLowerCase().includes(q) ||
                    (s.class_name ?? '').toLowerCase().includes(q)
                );
            })
            .sort((a, b) => {
                if (b.reports_count !== a.reports_count) return b.reports_count - a.reports_count;
                return a.name.localeCompare(b.name);
            });
    }, [students, search]);

    const activeReportStudent = useMemo(
        () =>
            reportStudentId === 'all'
                ? null
                : students.find((s) => s.id === reportStudentId) ?? null,
        [students, reportStudentId],
    );

    const filteredReports = useMemo(() => {
        const q = search.trim().toLowerCase();
        const source = activeReportStudent
            ? activeReportStudent.recent_reports.map((rep) => ({
                  ...rep,
                  user_id: activeReportStudent.id,
                  student_name: activeReportStudent.name,
                  division: activeReportStudent.division,
              }))
            : recentReports;

        return source.filter((rep) => {
            if (
                reportTypeFilter !== 'all' &&
                normalizeReportType(rep.type) !== reportTypeFilter
            ) {
                return false;
            }
            if (!q || activeReportStudent) return true;
            return (
                (rep.student_name ?? '').toLowerCase().includes(q) ||
                rep.title.toLowerCase().includes(q) ||
                rep.content.toLowerCase().includes(q)
            );
        });
    }, [activeReportStudent, recentReports, search, reportTypeFilter]);

    const divisionCounts = useMemo(() => {
        const map = {
            programmer: 0,
            dkv: 0,
            digital_marketer: 0,
            unassigned: 0,
        };
        students.forEach((s) => {
            if (s.division === 'programmer') map.programmer += 1;
            else if (s.division === 'dkv') map.dkv += 1;
            else if (s.division === 'digital_marketer') map.digital_marketer += 1;
            else map.unassigned += 1;
        });
        return [
            { key: 'programmer', label: 'Programmer', count: map.programmer },
            { key: 'dkv', label: 'DKV', count: map.dkv },
            {
                key: 'digital_marketer',
                label: 'Digital Marketing',
                count: map.digital_marketer,
            },
            {
                key: 'unassigned',
                label: isEn ? 'Pending Placement' : 'Belum Pilih Divisi',
                count: map.unassigned,
            },
        ];
    }, [students, isEn]);

    const maxDivCount = Math.max(1, ...divisionCounts.map((d) => d.count));
    const onboardRatio =
        summary.totalStudents > 0
            ? Math.round((summary.onboardedStudents / summary.totalStudents) * 100)
            : 0;
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (onboardRatio / 100) * donutCirc;

    const activeNavTitle =
        navItems.find((item) => item.key === activeTab)?.label ??
        (isEn ? 'Overview' : 'Ringkasan');

    const overviewRightRail = (
        <>
            <GuildLeaderMiniCalendar lang={lang} periods={periods} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">
                            {isEn ? 'PKL Periods' : 'Periode PKL'}
                        </h3>
                        <p className="nd-card-sub">
                            {guild?.name ?? (isEn ? 'School cohorts' : 'Gelombang sekolah')}
                        </p>
                    </div>
                    <span className="nd-badge nd-badge--accent">{periods.length}</span>
                </div>

                {periods.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn ? 'No active period yet.' : 'Belum ada periode PKL.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {periods.slice(0, 4).map((period) => (
                            <button
                                key={period.id}
                                type="button"
                                onClick={() => {
                                    setPeriodFilter(String(period.id));
                                    setStudentPage(1);
                                    setActiveTab('students');
                                }}
                                className="nd-rail-item"
                            >
                                <span className="nd-rail-icon">
                                    <CalendarDays size={16} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{period.name}</p>
                                    <p className="nd-rail-meta">
                                        {period.starts_at ?? '-'} – {period.ends_at ?? '-'}
                                    </p>
                                </span>
                                <ChevronRight
                                    size={15}
                                    className="text-[var(--nd-subtle)] shrink-0"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </section>
        </>
    );

    const modalsNode = lightboxUrl ? (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#050C1F]/85 backdrop-blur-[3px] p-4"
            onClick={() => setLightboxUrl(null)}
        >
            <img
                src={lightboxUrl}
                alt="Attachment"
                className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain"
            />
            <a
                href={lightboxUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="fixed top-4 right-4 nd-btn-ghost"
            >
                <ExternalLink size={14} />
                {isEn ? 'Open original' : 'Buka asli'}
            </a>
        </div>
    ) : null;

    const handleSwitchTab = (key: NormalGuildLeaderTabKey) => {
        setSelectedStudent(null);
        setSelectedReport(null);
        setActiveTab(key);
    };

    const pageHeaderTitle =
        activeTab === 'students' && selectedStudent
            ? `${activeNavTitle} · ${selectedStudent.name}`
            : activeTab === 'reports' && selectedReport
              ? `${activeNavTitle} · ${selectedReport.student_name ?? ''}`
              : activeNavTitle;

    return (
        <NormalDashboardShell
            roleLabel={`${isEn ? 'School Supervisor' : 'Pembina Sekolah'}${guild ? ` · ${guild.code}` : ''}`}
            userName={userName}
            pageTitle={pageHeaderTitle}
            navItems={navItems}
            activeKey={activeTab}
            onSelectKey={handleSwitchTab}
            lang={lang}
            onChangeLang={onChangeLang}
            onToggleMode={onToggleMode}
            onLogout={onLogout}
            searchValue={
                (activeTab === 'students' && !selectedStudent) ||
                (activeTab === 'reports' && !selectedReport)
                    ? search
                    : undefined
            }
            onSearchChange={
                (activeTab === 'students' && !selectedStudent) ||
                (activeTab === 'reports' && !selectedReport)
                    ? (val) => {
                          setSearch(val);
                          setStudentPage(1);
                      }
                    : undefined
            }
            searchPlaceholder={
                activeTab === 'students'
                    ? isEn
                        ? 'Search student name, class, or project...'
                        : 'Cari nama siswa, kelas, atau proyek...'
                    : isEn
                      ? 'Search student reports...'
                      : 'Cari laporan siswa...'
            }
            rightRail={activeTab === 'overview' ? overviewRightRail : undefined}
            modals={modalsNode}
        >
            {/* ==================== TAB: OVERVIEW ==================== */}
            {activeTab === 'overview' && (
                <>
                    <section className="nd-hero-banner">
                        <div className="nd-hero-banner-content">
                            <span className="nd-hero-kicker">
                                {guild?.name ?? (isEn ? 'PARTNER SCHOOL' : 'SEKOLAH MITRA')}
                            </span>
                            <h2>
                                {isEn
                                    ? `Welcome, ${userName.split(' ')[0]}!`
                                    : `Selamat datang, ${userName.split(' ')[0]}!`}
                            </h2>
                            <p>
                                {isEn
                                    ? `Supervising ${summary.totalStudents} intern students with ${summary.todayReports} daily reports submitted today.`
                                    : `Memantau ${summary.totalStudents} siswa PKL binaan dengan ${summary.todayReports} laporan harian masuk hari ini.`}
                            </p>
                            <div className="nd-hero-actions">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('students')}
                                    className="nd-hero-btn"
                                >
                                    <Users size={15} />
                                    {isEn ? 'View Students' : 'Lihat Daftar Siswa'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('reports')}
                                    className="nd-hero-btn nd-hero-btn--ghost"
                                >
                                    <FileText size={15} />
                                    {isEn ? 'Daily Reports' : 'Laporan Harian'}
                                </button>
                            </div>
                        </div>

                        <svg
                            className="nd-hero-art"
                            viewBox="0 0 140 140"
                            fill="none"
                            aria-hidden="true"
                        >
                            <g className="nd-hero-orbit">
                                <circle
                                    cx="70"
                                    cy="70"
                                    r="56"
                                    stroke="#D0E3FF"
                                    strokeOpacity="0.24"
                                    strokeDasharray="4 6"
                                />
                                <ellipse
                                    cx="70"
                                    cy="70"
                                    rx="60"
                                    ry="24"
                                    transform="rotate(-24 70 70)"
                                    stroke="#7096D1"
                                    strokeOpacity="0.55"
                                    strokeWidth="1.2"
                                />
                                <circle cx="116" cy="46" r="3.5" fill="#7096D1" />
                                <circle cx="24" cy="92" r="2.5" fill="#D0E3FF" />
                            </g>
                            <path
                                className="nd-hero-star"
                                d="M70 40 L76 64 L100 70 L76 76 L70 100 L64 76 L40 70 L64 64 Z"
                                fill="#F9FCFF"
                            />
                        </svg>
                    </section>

                    <div className="nd-kpi-grid">
                        {[
                            {
                                label: isEn ? 'Total Students' : 'Total Siswa PKL',
                                value: summary.totalStudents,
                                hint: `${summary.activeStudents} ${isEn ? 'active accounts' : 'akun aktif'}`,
                            },
                            {
                                label: isEn ? 'Division Placed' : 'Sudah Pilih Divisi',
                                value: summary.onboardedStudents,
                                hint: `${isEn ? 'of' : 'dari'} ${summary.totalStudents} ${isEn ? 'students' : 'siswa'}`,
                            },
                            {
                                label: isEn ? 'Total Reports' : 'Total Laporan',
                                value: summary.totalReports,
                                hint: `${summary.todayReports} ${isEn ? 'submitted today' : 'masuk hari ini'}`,
                            },
                            {
                                label: isEn ? 'Evaluations' : 'Hasil Evaluasi',
                                value: summary.evaluatedCount,
                                hint: `Golden Ticket: ${summary.goldenTicketCount}`,
                            },
                        ].map((kpi) => (
                            <div key={kpi.label} className="nd-kpi-card">
                                <span className="nd-kpi-label">{kpi.label}</span>
                                <span className="nd-kpi-value">{kpi.value}</span>
                                <span className="nd-kpi-hint">{kpi.hint}</span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <section className="lg:col-span-7 nd-card">
                            <div className="nd-card-head">
                                <div>
                                    <h3 className="nd-card-title">
                                        {isEn ? 'Division Breakdown' : 'Distribusi Divisi Siswa'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? 'Intern placement across Cyberlabs tracks.'
                                            : 'Sebaran siswa binaan pada tiap jalur divisi.'}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                {divisionCounts.map((item) => {
                                    const widthPct = Math.max(
                                        item.count > 0 ? 8 : 0,
                                        Math.round((item.count / maxDivCount) * 100),
                                    );
                                    return (
                                        <div key={item.key} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-[var(--nd-ink)]">
                                                    {item.label}
                                                </span>
                                                <span className="font-bold text-[var(--nd-muted)]">
                                                    {item.count}
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full rounded-full bg-[var(--nd-sky)] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[var(--nd-accent)] transition-all duration-300"
                                                    style={{ width: `${widthPct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="lg:col-span-5 nd-card flex flex-col justify-between">
                            <div className="nd-card-head">
                                <div>
                                    <h3 className="nd-card-title">
                                        {isEn ? 'Placement Rate' : 'Rasio Penempatan'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn ? 'Onboarding completion' : 'Siswa sudah pilih jalur'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col items-center justify-center py-2">
                                <div className="relative h-32 w-32 grid place-items-center">
                                    <svg
                                        className="h-32 w-32 -rotate-90"
                                        viewBox="0 0 112 112"
                                        aria-hidden="true"
                                    >
                                        <circle
                                            cx="56"
                                            cy="56"
                                            r={donutRadius}
                                            fill="none"
                                            stroke="var(--nd-sky)"
                                            strokeWidth="10"
                                        />
                                        <circle
                                            cx="56"
                                            cy="56"
                                            r={donutRadius}
                                            fill="none"
                                            stroke="var(--nd-accent)"
                                            strokeWidth="10"
                                            strokeLinecap="round"
                                            strokeDasharray={donutCirc}
                                            strokeDashoffset={donutOffset}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-extrabold tracking-tight text-[var(--nd-ink)]">
                                            {onboardRatio}%
                                        </span>
                                        <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                            {isEn ? 'Placed' : 'Siap PKL'}
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-3 text-center text-xs text-[var(--nd-muted)]">
                                    {summary.onboardedStudents} / {summary.totalStudents}{' '}
                                    {isEn ? 'students placed' : 'siswa sudah memilih divisi'}
                                </p>
                            </div>
                        </section>
                    </div>

                    <ReportInboxPanel
                        reports={recentReports}
                        storageKey={`ct-report-inbox-guild-${guild?.id ?? 'all'}-${userName}`}
                        lang={lang}
                        onOpenReport={(rep) => {
                            setSelectedReport(rep);
                            setActiveTab('reports');
                        }}
                        onViewAll={() => handleSwitchTab('reports')}
                    />
                </>
            )}

            {/* ==================== TAB: STUDENTS (DETAIL VIEW OR LIST) ==================== */}
            {activeTab === 'students' && selectedStudent && (
                <div className="space-y-5 nd-tab-enter">
                    <div>
                        <button
                            type="button"
                            onClick={() => setSelectedStudent(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Students' : 'Kembali ke Daftar Siswa'}
                        </button>
                    </div>

                    <section className="nd-card space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <span className="nd-avatar nd-avatar--lg shrink-0">
                                    {getInitials(selectedStudent.name)}
                                </span>
                                <div className="min-w-0">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                        {selectedStudent.division_label ?? (isEn ? 'Pending' : 'Belum pilih')} · Rank{' '}
                                        {selectedStudent.class_rank}
                                    </span>
                                    <h2 className="text-xl font-extrabold text-[var(--nd-ink)] truncate">
                                        {selectedStudent.name}
                                    </h2>
                                    <p className="text-xs text-[var(--nd-muted)] truncate">
                                        {selectedStudent.email}
                                        {selectedStudent.period_name
                                            ? ` · ${selectedStudent.period_name}`
                                            : ''}
                                    </p>
                                </div>
                            </div>

                            {selectedStudent.boss_evaluation && (
                                <span className="nd-badge nd-badge--active">
                                    {selectedStudent.boss_evaluation.stage_label}:{' '}
                                    {selectedStudent.boss_evaluation.decision_label} (
                                    {selectedStudent.boss_evaluation.total_score})
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Main Project' : 'Project Utama'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.project_title ?? '-'}
                                </p>
                            </div>
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Task Progress' : 'Progres Tugas'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.quests_done}/{selectedStudent.quests_total}
                                </p>
                            </div>
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Submitted Reports' : 'Laporan Terkirim'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.reports_count}
                                    {selectedStudent.latest_report_date
                                        ? ` (${selectedStudent.latest_report_date})`
                                        : ''}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="nd-card space-y-4">
                        <div className="nd-card-head">
                            <div>
                                <h3 className="nd-card-title">
                                    {isEn ? 'Progress Reports' : 'Riwayat Laporan'} (
                                    {selectedStudent.recent_reports.length})
                                </h3>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Latest daily and weekly logs from this student.'
                                        : 'Catatan harian dan mingguan yang dikirim siswa ini.'}
                                </p>
                            </div>
                        </div>

                        {selectedStudent.recent_reports.length === 0 ? (
                            <p className="py-8 text-center text-xs text-[var(--nd-muted)]">
                                {isEn
                                    ? 'No reports submitted yet.'
                                    : 'Belum ada laporan yang dikirim.'}
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedStudent.recent_reports.map((rep: GuildLeaderReportItem) => (
                                    <div key={rep.id} className="nd-subbox space-y-2">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="font-bold text-[var(--nd-ink)]">
                                                {rep.title}
                                            </span>
                                            <span className="nd-badge nd-badge--accent uppercase">
                                                {rep.report_date ?? '-'}
                                            </span>
                                        </div>
                                        <p className="text-xs leading-relaxed text-[var(--nd-muted)] whitespace-pre-line">
                                            {renderTextWithLinks(
                                                rep.content,
                                                'underline font-semibold text-[var(--nd-accent)] hover:opacity-75 break-all',
                                            )}
                                        </p>
                                        {rep.image_url && (
                                            <button
                                                type="button"
                                                onClick={() => setLightboxUrl(rep.image_url ?? null)}
                                                className="block pt-1 cursor-zoom-in"
                                            >
                                                <img
                                                    src={rep.image_url}
                                                    alt={rep.title}
                                                    className="max-h-44 rounded-lg border border-[var(--nd-border)] object-cover"
                                                />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            )}

            {activeTab === 'students' && !selectedStudent && (
                <section className="nd-card space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="nd-segmented flex-wrap">
                            {[
                                { value: 'all', label: isEn ? 'All' : 'Semua' },
                                { value: 'programmer', label: 'Programmer' },
                                { value: 'dkv', label: 'DKV' },
                                { value: 'digital_marketer', label: 'Digital Marketing' },
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    data-active={divisionFilter === opt.value ? 'true' : 'false'}
                                    onClick={() => {
                                        setDivisionFilter(opt.value);
                                        setStudentPage(1);
                                    }}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        {periods.length > 0 && (
                            <div className="sm:w-52">
                                <NdSelect
                                    value={periodFilter}
                                    onChange={(val) => {
                                        setPeriodFilter(val);
                                        setStudentPage(1);
                                    }}
                                    options={[
                                        {
                                            value: 'all',
                                            label: isEn ? 'All Periods' : 'Semua Periode',
                                        },
                                        ...periods.map((p) => ({
                                            value: String(p.id),
                                            label: p.name,
                                        })),
                                    ]}
                                    ariaLabel={isEn ? 'Filter period' : 'Filter periode'}
                                />
                            </div>
                        )}
                    </div>

                    <div className="nd-table-wrap">
                        <table className="nd-table">
                            <thead>
                                <tr>
                                    <th>{isEn ? 'Student' : 'Siswa'}</th>
                                    <th>{isEn ? 'Division' : 'Divisi'}</th>
                                    <th>{isEn ? 'Main Project' : 'Project Utama'}</th>
                                    <th>{isEn ? 'Tasks' : 'Tugas'}</th>
                                    <th>{isEn ? 'Reports' : 'Laporan'}</th>
                                    <th className="text-right">{isEn ? 'Action' : 'Detail'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedStudents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-xs text-[var(--nd-muted)]"
                                        >
                                            {isEn
                                                ? 'No matching students found.'
                                                : 'Belum ada data siswa yang cocok.'}
                                        </td>
                                    </tr>
                                ) : (
                                    pagedStudents.map((student) => {
                                        const pct =
                                            student.quests_total > 0
                                                ? Math.round(
                                                      (student.quests_done / student.quests_total) *
                                                          100,
                                                  )
                                                : 0;
                                        return (
                                            <tr
                                                key={student.id}
                                                onClick={() => setSelectedStudent(student)}
                                                className="cursor-pointer"
                                            >
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <span className="nd-avatar shrink-0">
                                                            {getInitials(student.name)}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-[var(--nd-ink)] truncate">
                                                                {student.name}
                                                            </p>
                                                            <p className="text-xs text-[var(--nd-muted)] truncate">
                                                                {student.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="nd-badge nd-badge--accent">
                                                        {student.division_label ??
                                                            (isEn ? 'Pending' : 'Belum pilih')}
                                                    </span>
                                                </td>
                                                <td className="max-w-[220px]">
                                                    <p className="truncate text-xs font-semibold text-[var(--nd-ink)]">
                                                        {student.project_title ?? '-'}
                                                    </p>
                                                    {student.period_name && (
                                                        <p className="text-[11px] text-[var(--nd-subtle)]">
                                                            {student.period_name}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="min-w-[110px]">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1.5 w-16 rounded-full bg-[var(--nd-sky)] overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full bg-[var(--nd-accent)]"
                                                                style={{ width: `${pct}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-bold text-[var(--nd-ink)]">
                                                            {student.quests_done}/{student.quests_total}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="text-xs font-bold text-[var(--nd-ink)]">
                                                        {student.reports_count}
                                                    </span>
                                                    {student.latest_report_date && (
                                                        <p className="text-[11px] text-[var(--nd-subtle)]">
                                                            {student.latest_report_date}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="text-right">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedStudent(student);
                                                        }}
                                                        className="nd-btn-ghost"
                                                    >
                                                        <BookOpen size={13} />
                                                        <span>{isEn ? 'Inspect' : 'Lihat'}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {totalStudentPages > 1 && (
                        <div className="flex items-center justify-between pt-2 border-t border-[var(--nd-border)] text-xs">
                            <span className="text-[var(--nd-muted)]">
                                {isEn ? 'Page' : 'Halaman'} {safeStudentPage} / {totalStudentPages}{' '}
                                ({filteredStudents.length} {isEn ? 'students' : 'siswa'})
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safeStudentPage <= 1}
                                    onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                                    className="nd-btn-ghost disabled:opacity-40"
                                >
                                    <ChevronLeft size={14} />
                                </button>
                                <button
                                    type="button"
                                    disabled={safeStudentPage >= totalStudentPages}
                                    onClick={() =>
                                        setStudentPage((p) => Math.min(totalStudentPages, p + 1))
                                    }
                                    className="nd-btn-ghost disabled:opacity-40"
                                >
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* ==================== TAB: DAILY REPORTS (DETAIL VIEW OR GRID) ==================== */}
            {activeTab === 'reports' && selectedReport && (
                <div className="space-y-5 nd-tab-enter">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => setSelectedReport(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Daily Reports' : 'Kembali ke Laporan Harian'}
                        </button>

                        {selectedReport.user_id && (
                            <button
                                type="button"
                                onClick={() => {
                                    const target = students.find(
                                        (s) => s.id === selectedReport.user_id,
                                    );
                                    if (target) {
                                        setSelectedReport(null);
                                        setSelectedStudent(target);
                                        setActiveTab('students');
                                    }
                                }}
                                className="nd-btn-ghost"
                            >
                                <Users size={14} />
                                {isEn ? 'View Student Profile' : 'Lihat Profil Siswa'}
                            </button>
                        )}
                    </div>

                    <article className="nd-card space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--nd-border)]">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="nd-avatar h-11 w-11 rounded-xl text-sm shrink-0">
                                    {getInitials(selectedReport.student_name ?? 'S')}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                        {selectedReport.student_name ?? '-'} ·{' '}
                                        {selectedReport.report_date ?? '-'}
                                    </p>
                                    <h2 className="text-xl font-extrabold text-[var(--nd-ink)] mt-0.5">
                                        {selectedReport.title}
                                    </h2>
                                </div>
                            </div>
                            <span className="nd-badge nd-badge--accent uppercase">
                                {selectedReport.type}
                            </span>
                        </div>

                        <p className="text-sm leading-relaxed text-[var(--nd-muted)] whitespace-pre-line">
                            {renderTextWithLinks(
                                selectedReport.content,
                                'underline font-semibold text-[var(--nd-accent)] hover:opacity-75 break-all',
                            )}
                        </p>

                        {selectedReport.image_url && (
                            <button
                                type="button"
                                onClick={() => setLightboxUrl(selectedReport.image_url ?? null)}
                                className="block rounded-2xl overflow-hidden border border-[var(--nd-border)] cursor-zoom-in"
                            >
                                <img
                                    src={selectedReport.image_url}
                                    alt={selectedReport.title}
                                    className="w-full max-h-[460px] object-contain bg-[var(--nd-soft)]"
                                />
                            </button>
                        )}
                    </article>
                </div>
            )}

            {activeTab === 'reports' && !selectedReport && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Panel: Student Picker for Per-Student Report Review */}
                    <aside className="lg:col-span-4 nd-card space-y-3">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--nd-border)]">
                            <div>
                                <h3 className="text-sm font-extrabold text-[var(--nd-ink)]">
                                    {isEn ? 'By Student' : 'Pilih Siswa'}
                                </h3>
                                <p className="text-[11px] text-[var(--nd-muted)]">
                                    {isEn
                                        ? 'Filter reports per intern.'
                                        : 'Klik nama siswa untuk fokus laporannya.'}
                                </p>
                            </div>
                            <span className="nd-badge nd-badge--accent">{students.length}</span>
                        </div>

                        <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
                            <button
                                type="button"
                                onClick={() => setReportStudentId('all')}
                                className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                                    reportStudentId === 'all'
                                        ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)] text-[var(--nd-ink)]'
                                        : 'border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-ink)] hover:bg-[var(--nd-sky)]/60'
                                }`}
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="nd-avatar shrink-0">
                                        <Users size={14} />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold truncate">
                                            {isEn ? 'All Students' : 'Semua Siswa'}
                                        </p>
                                        <p className="text-[11px] text-[var(--nd-muted)]">
                                            {isEn ? 'Combined feed' : 'Gabungan semua laporan'}
                                        </p>
                                    </div>
                                </div>
                                <span className="nd-badge nd-badge--accent shrink-0">
                                    {recentReports.length}
                                </span>
                            </button>

                            {reportStudentsList.map((stu) => {
                                const isActive = reportStudentId === stu.id;
                                return (
                                    <button
                                        key={stu.id}
                                        type="button"
                                        onClick={() => setReportStudentId(stu.id)}
                                        className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                                            isActive
                                                ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)] text-[var(--nd-ink)]'
                                                : 'border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-ink)] hover:bg-[var(--nd-sky)]/60'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="nd-avatar shrink-0">
                                                {getInitials(stu.name)}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold truncate">
                                                    {stu.name}
                                                </p>
                                                <p className="text-[11px] text-[var(--nd-muted)] truncate">
                                                    {stu.division_label ?? (isEn ? 'No div' : 'Belum pilih')} · Rank {stu.class_rank}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span
                                                className={`inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                                    stu.reports_count > 0
                                                        ? 'bg-[var(--nd-accent)] text-white'
                                                        : 'bg-[var(--nd-card)] text-[var(--nd-muted)] border border-[var(--nd-border)]'
                                                }`}
                                            >
                                                {stu.reports_count}
                                            </span>
                                            {stu.latest_report_date && (
                                                <p className="mt-0.5 text-[10px] text-[var(--nd-subtle)]">
                                                    {stu.latest_report_date}
                                                </p>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </aside>

                    {/* Right Panel: Selected Student Profile Banner + Clean Timeline Report List */}
                    <section className="lg:col-span-8 space-y-4">
                        {activeReportStudent && (
                            <div className="nd-card flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="nd-avatar nd-avatar--lg shrink-0">
                                        {getInitials(activeReportStudent.name)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                            {activeReportStudent.division_label ?? '-'} · Rank{' '}
                                            {activeReportStudent.class_rank}{' '}
                                            {activeReportStudent.class_name
                                                ? `(${activeReportStudent.class_name})`
                                                : ''}
                                        </p>
                                        <h3 className="text-base font-extrabold text-[var(--nd-ink)] truncate">
                                            {activeReportStudent.name}
                                        </h3>
                                        <p className="text-xs text-[var(--nd-muted)] truncate">
                                            {activeReportStudent.project_title ??
                                                (isEn ? 'No project chosen' : 'Belum memilih proyek utama')}{' '}
                                            · {activeReportStudent.quests_done}/{activeReportStudent.quests_total} Quest
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedStudent(activeReportStudent);
                                        setActiveTab('students');
                                    }}
                                    className="nd-btn-ghost shrink-0"
                                >
                                    <Users size={14} />
                                    <span>{isEn ? 'Full Profile' : 'Profil Lengkap'}</span>
                                </button>
                            </div>
                        )}

                        <div className="nd-card space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="nd-segmented flex-wrap">
                                    {[
                                        { value: 'all', label: isEn ? 'All' : 'Semua' },
                                        { value: 'daily', label: isEn ? 'Daily' : 'Harian' },
                                        { value: 'weekly', label: isEn ? 'Weekly' : 'Mingguan' },
                                        { value: 'milestone', label: 'Milestone' },
                                        { value: 'issue', label: isEn ? 'Issue' : 'Kendala' },
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            data-active={reportTypeFilter === opt.value ? 'true' : 'false'}
                                            onClick={() =>
                                                setReportTypeFilter(
                                                    opt.value as
                                                        | 'all'
                                                        | 'daily'
                                                        | 'weekly'
                                                        | 'milestone'
                                                        | 'issue',
                                                )
                                            }
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                <span className="nd-badge nd-badge--accent">
                                    {filteredReports.length} {isEn ? 'Reports' : 'Laporan'}
                                </span>
                            </div>

                            {filteredReports.length === 0 ? (
                                <div className="py-12 text-center text-xs text-[var(--nd-muted)] rounded-xl border border-dashed border-[var(--nd-border)]">
                                    {activeReportStudent
                                        ? isEn
                                            ? `${activeReportStudent.name} has no matching reports yet.`
                                            : `${activeReportStudent.name} belum memiliki laporan pada filter ini.`
                                        : isEn
                                          ? 'No matching reports found.'
                                          : 'Belum ada laporan yang cocok.'}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {filteredReports.map((rep) => (
                                        <article
                                            key={rep.id}
                                            onClick={() => setSelectedReport(rep)}
                                            className="rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] p-4 cursor-pointer transition-colors hover:border-[var(--nd-accent)] hover:bg-[var(--nd-sky)]/35 space-y-2.5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    {!activeReportStudent && (
                                                        <span className="nd-avatar shrink-0">
                                                            {getInitials(rep.student_name ?? 'S')}
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-bold text-[var(--nd-ink)] truncate">
                                                            {activeReportStudent
                                                                ? rep.report_date ?? '-'
                                                                : `${rep.student_name} · ${rep.report_date ?? '-'}`}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <span className="nd-badge nd-badge--accent uppercase">
                                                        {rep.type}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-[var(--nd-accent)]">
                                                        {isEn ? 'Read →' : 'Baca →'}
                                                    </span>
                                                </div>
                                            </div>

                                            <h4 className="text-sm font-extrabold text-[var(--nd-ink)]">
                                                {rep.title}
                                            </h4>

                                            <p className="text-xs leading-relaxed text-[var(--nd-muted)] line-clamp-2">
                                                {rep.content}
                                            </p>

                                            {rep.image_url && (
                                                <img
                                                    src={rep.image_url}
                                                    alt={rep.title}
                                                    className="h-32 w-auto rounded-lg border border-[var(--nd-border)] object-cover"
                                                />
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </NormalDashboardShell>
    );
}
