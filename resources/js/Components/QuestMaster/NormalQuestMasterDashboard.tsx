import type React from 'react';
import { useMemo, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Copy,
    ExternalLink,
    FileText,
    KeyRound,
    LayoutDashboard,
    Plus,
    Power,
    UserCheck,
    Users,
} from 'lucide-react';
import {
    MentorAssignmentEditor,
    type MentorScopeDraft,
} from '@/Components/Shared/MentorAssignmentEditor';
import { ReportInboxPanel } from '@/Components/Shared/ReportInboxPanel';
import { NdSelect } from '@/Components/ui/NdSelect';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import { renderTextWithLinks } from '@/lib/linkifyText';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import {
    buildCyberWarriorInviteLetter,
    type QuestMasterDashboardProps,
    type QuestMasterMentorItem,
    type QuestMasterReportItem,
    type QuestMasterStudent,
    type QuestMasterToken,
} from '@/types/questMaster';

export type NormalQuestMasterTabKey =
    | 'overview'
    | 'students'
    | 'reports'
    | 'quests'
    | 'tokens'
    | 'mentors';

interface NormalQuestMasterDashboardProps extends QuestMasterDashboardProps {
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

function normalizeReportType(raw: string): 'daily' | 'weekly' | 'milestone' {
    const v = raw.toLowerCase();
    if (v.includes('minggu') || v === 'weekly') return 'weekly';
    if (v.includes('milestone')) return 'milestone';
    return 'daily';
}

function QuestMasterMiniCalendar({
    lang,
    reports,
}: {
    lang: LandingLang;
    reports: QuestMasterReportItem[];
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

export function NormalQuestMasterDashboard({
    userName,
    students,
    recentReports,
    quests,
    guilds,
    periods,
    tokens,
    mentors,
    summary,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
}: NormalQuestMasterDashboardProps) {
    const isEn = lang === 'en';
    const [tab, setTab] = useState<NormalQuestMasterTabKey>('overview');
    const [search, setSearch] = useState('');
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [reportTypeFilter, setReportTypeFilter] = useState<
        'all' | 'daily' | 'weekly' | 'milestone'
    >('all');
    const [studentPage, setStudentPage] = useState(1);
    const [selectedStudent, setSelectedStudent] =
        useState<QuestMasterStudent | null>(null);
    const [selectedReport, setSelectedReport] =
        useState<QuestMasterReportItem | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [editingMentorId, setEditingMentorId] = useState<number | null>(null);
    const [mentorDraft, setMentorDraft] = useState<MentorScopeDraft>({
        all_guilds: false,
        guild_ids: [],
        all_divisions: false,
        divisions: [],
    });
    const [savingMentorId, setSavingMentorId] = useState<number | null>(null);
    const [schoolMode, setSchoolMode] = useState<'existing' | 'new'>('existing');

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

    const navItems: NormalDashboardNavItem<NormalQuestMasterTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'students',
                label: isEn ? 'Students' : 'Siswa PKL',
                icon: Users,
                badge: students.length,
            },
            {
                key: 'reports',
                label: isEn ? 'Reports' : 'Pantau Laporan',
                icon: FileText,
                badge: recentReports.length,
            },
            {
                key: 'quests',
                label: isEn ? 'Tasks' : 'Kelola Tugas',
                icon: ClipboardList,
                badge: quests.length,
            },
            {
                key: 'tokens',
                label: isEn ? 'Invites' : 'Kode Undangan',
                icon: KeyRound,
                badge: tokens.length,
            },
            {
                key: 'mentors',
                label: isEn ? 'Mentors' : 'Atur Mentor',
                icon: UserCheck,
                badge: mentors.length,
            },
        ],
        [isEn, students.length, recentReports.length, quests.length, tokens.length, mentors.length],
    );

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            if (divisionFilter !== 'all' && s.division !== divisionFilter) return false;
            if (!q) return true;
            return (
                s.name.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.guild_name ?? '').toLowerCase().includes(q) ||
                (s.division_label ?? '').toLowerCase().includes(q)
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

    const filteredReports = useMemo(() => {
        const q = search.trim().toLowerCase();
        return recentReports.filter((rep) => {
            if (
                reportTypeFilter !== 'all' &&
                normalizeReportType(rep.type) !== reportTypeFilter
            ) {
                return false;
            }
            if (!q) return true;
            return (
                (rep.student_name ?? '').toLowerCase().includes(q) ||
                (rep.guild_name ?? '').toLowerCase().includes(q) ||
                rep.title.toLowerCase().includes(q) ||
                rep.content.toLowerCase().includes(q)
            );
        });
    }, [recentReports, search, reportTypeFilter]);

