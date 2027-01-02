import type React from 'react';
import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    ExternalLink,
    FileText,
    LayoutDashboard,
    MessageSquarePlus,
    Send,
    Users,
} from 'lucide-react';
import { ReportInboxPanel } from '@/Components/Shared/ReportInboxPanel';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import { renderTextWithLinks } from '@/lib/linkifyText';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type {
    TrainerDashboardProps,
    TrainerQuestLogItem,
    TrainerReportItem,
    TrainerStudent,
} from '@/types/trainer';

export type NormalTrainerTabKey = 'overview' | 'students' | 'logs' | 'reports';

interface NormalTrainerDashboardProps extends TrainerDashboardProps {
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
    if (parts.length === 0) return 'M';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function TrainerMiniCalendar({
    lang,
    reports,
}: {
    lang: LandingLang;
    reports: TrainerReportItem[];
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
        reports.forEach((r) => {
            if (r.report_date?.startsWith(prefix)) {
                const d = Number(r.report_date.slice(8, 10));
                if (!Number.isNaN(d)) set.add(d);
            }
        });
        return set;
    }, [reports, year, month]);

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

export function NormalTrainerDashboard({
    userName,
    assignmentScope,
    students,
    recentLogs,
    recentReports,
    summary,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
}: NormalTrainerDashboardProps) {
    const isEn = lang === 'en';
    const [tab, setTab] = useState<NormalTrainerTabKey>('overview');
    const [search, setSearch] = useState('');
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [studentPage, setStudentPage] = useState(1);
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
    const [selectedReport, setSelectedReport] = useState<TrainerReportItem | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const feedbackForm = useForm({ message: '' });

    const selectedStudent: TrainerStudent | null = useMemo(
        () => students.find((s) => s.id === selectedStudentId) ?? null,
        [students, selectedStudentId],
    );

    const navItems: NormalDashboardNavItem<NormalTrainerTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'students',
                label: isEn ? 'Mentees' : 'Siswa Bimbingan',
                icon: Users,
                badge: students.length,
            },
            {
                key: 'logs',
                label: isEn ? 'Task Proofs' : 'Bukti Tugas',
                icon: ClipboardCheck,
                badge: recentLogs.length,
            },
            {
                key: 'reports',
                label: isEn ? 'Reports' : 'Laporan Siswa',
                icon: FileText,
                badge: recentReports.length,
            },
        ],
        [isEn, students.length, recentLogs.length, recentReports.length],
    );

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            if (divisionFilter !== 'all' && s.division !== divisionFilter) return false;
            if (!q) return true;
            return (
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.main_quest_title ?? '').toLowerCase().includes(q) ||
                (s.project_theme_name ?? '').toLowerCase().includes(q)
            );
        });
    }, [students, search, divisionFilter]);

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

    const filteredLogs = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return recentLogs;
        return recentLogs.filter(
            (l) =>
                (l.student_name ?? '').toLowerCase().includes(q) ||
                l.quest_title.toLowerCase().includes(q) ||
                (l.notes ?? '').toLowerCase().includes(q),
        );
    }, [recentLogs, search]);

    const filteredReports = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return recentReports;
        return recentReports.filter(
            (r) =>
                (r.student_name ?? '').toLowerCase().includes(q) ||
                r.title.toLowerCase().includes(q) ||
                r.content.toLowerCase().includes(q),
        );
    }, [recentReports, search]);

    const divisionBars = useMemo(
        () => [
            { label: 'Programmer', count: summary.progCount },
            { label: 'DKV', count: summary.dkvCount },
            { label: 'Digital Marketing', count: summary.dmCount },
        ],
        [summary],
    );
    const maxDivCount = Math.max(1, ...divisionBars.map((d) => d.count));

    const projectRatio =
        summary.totalStudents > 0
            ? Math.round((summary.withMainQuest / summary.totalStudents) * 100)
            : 0;
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (projectRatio / 100) * donutCirc;

    const handleSwitchTab = (next: NormalTrainerTabKey) => {
        setSelectedStudentId(null);
        setSelectedReport(null);
        setTab(next);
    };

    const activeNavTitle =
        navItems.find((i) => i.key === tab)?.label ??
        (isEn ? 'Overview' : 'Ringkasan');

    const pageHeaderTitle =
        tab === 'students' && selectedStudent
            ? `${activeNavTitle} · ${selectedStudent.name}`
            : tab === 'reports' && selectedReport
              ? `${activeNavTitle} · ${selectedReport.student_name ?? ''}`
              : activeNavTitle;

    const overviewRightRail = (
        <>
            <TrainerMiniCalendar lang={lang} reports={recentReports} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">
                            {isEn ? 'Latest Proofs' : 'Bukti Tugas Terbaru'}
                        </h3>
                        <p className="nd-card-sub">
                            {isEn ? 'Recent task submissions' : 'Setoran tugas terbaru'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('logs')}
                        className="nd-btn-ghost"
                    >
                        {isEn ? 'All' : 'Semua'}
                    </button>
                </div>

                {recentLogs.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn ? 'No proofs submitted yet.' : 'Belum ada bukti tugas.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {recentLogs.slice(0, 4).map((log) => (
                            <button
                                key={log.id}
                                type="button"
                                onClick={() => handleSwitchTab('logs')}
                                className="nd-rail-item"
                            >
                                <span className="nd-rail-icon">
                                    <CheckCircle2 size={16} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{log.student_name}</p>
                                    <p className="nd-rail-meta">
                                        {log.quest_title} · +{log.xp_earned} XP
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

    return (
        <NormalDashboardShell
            roleLabel={`${isEn ? 'Technical Mentor' : 'Mentor Teknis'} · ${assignmentScope.summary_label}`}
            userName={userName}
            pageTitle={pageHeaderTitle}
            navItems={navItems}
            activeKey={tab}
            onSelectKey={handleSwitchTab}
            lang={lang}
            onChangeLang={onChangeLang}
            onToggleMode={onToggleMode}
            onLogout={onLogout}
            searchValue={
                (tab === 'students' && !selectedStudent) ||
                tab === 'logs' ||
                (tab === 'reports' && !selectedReport)
                    ? search
                    : undefined
            }
            onSearchChange={
                (tab === 'students' && !selectedStudent) ||
                tab === 'logs' ||
                (tab === 'reports' && !selectedReport)
                    ? (val) => {
                          setSearch(val);
                          setStudentPage(1);
                      }
                    : undefined
            }
            searchPlaceholder={
                tab === 'students'
                    ? isEn
                        ? 'Search student or project...'
                        : 'Cari siswa atau proyek...'
                    : tab === 'logs'
                      ? isEn
                          ? 'Search task proofs...'
                          : 'Cari bukti tugas...'
                      : isEn
                        ? 'Search reports...'
                        : 'Cari laporan siswa...'
            }
            rightRail={tab === 'overview' ? overviewRightRail : undefined}
            modals={modalsNode}
        >
            {/* ==================== TAB: OVERVIEW ==================== */}
            {tab === 'overview' && (
                <>
                    <section className="nd-hero-banner">
                        <div className="nd-hero-banner-content">
                            <span className="nd-hero-kicker">
                                {assignmentScope.summary_label}
                            </span>
                            <h2>
                                {isEn
                                    ? `Ready to mentor, ${userName.split(' ')[0]}!`
                                    : `Siap membimbing, ${userName.split(' ')[0]}!`}
                            </h2>
                            <p>
                                {isEn
                                    ? `Guiding ${summary.totalStudents} mentees with ${summary.totalCompletedQuests} completed tasks and ${summary.totalFeedbacks} feedback notes sent.`
                                    : `Membimbing ${summary.totalStudents} siswa dengan ${summary.totalCompletedQuests} tugas selesai dan ${summary.totalFeedbacks} catatan feedback terkirim.`}
                            </p>
                            <div className="nd-hero-actions">
                                <button
                                    type="button"
                                    onClick={() => handleSwitchTab('students')}
                                    className="nd-hero-btn"
                                >
                                    <Users size={15} />
                                    {isEn ? 'View Mentees' : 'Lihat Siswa'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSwitchTab('reports')}
                                    className="nd-hero-btn nd-hero-btn--ghost"
                                >
                                    <FileText size={15} />
                                    {isEn ? 'Student Reports' : 'Laporan Siswa'}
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
                                label: isEn ? 'Mentees' : 'Siswa Bimbingan',
                                value: summary.totalStudents,
                                hint: `${summary.withMainQuest} ${isEn ? 'with project' : 'punya proyek'}`,
                            },
                            {
                                label: isEn ? 'Tasks Done' : 'Tugas Selesai',
                                value: summary.totalCompletedQuests,
                                hint: `${summary.totalXpEarned} XP`,
                            },
                            {
                                label: isEn ? 'Feedback Sent' : 'Feedback Terkirim',
                                value: summary.totalFeedbacks,
                                hint: isEn ? 'Guidance notes' : 'Catatan arahan',
                            },
                            {
                                label: isEn ? 'Divisions' : 'Sebaran Divisi',
                                value: `${summary.progCount}/${summary.dkvCount}/${summary.dmCount}`,
                                hint: 'Prog · DKV · Digital',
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
                                        {isEn ? 'Mentee Divisions' : 'Sebaran Divisi Bimbingan'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? 'Students grouped by division.'
                                            : 'Jumlah siswa bimbingan per divisi.'}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                {divisionBars.map((item) => {
                                    const widthPct = Math.max(
                                        item.count > 0 ? 8 : 0,
                                        Math.round((item.count / maxDivCount) * 100),
                                    );
                                    return (
                                        <div key={item.label} className="space-y-1.5">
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
                                        {isEn ? 'Project Readiness' : 'Kesiapan Proyek'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? 'Students with active main project'
                                            : 'Siswa dengan proyek utama aktif'}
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
                                            {projectRatio}%
                                        </span>
                                        <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                            {isEn ? 'Active' : 'Aktif'}
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-3 text-center text-xs text-[var(--nd-muted)]">
                                    {summary.withMainQuest} / {summary.totalStudents}{' '}
                                    {isEn ? 'students have a project' : 'siswa punya proyek utama'}
                                </p>
                            </div>
                        </section>
                    </div>

                    <ReportInboxPanel
                        reports={recentReports}
                        storageKey={`ct-report-inbox-trainer-${userName}`}
                        lang={lang}
                        onOpenReport={(rep) => {
                            setSelectedReport(rep);
                            setTab('reports');
                        }}
                        onViewAll={() => handleSwitchTab('reports')}
                    />
                </>
            )}

            {/* ==================== TAB: MENTEES (INLINE DETAIL OR LIST) ==================== */}
            {tab === 'students' && selectedStudent && (
                <div className="space-y-5 nd-tab-enter">
                    <div>
                        <button
                            type="button"
                            onClick={() => setSelectedStudentId(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Mentees' : 'Kembali ke Siswa Bimbingan'}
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
                                        {selectedStudent.division_label ?? '-'} ·{' '}
                                        {selectedStudent.guild_name ?? '-'}
                                    </span>
                                    <h2 className="text-xl font-extrabold text-[var(--nd-ink)] truncate">
                                        {selectedStudent.name}
                                    </h2>
                                    <p className="text-xs text-[var(--nd-muted)] truncate">
                                        {selectedStudent.email} ·{' '}
                                        {selectedStudent.main_quest_title ??
                                            (isEn ? 'No project yet' : 'Belum ada proyek')}
                                    </p>
                                </div>
                            </div>
                            <span className="nd-badge nd-badge--accent">
                                {selectedStudent.quests_done}/{selectedStudent.quests_total} ·{' '}
                                {selectedStudent.total_xp} XP
                            </span>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                feedbackForm.post(`/trainer/students/${selectedStudent.id}/feedback`, {
                                    preserveScroll: true,
                                    onSuccess: () => feedbackForm.reset('message'),
                                });
                            }}
                            className="nd-subbox space-y-3"
                        >
                            <label htmlFor="nt-feedback-msg" className="nd-label">
                                {isEn ? 'Send Mentor Feedback' : 'Kirim Feedback Bimbingan'}
                            </label>
                            <textarea
                                id="nt-feedback-msg"
                                required
                                rows={3}
                                value={feedbackForm.data.message}
                                onChange={(e) => feedbackForm.setData('message', e.target.value)}
                                placeholder={
                                    isEn
                                        ? 'Write guidance or revision notes for the project...'
                                        : 'Tulis arahan atau catatan revisi proyek siswa...'
                                }
                                className="nd-input py-2.5 h-auto resize-y"
                            />
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={feedbackForm.processing}
                                    className="nd-btn-primary"
                                >
                                    <Send size={14} />
                                    {feedbackForm.processing
                                        ? isEn
                                            ? 'Sending...'
                                            : 'Mengirim...'
                                        : isEn
                                          ? 'Send Feedback'
                                          : 'Kirim Feedback'}
                                </button>
                            </div>
                        </form>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <section className="lg:col-span-5 nd-card space-y-3">
                            <h3 className="nd-card-title">
                                {isEn ? 'Feedback History' : 'Riwayat Feedback'} (
                                {selectedStudent.feedbacks.length})
                            </h3>
                            {selectedStudent.feedbacks.length === 0 ? (
                                <p className="text-xs text-[var(--nd-muted)] py-4">
                                    {isEn ? 'No feedback sent yet.' : 'Belum ada feedback.'}
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {selectedStudent.feedbacks.map((fb) => (
                                        <div key={fb.id} className="nd-subbox space-y-1 text-xs">
                                            <div className="flex items-center justify-between text-[11px] text-[var(--nd-subtle)]">
                                                <span className="font-bold text-[var(--nd-ink)]">
                                                    {fb.trainer_name}
                                                </span>
                                                <span>{fb.created_at ?? '-'}</span>
                                            </div>
                                            <p className="text-[var(--nd-muted)] leading-relaxed">
                                                {fb.message}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="lg:col-span-7 nd-card space-y-3">
                            <h3 className="nd-card-title">
                                {isEn ? 'Recent Reports & Proofs' : 'Laporan & Bukti Terbaru'}
                            </h3>
                            {selectedStudent.recent_reports.length === 0 &&
                            selectedStudent.recent_logs.length === 0 ? (
                                <p className="text-xs text-[var(--nd-muted)] py-4">
                                    {isEn
                                        ? 'No reports or task proofs yet.'
                                        : 'Belum ada laporan atau bukti tugas.'}
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {selectedStudent.recent_reports.map((rep) => (
                                        <div key={`r-${rep.id}`} className="nd-subbox space-y-1 text-xs">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-bold text-[var(--nd-ink)]">
                                                    {rep.title}
                                                </span>
                                                <span className="nd-badge nd-badge--accent uppercase">
                                                    {rep.report_date ?? '-'}
                                                </span>
                                            </div>
                                            <p className="text-[var(--nd-muted)] leading-relaxed">
                                                {renderTextWithLinks(
                                                    rep.content,
                                                    'underline font-semibold text-[var(--nd-accent)] break-all',
                                                )}
                                            </p>
                                            {rep.image_url && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setLightboxUrl(rep.image_url ?? null)
                                                    }
                                                    className="block pt-1 cursor-zoom-in"
                                                >
                                                    <img
                                                        src={rep.image_url}
                                                        alt={rep.title}
                                                        className="max-h-36 rounded-lg border border-[var(--nd-border)] object-cover"
                                                    />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            )}

            {tab === 'students' && !selectedStudent && (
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
                        <span className="nd-badge nd-badge--accent">
                            {filteredStudents.length} {isEn ? 'Mentees' : 'Siswa'}
                        </span>
                    </div>

                    <div className="nd-table-wrap">
                        <table className="nd-table">
                            <thead>
                                <tr>
                                    <th>{isEn ? 'Student' : 'Siswa'}</th>
                                    <th>{isEn ? 'Division' : 'Divisi'}</th>
                                    <th>{isEn ? 'Main Project' : 'Proyek Utama'}</th>
                                    <th>{isEn ? 'Progress' : 'Progres'}</th>
                                    <th>{isEn ? 'Feedback' : 'Feedback'}</th>
                                    <th className="text-right">{isEn ? 'Action' : 'Aksi'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedStudents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-10 text-center text-xs text-[var(--nd-muted)]"
                                        >
                                            {students.length === 0
                                                ? isEn
                                                    ? `No students in your scope (${assignmentScope.summary_label}).`
                                                    : `Belum ada siswa dalam cakupan (${assignmentScope.summary_label}).`
                                                : isEn
                                                  ? 'No matching students.'
                                                  : 'Siswa tidak ditemukan.'}
                                        </td>
                                    </tr>
                                ) : (
                                    pagedStudents.map((s) => {
                                        const pct =
                                            s.quests_total > 0
                                                ? Math.round((s.quests_done / s.quests_total) * 100)
                                                : 0;
                                        return (
                                            <tr
                                                key={s.id}
                                                onClick={() => setSelectedStudentId(s.id)}
                                                className="cursor-pointer"
                                            >
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <span className="nd-avatar shrink-0">
                                                            {getInitials(s.name)}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-[var(--nd-ink)] truncate">
                                                                {s.name}
                                                            </p>
                                                            <p className="text-xs text-[var(--nd-muted)] truncate">
                                                                {s.guild_name ?? '-'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="nd-badge nd-badge--accent">
                                                        {s.division_label ?? '-'}
                                                    </span>
                                                </td>
                                                <td className="max-w-[220px]">
                                                    <p className="truncate text-xs font-semibold text-[var(--nd-ink)]">
                                                        {s.main_quest_title ?? '-'}
                                                    </p>
                                                    <p className="text-[11px] text-[var(--nd-subtle)] truncate">
                                                        {s.project_theme_name ??
                                                            (isEn ? 'No theme yet' : 'Belum pilih tema')}
                                                    </p>
                                                </td>
                                                <td className="min-w-[120px]">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1.5 w-16 rounded-full bg-[var(--nd-sky)] overflow-hidden">
                                                            <div
                                                                className="h-full rounded-full bg-[var(--nd-accent)]"
                                                                style={{ width: `${pct}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-bold text-[var(--nd-ink)]">
                                                            {s.quests_done}/{s.quests_total}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="text-xs font-bold text-[var(--nd-ink)]">
                                                    {s.feedbacks_count}
                                                </td>
                                                <td className="text-right">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedStudentId(s.id);
                                                        }}
                                                        className="nd-btn-ghost"
                                                    >
                                                        <MessageSquarePlus size={13} />
                                                        <span>
                                                            {isEn ? 'Feedback' : 'Beri Ulasan'}
                                                        </span>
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
                                {isEn ? 'Page' : 'Halaman'} {safeStudentPage} / {totalStudentPages}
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

            {/* ==================== TAB: TASK PROOFS ==================== */}
            {tab === 'logs' && (
                <div className="space-y-4">
                    {filteredLogs.length === 0 ? (
                        <div className="nd-card py-12 text-center text-xs text-[var(--nd-muted)]">
                            {isEn ? 'No task proofs found.' : 'Belum ada bukti tugas.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredLogs.map((log: TrainerQuestLogItem) => (
                                <article key={log.id} className="nd-card space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="nd-avatar shrink-0">
                                                {getInitials(log.student_name ?? 'S')}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-[var(--nd-ink)] truncate">
                                                    {log.student_name}
                                                </p>
                                                <p className="text-[11px] text-[var(--nd-subtle)]">
                                                    {log.completed_at ?? '-'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="nd-badge nd-badge--active shrink-0">
                                            +{log.xp_earned} XP
                                        </span>
                                    </div>

                                    <h3 className="text-sm font-extrabold text-[var(--nd-ink)]">
                                        {log.quest_title}
                                    </h3>

                                    {log.notes && (
                                        <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                                            {renderTextWithLinks(
                                                log.notes,
                                                'underline font-semibold text-[var(--nd-accent)] break-all',
                                            )}
                                        </p>
                                    )}

                                    {log.proof_image_url && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setLightboxUrl(log.proof_image_url ?? null)
                                            }
                                            className="block w-full rounded-xl overflow-hidden border border-[var(--nd-border)] cursor-zoom-in"
                                        >
                                            <img
                                                src={log.proof_image_url}
                                                alt={log.quest_title}
                                                className="w-full h-36 object-cover"
                                            />
                                        </button>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ==================== TAB: STUDENT REPORTS (INLINE DETAIL OR GRID) ==================== */}
            {tab === 'reports' && selectedReport && (
                <div className="space-y-5 nd-tab-enter">
                    <div>
                        <button
                            type="button"
                            onClick={() => setSelectedReport(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Reports' : 'Kembali ke Laporan Siswa'}
                        </button>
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
                                'underline font-semibold text-[var(--nd-accent)] break-all',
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

            {tab === 'reports' && !selectedReport && (
                <div className="space-y-4">
                    {filteredReports.length === 0 ? (
                        <div className="nd-card py-12 text-center text-xs text-[var(--nd-muted)]">
                            {isEn ? 'No reports found.' : 'Belum ada laporan siswa.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredReports.map((rep) => (
                                <article
                                    key={rep.id}
                                    onClick={() => setSelectedReport(rep)}
                                    className="nd-card cursor-pointer transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-3"
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className="nd-avatar shrink-0">
                                                    {getInitials(rep.student_name ?? 'S')}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-[var(--nd-ink)] truncate">
                                                        {rep.student_name}
                                                    </p>
                                                    <p className="text-[11px] text-[var(--nd-subtle)]">
                                                        {rep.report_date ?? '-'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="nd-badge nd-badge--accent uppercase shrink-0">
                                                {rep.type}
                                            </span>
                                        </div>

                                        <h3 className="text-sm font-extrabold text-[var(--nd-ink)] line-clamp-1">
                                            {rep.title}
                                        </h3>

                                        <p className="text-xs leading-relaxed text-[var(--nd-muted)] line-clamp-3">
                                            {rep.content}
                                        </p>
                                    </div>

                                    {rep.image_url && (
                                        <img
                                            src={rep.image_url}
                                            alt={rep.title}
                                            className="w-full h-36 rounded-xl border border-[var(--nd-border)] object-cover"
                                        />
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </NormalDashboardShell>
    );
}