    const handleCopyLetter = async (token: QuestMasterToken) => {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const text = buildCyberWarriorInviteLetter(token, origin, lang);
        await navigator.clipboard.writeText(text);
        setCopiedId(token.id);
        window.setTimeout(() => setCopiedId((prev) => (prev === token.id ? null : prev)), 2200);
    };

    const toggleEditMentor = (mentor: QuestMasterMentorItem) => {
        if (editingMentorId === mentor.id) {
            setEditingMentorId(null);
            return;
        }
        setEditingMentorId(mentor.id);
        setMentorDraft({
            all_guilds: mentor.scope.all_guilds,
            guild_ids: mentor.scope.guild_ids,
            all_divisions: mentor.scope.all_divisions,
            divisions: mentor.scope.divisions,
        });
    };

    const saveMentorScope = (mentorId: number) => {
        setSavingMentorId(mentorId);
        router.put(
            `/quest-master/mentors/${mentorId}/assignments`,
            {
                all_guilds: mentorDraft.all_guilds,
                guild_ids: mentorDraft.guild_ids,
                all_divisions: mentorDraft.all_divisions,
                divisions: mentorDraft.divisions,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setEditingMentorId(null),
                onFinish: () => setSavingMentorId(null),
            },
        );
    };

    const divisionBars = useMemo(
        () => [
            { label: 'Programmer', count: summary.progCount },
            { label: 'DKV', count: summary.dkvCount },
            { label: 'Digital Marketing', count: summary.dmCount },
        ],
        [summary],
    );
    const maxDivCount = Math.max(1, ...divisionBars.map((d) => d.count));

    const activeTaskRatio =
        quests.length > 0 ? Math.round((summary.activeQuests / quests.length) * 100) : 0;
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (activeTaskRatio / 100) * donutCirc;

    const handleSwitchTab = (next: NormalQuestMasterTabKey) => {
        setSelectedStudent(null);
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
            <QuestMasterMiniCalendar lang={lang} reports={recentReports} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">
                            {isEn ? 'Active Invites' : 'Kode Undangan'}
                        </h3>
                        <p className="nd-card-sub">
                            {isEn ? 'Latest registration tokens' : 'Token pendaftaran aktif'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('tokens')}
                        className="nd-btn-ghost"
                    >
                        {isEn ? 'All' : 'Semua'}
                    </button>
                </div>

                {tokens.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn ? 'No invite tokens yet.' : 'Belum ada kode undangan.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {tokens.slice(0, 4).map((tok) => (
                            <button
                                key={tok.id}
                                type="button"
                                onClick={() => handleSwitchTab('tokens')}
                                className="nd-rail-item"
                            >
                                <span className="nd-rail-icon">
                                    <KeyRound size={16} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{tok.code}</p>
                                    <p className="nd-rail-meta">
                                        {tok.label} · {tok.used_count}/{tok.max_uses}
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
            roleLabel={isEn ? 'Cyberlabs Supervisor' : 'Pembina Cyberlabs'}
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
                (tab === 'reports' && !selectedReport)
                    ? search
                    : undefined
            }
            onSearchChange={
                (tab === 'students' && !selectedStudent) ||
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
                        ? 'Search student or school...'
                        : 'Cari siswa atau sekolah...'
                    : isEn
                      ? 'Search student reports...'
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
                                {isEn ? 'CYBERLABS OPERATIONS' : 'OPERASIONAL PEMBINA CYBERLABS'}
                            </span>
                            <h2>
                                {isEn
                                    ? `Welcome, ${userName.split(' ')[0]}!`
                                    : `Selamat datang, ${userName.split(' ')[0]}!`}
                            </h2>
                            <p>
                                {isEn
                                    ? `Coordinating ${summary.totalStudents} intern students, ${summary.activeQuests} active tasks, and ${mentors.length} assigned mentors.`
                                    : `Mengelola ${summary.totalStudents} siswa PKL, ${summary.activeQuests} tugas aktif, dan ${mentors.length} mentor pembimbing.`}
                            </p>
                            <div className="nd-hero-actions">
                                <button
                                    type="button"
                                    onClick={() => handleSwitchTab('tokens')}
                                    className="nd-hero-btn"
                                >
                                    <KeyRound size={15} />
                                    {isEn ? 'Create Invite' : 'Buat Undangan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSwitchTab('mentors')}
                                    className="nd-hero-btn nd-hero-btn--ghost"
                                >
                                    <UserCheck size={15} />
                                    {isEn ? 'Assign Mentors' : 'Atur Mentor'}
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
                                hint: `Prog ${summary.progCount} · DKV ${summary.dkvCount} · DM ${summary.dmCount}`,
                            },
                            {
                                label: isEn ? 'Daily Reports' : 'Laporan Harian',
                                value: summary.totalReports,
                                hint: `${summary.todayReports} ${isEn ? 'today' : 'hari ini'}`,
                            },
                            {
                                label: isEn ? 'Active Tasks' : 'Tugas Aktif',
                                value: summary.activeQuests,
                                hint: `${quests.length} ${isEn ? 'total tasks' : 'total tugas'}`,
                            },
                            {
                                label: isEn ? 'Active Invites' : 'Kode Undangan',
                                value: summary.activeTokens,
                                hint: `${tokens.length} ${isEn ? 'generated' : 'dibuat'}`,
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
                                        {isEn ? 'Division Breakdown' : 'Sebaran Divisi Siswa'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn
                                            ? 'Active interns across divisions.'
                                            : 'Sebaran siswa PKL pada tiap divisi.'}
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
                                        {isEn ? 'Task Catalog Status' : 'Status Katalog Tugas'}
                                    </h3>
                                    <p className="nd-card-sub">
                                        {isEn ? 'Active vs paused tasks' : 'Tugas aktif dibanding nonaktif'}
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
                                            {activeTaskRatio}%
                                        </span>
                                        <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                            {isEn ? 'Active' : 'Aktif'}
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-3 text-center text-xs text-[var(--nd-muted)]">
                                    {summary.activeQuests} / {quests.length}{' '}
                                    {isEn ? 'tasks enabled' : 'tugas diaktifkan'}
                                </p>
                            </div>
                        </section>
                    </div>

                    <ReportInboxPanel
                        reports={recentReports}
                        storageKey={`ct-report-inbox-qm-${userName}`}
                        lang={lang}
                        onOpenReport={(rep) => {
                            setSelectedReport(rep);
                            setTab('reports');
                        }}
                        onViewAll={() => handleSwitchTab('reports')}
                    />
                </>
            )}

            {/* ==================== TAB: STUDENTS (INLINE DETAIL OR LIST) ==================== */}
            {tab === 'students' && selectedStudent && (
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
                                        {selectedStudent.division_label ?? '-'} ·{' '}
                                        {selectedStudent.guild_name ?? '-'}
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
                            <span className="nd-badge nd-badge--accent">
                                {selectedStudent.quests_done}/{selectedStudent.quests_total}{' '}
                                {isEn ? 'Tasks' : 'Tugas'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        <h3 className="nd-card-title">
                            {isEn ? 'Recent Reports' : 'Riwayat Laporan'} (
                            {selectedStudent.recent_reports.length})
                        </h3>
                        {selectedStudent.recent_reports.length === 0 ? (
                            <p className="py-6 text-center text-xs text-[var(--nd-muted)]">
                                {isEn ? 'No reports submitted yet.' : 'Belum ada laporan.'}
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {selectedStudent.recent_reports.map((rep) => (
                                    <div key={rep.id} className="nd-subbox space-y-1.5 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-[var(--nd-ink)]">
                                                {rep.title}
                                            </span>
                                            <span className="nd-badge nd-badge--accent uppercase">
                                                {rep.report_date ?? '-'}
                                            </span>
                                        </div>
                                        <p className="text-[var(--nd-muted)] leading-relaxed whitespace-pre-line">
                                            {renderTextWithLinks(
                                                rep.content,
                                                'underline font-semibold text-[var(--nd-accent)] break-all',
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
                                                    className="max-h-40 rounded-lg border border-[var(--nd-border)] object-cover"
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
                            {filteredStudents.length} {isEn ? 'Students' : 'Siswa'}
                        </span>
                    </div>

                    <div className="nd-table-wrap">
                        <table className="nd-table">
                            <thead>
                                <tr>
                                    <th>{isEn ? 'Student' : 'Siswa'}</th>
                                    <th>{isEn ? 'School' : 'Sekolah'}</th>
                                    <th>{isEn ? 'Division' : 'Divisi'}</th>
                                    <th>{isEn ? 'Tasks' : 'Tugas'}</th>
                                    <th>{isEn ? 'Reports' : 'Laporan'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedStudents.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="py-10 text-center text-xs text-[var(--nd-muted)]"
                                        >
                                            {isEn
                                                ? 'No matching students found.'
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
                                                onClick={() => setSelectedStudent(s)}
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
                                                                {s.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-xs font-medium text-[var(--nd-ink)]">
                                                    {s.guild_name ?? '-'}
                                                </td>
                                                <td>
                                                    <span className="nd-badge nd-badge--accent">
                                                        {s.division_label ?? '-'}
                                                    </span>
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
                                                    {s.reports_count}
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

            {/* ==================== TAB: REPORTS (INLINE DETAIL OR GRID) ==================== */}
            {tab === 'reports' && selectedReport && (
                <div className="space-y-5 nd-tab-enter">
                    <div>
                        <button
                            type="button"
                            onClick={() => setSelectedReport(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Reports' : 'Kembali ke Laporan'}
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
                                        {selectedReport.guild_name ?? '-'} ·{' '}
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
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="nd-segmented">
                            {[
                                { value: 'all', label: isEn ? 'All' : 'Semua' },
                                { value: 'daily', label: isEn ? 'Daily' : 'Harian' },
                                { value: 'weekly', label: isEn ? 'Weekly' : 'Mingguan' },
                                { value: 'milestone', label: 'Milestone' },
                            ].map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    data-active={reportTypeFilter === opt.value ? 'true' : 'false'}
                                    onClick={() =>
                                        setReportTypeFilter(
                                            opt.value as 'all' | 'daily' | 'weekly' | 'milestone',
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
                        <div className="nd-card py-12 text-center text-xs text-[var(--nd-muted)]">
                            {isEn ? 'No matching reports found.' : 'Belum ada laporan yang cocok.'}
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
                                                    <p className="text-[11px] text-[var(--nd-subtle)] truncate">
                                                        {rep.guild_name ?? '-'} · {rep.report_date ?? '-'}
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

            {/* ==================== TAB: MANAGE TASKS ==================== */}
            {tab === 'quests' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <section className="lg:col-span-4 nd-card space-y-4">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <ClipboardList size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Add Task' : 'Tambah Tugas'}
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn ? 'Daily or weekly intern task' : 'Tugas harian atau mingguan'}
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                questForm.post('/quest-master/quests', {
                                    preserveScroll: true,
                                    onSuccess: () => questForm.reset('title', 'description'),
                                });
                            }}
                            className="space-y-3"
                        >
                            <div>
                                <label htmlFor="qm-quest-title" className="nd-label">
                                    {isEn ? 'Task Title' : 'Judul Tugas'}
                                </label>
                                <input
                                    id="qm-quest-title"
                                    type="text"
                                    required
                                    value={questForm.data.title}
                                    onChange={(e) => questForm.setData('title', e.target.value)}
                                    placeholder={
                                        isEn ? 'New task title...' : 'Judul tugas baru...'
                                    }
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="qm-quest-freq" className="nd-label">
                                    {isEn ? 'Frequency' : 'Frekuensi'}
                                </label>
                                <NdSelect
                                    id="qm-quest-freq"
                                    value={questForm.data.frequency}
                                    onChange={(val) =>
                                        questForm.setData('frequency', val as 'daily' | 'weekly')
                                    }
                                    options={[
                                        { value: 'daily', label: isEn ? 'Daily' : 'Harian' },
                                        { value: 'weekly', label: isEn ? 'Weekly' : 'Mingguan' },
                                    ]}
                                />
                            </div>
                            <div>
                                <label htmlFor="qm-quest-div" className="nd-label">
                                    {isEn ? 'Division' : 'Divisi'}
                                </label>
                                <NdSelect
                                    id="qm-quest-div"
                                    value={questForm.data.division}
                                    onChange={(val) => questForm.setData('division', val)}
                                    options={[
                                        {
                                            value: '',
                                            label: isEn ? 'All Divisions' : 'Semua Divisi',
                                        },
                                        { value: 'dkv', label: 'DKV' },
                                        { value: 'digital_marketer', label: 'Digital Marketing' },
                                        { value: 'programmer', label: 'Programmer' },
                                    ]}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={questForm.processing}
                                className="nd-btn-primary w-full"
                            >
                                <Plus size={14} />
                                {isEn ? 'Add Task' : 'Tambah Tugas'}
                            </button>
                        </form>
                    </section>

                    <section className="lg:col-span-8 nd-card space-y-4">
                        <div className="nd-card-head">
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Task List' : 'Daftar Tugas'} ({quests.length})
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Toggle active status for intern tasks.'
                                        : 'Aktifkan atau nonaktifkan tugas untuk siswa.'}
                                </p>
                            </div>
                        </div>

                        <ul className="divide-y divide-[var(--nd-border)]">
                            {quests.map((q) => (
                                <li
                                    key={q.id}
                                    className="py-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold text-sm text-[var(--nd-ink)]">
                                            {q.title}
                                        </p>
                                        <p className="text-xs text-[var(--nd-muted)]">
                                            {q.frequency} · {q.division ?? (isEn ? 'All' : 'Semua')} ·{' '}
                                            {q.xp_reward} XP
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/quest-master/quests/${q.id}/toggle`,
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                        className={`nd-icon-btn ${
                                            q.is_active ? 'nd-icon-btn--active' : ''
                                        }`}
                                        title={
                                            q.is_active
                                                ? isEn
                                                    ? 'Active'
                                                    : 'Aktif'
                                                : isEn
                                                  ? 'Inactive'
                                                  : 'Nonaktif'
                                        }
                                    >
                                        <Power size={14} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}

            {/* ==================== TAB: INVITE TOKENS ==================== */}
            {tab === 'tokens' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <section className="lg:col-span-4 nd-card space-y-4">
                        <div className="flex items-center gap-2.5">
                            <span className="nd-rail-icon">
                                <KeyRound size={17} />
                            </span>
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Create Invite' : 'Buat Undangan'}
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn ? 'Generate registration code' : 'Buat kode pendaftaran'}
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                tokenForm.post('/quest-master/tokens', {
                                    preserveScroll: true,
                                    onSuccess: () => tokenForm.reset('label'),
                                });
                            }}
                            className="space-y-3"
                        >
                            <div>
                                <label htmlFor="qm-tok-label" className="nd-label">
                                    {isEn ? 'Invite Label' : 'Label Undangan'}
                                </label>
                                <input
                                    id="qm-tok-label"
                                    type="text"
                                    required
                                    value={tokenForm.data.label}
                                    onChange={(e) => tokenForm.setData('label', e.target.value)}
                                    placeholder={
                                        isEn
                                            ? 'e.g. SMKN 2 Batch 1...'
                                            : 'Misal: SMKN 2 Gelombang 1...'
                                    }
                                    className="nd-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="qm-tok-school" className="nd-label">
                                    {isEn ? 'School' : 'Sekolah'}
                                </label>
                                <NdSelect
                                    id="qm-tok-school"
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
                                        { value: '', label: isEn ? 'Any School' : 'Semua Sekolah' },
                                        ...guilds.map((g) => ({
                                            value: String(g.id),
                                            label: g.name,
                                        })),
                                        {
                                            value: '__new__',
                                            label: isEn
                                                ? '+ Other / New School...'
                                                : '+ Sekolah Baru (Ketik)...',
                                        },
                                    ]}
                                />
                            </div>

                            {schoolMode === 'new' && (
                                <div>
                                    <label htmlFor="qm-tok-newschool" className="nd-label">
                                        {isEn ? 'New School Name' : 'Nama Sekolah Baru'}
                                    </label>
                                    <input
                                        id="qm-tok-newschool"
                                        type="text"
                                        required
                                        value={tokenForm.data.new_guild_name}
                                        onChange={(e) =>
                                            tokenForm.setData('new_guild_name', e.target.value)
                                        }
                                        placeholder={
                                            isEn ? 'New school name...' : 'Nama sekolah baru...'
                                        }
                                        className="nd-input"
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="qm-tok-role" className="nd-label">
                                    {isEn ? 'Target Role' : 'Peran Tujuan'}
                                </label>
                                <NdSelect
                                    id="qm-tok-role"
                                    value={tokenForm.data.target_role}
                                    onChange={(val) =>
                                        tokenForm.setData(
                                            'target_role',
                                            val as 'traveler' | 'guild_leader',
                                        )
                                    }
                                    options={[
                                        {
                                            value: 'traveler',
                                            label: isEn ? 'PKL Student' : 'Siswa PKL',
                                        },
                                        {
                                            value: 'guild_leader',
                                            label: isEn ? 'School Supervisor' : 'Pembina Sekolah',
                                        },
                                    ]}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={tokenForm.processing}
                                className="nd-btn-primary w-full"
                            >
                                <Plus size={14} />
                                {isEn ? 'Create Code' : 'Buat Kode'}
                            </button>
                        </form>
                    </section>

                    <section className="lg:col-span-8 nd-card space-y-4">
                        <div className="nd-card-head">
                            <div>
                                <h2 className="nd-card-title">
                                    {isEn ? 'Invitation Codes' : 'Kode Undangan'} ({tokens.length})
                                </h2>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Copy the official invite letter or toggle status.'
                                        : 'Salin surat undangan resmi atau ubah status kode.'}
                                </p>
                            </div>
                        </div>

                        <ul className="divide-y divide-[var(--nd-border)]">
                            {tokens.map((tok) => (
                                <li
                                    key={tok.id}
                                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                                >
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <code className="rounded-lg bg-[var(--nd-sky)] px-2.5 py-0.5 text-xs font-bold text-[var(--nd-ink)] tracking-wider">
                                                {tok.code}
                                            </code>
                                            <span className="font-semibold text-sm text-[var(--nd-ink)]">
                                                {tok.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--nd-muted)]">
                                            {tok.guild_name ?? (isEn ? 'General' : 'Umum')} ·{' '}
                                            {tok.target_role_label} · {tok.used_count}/
                                            {tok.max_uses}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => void handleCopyLetter(tok)}
                                            className="nd-btn-ghost"
                                        >
                                            {copiedId === tok.id ? (
                                                <>
                                                    <Check size={13} />
                                                    <span>{isEn ? 'Copied!' : 'Tersalin!'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={13} />
                                                    <span>
                                                        {isEn
                                                            ? 'Copy Invite Letter'
                                                            : 'Salin Surat Undangan'}
                                                    </span>
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    `/quest-master/tokens/${tok.id}/toggle`,
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className={`nd-icon-btn ${
                                                tok.is_active ? 'nd-icon-btn--active' : ''
                                            }`}
                                            title={
                                                tok.is_active
                                                    ? isEn
                                                        ? 'Active'
                                                        : 'Aktif'
                                                    : isEn
                                                      ? 'Inactive'
                                                      : 'Nonaktif'
                                            }
                                        >
                                            <Power size={14} />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}

            {/* ==================== TAB: MENTOR ASSIGNMENTS ==================== */}
            {tab === 'mentors' && (
                <section className="nd-card space-y-4">
                    <div className="nd-card-head">
                        <div>
                            <h2 className="nd-card-title">
                                {isEn ? 'Mentor Assignments' : 'Penugasan Mentor'} ({mentors.length})
                            </h2>
                            <p className="nd-card-sub">
                                {isEn
                                    ? 'Assign partner schools and divisions supervised by each mentor.'
                                    : 'Atur sekolah mitra dan jurusan yang dibimbing tiap mentor.'}
                            </p>
                        </div>
                    </div>

                    <ul className="divide-y divide-[var(--nd-border)]">
                        {mentors.map((mentor) => (
                            <li key={mentor.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="nd-avatar shrink-0">
                                            {getInitials(mentor.name)}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-[var(--nd-ink)]">
                                                {mentor.name}
                                            </p>
                                            <p className="text-xs text-[var(--nd-muted)]">
                                                {mentor.email}
                                            </p>
                                            <span className="nd-badge nd-badge--accent mt-1">
                                                {mentor.scope.summary_label}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => toggleEditMentor(mentor)}
                                        className="nd-btn-ghost"
                                    >
                                        {editingMentorId === mentor.id
                                            ? isEn
                                                ? 'Close'
                                                : 'Tutup'
                                            : isEn
                                              ? 'Assign Scope'
                                              : 'Atur Sekolah & Jurusan'}
                                    </button>
                                </div>
                                {editingMentorId === mentor.id && (
                                    <MentorAssignmentEditor
                                        guilds={guilds}
                                        value={mentorDraft}
                                        onChange={setMentorDraft}
                                        onSave={() => saveMentorScope(mentor.id)}
                                        saving={savingMentorId === mentor.id}
                                        variant="flat"
                                        lang={lang}
                                    />
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </NormalDashboardShell>
    );
}
