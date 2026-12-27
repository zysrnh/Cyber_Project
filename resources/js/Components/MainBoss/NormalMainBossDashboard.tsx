import type React from 'react';
import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Crown,
    Gavel,
    LayoutDashboard,
    Lock,
} from 'lucide-react';
import {
    NormalDashboardShell,
    type NormalDashboardNavItem,
} from '@/Layouts/NormalDashboardShell';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type {
    BossDecision,
    BossStudentItem,
    MainBossDashboardProps,
} from '@/types/mainBoss';

export type NormalMainBossTabKey =
    | 'overview'
    | 'queue'
    | 'evaluated'
    | 'golden'
    | 'schools';

interface NormalMainBossDashboardProps extends MainBossDashboardProps {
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
    if (parts.length === 0) return 'K';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function MainBossMiniCalendar({ lang }: { lang: LandingLang }) {
    const isEn = lang === 'en';
    const today = useMemo(() => new Date(), []);
    const [viewDate, setViewDate] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1),
    );

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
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
                            }`}
                        >
                            {day}
                        </span>
                    ),
                )}
            </div>
        </section>
    );
}

export function NormalMainBossDashboard({
    userName,
    students,
    goldenWinners,
    guildBreakdown,
    summary,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
}: NormalMainBossDashboardProps) {
    const isEn = lang === 'en';
    const [tab, setTab] = useState<NormalMainBossTabKey>('overview');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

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

    const navItems: NormalDashboardNavItem<NormalMainBossTabKey>[] = useMemo(
        () => [
            {
                key: 'overview',
                label: isEn ? 'Overview' : 'Ringkasan',
                icon: LayoutDashboard,
            },
            {
                key: 'queue',
                label: isEn ? 'Queue' : 'Antrian Sidang',
                icon: Gavel,
                badge: summary.pendingCount,
            },
            {
                key: 'evaluated',
                label: isEn ? 'Evaluated' : 'Sudah Dinilai',
                icon: CheckCircle2,
                badge: summary.evaluatedCount,
            },
            {
                key: 'golden',
                label: 'Golden Ticket',
                icon: Crown,
                badge: summary.goldenTicketCount,
            },
            {
                key: 'schools',
                label: isEn ? 'Schools' : 'Rekap Sekolah',
                icon: Building2,
                badge: guildBreakdown.length,
            },
        ],
        [
            isEn,
            summary.pendingCount,
            summary.evaluatedCount,
            summary.goldenTicketCount,
            guildBreakdown.length,
        ],
    );

    const visibleStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        const base =
            tab === 'queue'
                ? students.filter((s) => s.can_evaluate)
                : tab === 'evaluated'
                  ? students.filter((s) => s.evaluation !== null)
                  : goldenWinners;

        if (!q) return base;
        return base.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.guild_name ?? '').toLowerCase().includes(q) ||
                (s.main_quest_title ?? '').toLowerCase().includes(q),
        );
    }, [students, goldenWinners, tab, search]);

    const totalPages = Math.max(1, Math.ceil(visibleStudents.length / STUDENTS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const pagedStudents = useMemo(
        () =>
            visibleStudents.slice(
                (safePage - 1) * STUDENTS_PER_PAGE,
                safePage * STUDENTS_PER_PAGE,
            ),
        [visibleStudents, safePage],
    );

    const openStudentEvaluation = (student: BossStudentItem) => {
        evalForm.setData({
            score_project: student.evaluation?.score_project ?? 85,
            score_uiux: student.evaluation?.score_uiux ?? 85,
            score_presentation: student.evaluation?.score_presentation ?? 85,
            decision: student.evaluation?.decision ?? 'regular_pass',
            notes: student.evaluation?.notes ?? '',
        });
        setSelectedStudentId(student.id);
    };

    const previewAvg = Math.round(
        ((Number(evalForm.data.score_project) || 0) +
            (Number(evalForm.data.score_uiux) || 0) +
            (Number(evalForm.data.score_presentation) || 0)) /
            3,
    );

    const divisionBars = useMemo(
        () => [
            { label: 'Programmer', count: summary.progCount },
            { label: 'DKV', count: summary.dkvCount },
            { label: 'Digital Marketing', count: summary.dmCount },
        ],
        [summary],
    );
    const maxDivCount = Math.max(1, ...divisionBars.map((d) => d.count));

    const evalRatio =
        summary.totalStudents > 0
            ? Math.round((summary.evaluatedCount / summary.totalStudents) * 100)
            : 0;
    const donutRadius = 46;
    const donutCirc = 2 * Math.PI * donutRadius;
    const donutOffset = donutCirc - (evalRatio / 100) * donutCirc;

    const handleSwitchTab = (next: NormalMainBossTabKey) => {
        setSelectedStudentId(null);
        setPage(1);
        setTab(next);
    };

    const activeNavTitle =
        navItems.find((i) => i.key === tab)?.label ??
        (isEn ? 'Overview' : 'Ringkasan');

    const pageHeaderTitle = selectedStudent
        ? `${activeNavTitle} · ${selectedStudent.name}`
        : activeNavTitle;

    const overviewRightRail = (
        <>
            <MainBossMiniCalendar lang={lang} />

            <section className="nd-card">
                <div className="nd-card-head">
                    <div>
                        <h3 className="nd-card-title">Golden Ticket</h3>
                        <p className="nd-card-sub">
                            {isEn ? 'Priority recruitment picks' : 'Kandidat prioritas rekrutmen'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSwitchTab('golden')}
                        className="nd-btn-ghost"
                    >
                        {isEn ? 'All' : 'Semua'}
                    </button>
                </div>

                {goldenWinners.length === 0 ? (
                    <p className="text-xs text-[var(--nd-muted)] py-3 text-center">
                        {isEn ? 'No Golden Ticket winners yet.' : 'Belum ada peraih Golden Ticket.'}
                    </p>
                ) : (
                    <div className="nd-rail-list">
                        {goldenWinners.slice(0, 4).map((w) => (
                            <button
                                key={w.id}
                                type="button"
                                onClick={() => {
                                    setTab('golden');
                                    openStudentEvaluation(w);
                                }}
                                className="nd-rail-item"
                            >
                                <span className="nd-rail-icon">
                                    <Crown size={16} />
                                </span>
                                <span className="nd-rail-text">
                                    <p className="nd-rail-title">{w.name}</p>
                                    <p className="nd-rail-meta">
                                        {w.guild_name ?? '-'} · {w.evaluation?.total_score ?? '-'}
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

    const isStudentListTab = tab === 'queue' || tab === 'evaluated' || tab === 'golden';

    return (
        <NormalDashboardShell
            roleLabel={isEn ? 'Chief Examiner' : 'Penilai Utama'}
            userName={userName}
            pageTitle={pageHeaderTitle}
            navItems={navItems}
            activeKey={tab}
            onSelectKey={handleSwitchTab}
            lang={lang}
            onChangeLang={onChangeLang}
            onToggleMode={onToggleMode}
            onLogout={onLogout}
            searchValue={isStudentListTab && !selectedStudent ? search : undefined}
            onSearchChange={
                isStudentListTab && !selectedStudent
                    ? (val) => {
                          setSearch(val);
                          setPage(1);
                      }
                    : undefined
            }
            searchPlaceholder={
                isEn
                    ? 'Search candidate, school, or project...'
                    : 'Cari kandidat, sekolah, atau proyek...'
            }
            rightRail={tab === 'overview' && !selectedStudent ? overviewRightRail : undefined}
        >
            {/* ==================== INLINE EVALUATION & VERDICT PAGE ==================== */}
            {selectedStudent ? (
                <div className="space-y-5 nd-tab-enter">
                    <div>
                        <button
                            type="button"
                            onClick={() => setSelectedStudentId(null)}
                            className="nd-btn-ghost"
                        >
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to List' : 'Kembali ke Daftar'}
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
                                        {selectedStudent.guild_name ?? '-'} ·{' '}
                                        {selectedStudent.division_label ?? '-'} · Rank{' '}
                                        {selectedStudent.class_rank}
                                    </span>
                                    <h2 className="text-xl font-extrabold text-[var(--nd-ink)] truncate">
                                        {selectedStudent.name}
                                    </h2>
                                    <p className="text-xs text-[var(--nd-muted)] truncate">
                                        {selectedStudent.main_quest_title ?? '-'} ·{' '}
                                        {selectedStudent.project_theme_name ?? '-'}
                                    </p>
                                </div>
                            </div>

                            <span className="nd-badge nd-badge--accent">
                                {selectedStudent.current_stage_label}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Task Progress' : 'Progres Tugas'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.quests_done}/{selectedStudent.quests_total} (
                                    {selectedStudent.total_xp} XP)
                                </p>
                            </div>
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Submitted Reports' : 'Laporan Terkirim'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.reports_count}
                                </p>
                            </div>
                            <div className="nd-subbox text-xs">
                                <span className="text-[var(--nd-subtle)]">
                                    {isEn ? 'Class Track' : 'Tingkat Kompetensi'}
                                </span>
                                <p className="font-bold text-[var(--nd-ink)] mt-1">
                                    {selectedStudent.class_name ?? `Rank ${selectedStudent.class_rank}`}
                                </p>
                            </div>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <section className="lg:col-span-7 nd-card space-y-4">
                            {!selectedStudent.can_evaluate && selectedStudent.evaluation ? (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--nd-border)]">
                                        <div>
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                {isEn ? 'Final Verdict Locked' : 'Putusan Final Dikunci'}
                                            </span>
                                            <h3 className="nd-card-title mt-0.5">
                                                {selectedStudent.evaluation.decision_label}
                                            </h3>
                                        </div>
                                        <span className="nd-badge nd-badge--active text-sm px-3 py-1">
                                            Total: {selectedStudent.evaluation.total_score}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        {[
                                            {
                                                label: 'Project',
                                                val: selectedStudent.evaluation.score_project,
                                            },
                                            {
                                                label: 'UI / UX',
                                                val: selectedStudent.evaluation.score_uiux,
                                            },
                                            {
                                                label: isEn ? 'Presentation' : 'Presentasi',
                                                val: selectedStudent.evaluation.score_presentation,
                                            },
                                        ].map((sc) => (
                                            <div key={sc.label} className="nd-subbox text-center">
                                                <p className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                                    {sc.label}
                                                </p>
                                                <p className="text-xl font-extrabold text-[var(--nd-ink)] mt-1">
                                                    {sc.val}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {selectedStudent.evaluation.notes && (
                                        <div className="nd-subbox text-xs leading-relaxed text-[var(--nd-muted)] whitespace-pre-line">
                                            {selectedStudent.evaluation.notes}
                                        </div>
                                    )}

                                    <p className="text-[11px] text-[var(--nd-subtle)]">
                                        {isEn ? 'Evaluated by' : 'Dinilai oleh'}{' '}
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
                                    className="space-y-4"
                                >
                                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--nd-border)]">
                                        <div>
                                            <h3 className="nd-card-title">
                                                {isEn
                                                    ? `Evaluation Form (${selectedStudent.current_stage_label})`
                                                    : `Form Penilaian (${selectedStudent.current_stage_label})`}
                                            </h3>
                                            <p className="nd-card-sub">
                                                {isEn
                                                    ? 'Score each aspect and lock the final decision.'
                                                    : 'Berikan nilai tiap aspek lalu kunci putusan akhir.'}
                                            </p>
                                        </div>
                                        <span className="nd-badge nd-badge--accent">
                                            {isEn ? 'Avg' : 'Rata-rata'}: {previewAvg}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {(
                                            [
                                                [
                                                    'score_project',
                                                    isEn ? 'Project (0-100)' : 'Project / Teknis',
                                                ],
                                                ['score_uiux', 'UI / UX (0-100)'],
                                                [
                                                    'score_presentation',
                                                    isEn ? 'Presentation' : 'Presentasi',
                                                ],
                                            ] as const
                                        ).map(([field, label]) => (
                                            <div key={field}>
                                                <label htmlFor={`mb-${field}`} className="nd-label">
                                                    {label}
                                                </label>
                                                <input
                                                    id={`mb-${field}`}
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
                                                                Math.min(
                                                                    100,
                                                                    Number(e.target.value) || 0,
                                                                ),
                                                            ),
                                                        )
                                                    }
                                                    className="nd-input font-bold"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-2">
                                        <span className="nd-label">
                                            {isEn ? 'Final Decision' : 'Keputusan Akhir'}
                                        </span>
                                        {selectedStudent.next_class_rank && (
                                            <p className="text-xs font-semibold text-[var(--nd-success)]">
                                                {isEn ? 'Upgrade target' : 'Target Naik Tingkat'}:{' '}
                                                {selectedStudent.class_name ??
                                                    `Rank ${selectedStudent.class_rank}`}{' '}
                                                →{' '}
                                                {selectedStudent.next_class_name ??
                                                    `Rank ${selectedStudent.next_class_rank}`}
                                            </p>
                                        )}
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            {(
                                                [
                                                    ['class_upgrade', 'Class Upgrade'],
                                                    [
                                                        'regular_pass',
                                                        isEn ? 'Regular Pass' : 'Lulus Reguler',
                                                    ],
                                                    ['golden_ticket', 'Golden Ticket'],
                                                ] as const
                                            ).map(([val, label]) => {
                                                const active = evalForm.data.decision === val;
                                                return (
                                                    <button
                                                        key={val}
                                                        type="button"
                                                        onClick={() =>
                                                            evalForm.setData('decision', val)
                                                        }
                                                        className={`h-10 rounded-xl border px-3 text-xs font-bold cursor-pointer transition-colors ${
                                                            active
                                                                ? 'border-[var(--nd-accent)] bg-[var(--nd-accent)] text-white'
                                                                : 'border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-ink)] hover:border-[var(--nd-border-strong)]'
                                                        }`}
                                                    >
                                                        {label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="mb-notes" className="nd-label">
                                            {isEn ? 'Examiner Notes' : 'Catatan Penilai Utama'}
                                        </label>
                                        <textarea
                                            id="mb-notes"
                                            rows={3}
                                            value={evalForm.data.notes}
                                            onChange={(e) =>
                                                evalForm.setData('notes', e.target.value)
                                            }
                                            placeholder={
                                                isEn
                                                    ? 'Write final evaluation remarks...'
                                                    : 'Tulis catatan kelayakan & evaluasi akhir...'
                                            }
                                            className="nd-input py-2.5 h-auto resize-y"
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={evalForm.processing}
                                            className="nd-btn-primary"
                                        >
                                            <Gavel size={14} />
                                            {isEn ? 'Lock Final Verdict' : 'Kunci Putusan Final'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>

                        <section className="lg:col-span-5 nd-card space-y-3">
                            <h3 className="nd-card-title">
                                {isEn ? 'Mentor Notes' : 'Catatan Mentor'} (
                                {selectedStudent.mentor_feedbacks.length})
                            </h3>
                            {selectedStudent.mentor_feedbacks.length === 0 ? (
                                <p className="text-xs text-[var(--nd-muted)] py-4">
                                    {isEn
                                        ? 'No mentor feedback recorded yet.'
                                        : 'Belum ada catatan dari mentor.'}
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {selectedStudent.mentor_feedbacks.map((fb) => (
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
                    </div>
                </div>
            ) : (
                <>
                    {/* ==================== TAB: OVERVIEW ==================== */}
                    {tab === 'overview' && (
                        <>
                            <section className="nd-hero-banner">
                                <div className="nd-hero-banner-content">
                                    <span className="nd-hero-kicker">
                                        {isEn ? 'FINAL EVALUATION BOARD' : 'DEWAN PENILAIAN AKHIR'}
                                    </span>
                                    <h2>
                                        {isEn
                                            ? `Welcome, ${userName.split(' ')[0]}!`
                                            : `Selamat datang, ${userName.split(' ')[0]}!`}
                                    </h2>
                                    <p>
                                        {isEn
                                            ? `${summary.pendingCount} candidates awaiting evaluation, ${summary.evaluatedCount} finalized with average score ${summary.averageScore}.`
                                            : `${summary.pendingCount} kandidat menunggu sidang evaluasi, ${summary.evaluatedCount} sudah dinilai dengan rata-rata ${summary.averageScore}.`}
                                    </p>
                                    <div className="nd-hero-actions">
                                        <button
                                            type="button"
                                            onClick={() => handleSwitchTab('queue')}
                                            className="nd-hero-btn"
                                        >
                                            <Gavel size={15} />
                                            {isEn ? 'Open Queue' : 'Buka Antrian'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleSwitchTab('golden')}
                                            className="nd-hero-btn nd-hero-btn--ghost"
                                        >
                                            <Crown size={15} />
                                            Golden Ticket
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
                                        label: isEn ? 'Queue' : 'Antrian Sidang',
                                        value: summary.pendingCount,
                                        hint: `${summary.totalStudents} ${isEn ? 'candidates' : 'total kandidat'}`,
                                    },
                                    {
                                        label: isEn ? 'Finalized' : 'Sudah Dievaluasi',
                                        value: summary.evaluatedCount,
                                        hint: `${isEn ? 'Avg' : 'Rata-rata'}: ${summary.averageScore}`,
                                    },
                                    {
                                        label: 'Golden Ticket',
                                        value: summary.goldenTicketCount,
                                        hint: isEn ? 'Recruitment priority' : 'Prioritas rekrutmen',
                                    },
                                    {
                                        label: isEn ? 'Pass & Upgrade' : 'Lulus & Upgrade',
                                        value: summary.regularPassCount + summary.classUpgradeCount,
                                        hint: `Upgrade ${summary.classUpgradeCount} · Reguler ${summary.regularPassCount}`,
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
                                                {isEn ? 'Candidates by Division' : 'Kandidat per Divisi'}
                                            </h3>
                                            <p className="nd-card-sub">
                                                {isEn
                                                    ? 'Total candidates across tracks.'
                                                    : 'Sebaran kandidat penilaian di tiap divisi.'}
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
                                                {isEn ? 'Evaluation Progress' : 'Progres Evaluasi'}
                                            </h3>
                                            <p className="nd-card-sub">
                                                {isEn ? 'Finalized vs total' : 'Sudah dinilai dibanding total'}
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
                                                    {evalRatio}%
                                                </span>
                                                <span className="text-[11px] font-semibold text-[var(--nd-muted)]">
                                                    {isEn ? 'Done' : 'Selesai'}
                                                </span>
                                            </div>
                                        </div>
                                        <p className="mt-3 text-center text-xs text-[var(--nd-muted)]">
                                            {summary.evaluatedCount} / {summary.totalStudents}{' '}
                                            {isEn ? 'candidates evaluated' : 'kandidat telah dinilai'}
                                        </p>
                                    </div>
                                </section>
                            </div>
                        </>
                    )}

                    {/* ==================== TAB: SCHOOLS RECAP ==================== */}
                    {tab === 'schools' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {guildBreakdown.map((g) => (
                                <article key={g.guild_name} className="nd-card space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="nd-rail-icon">
                                            <Building2 size={17} />
                                        </span>
                                        <span className="nd-badge nd-badge--active">
                                            Golden Ticket: {g.golden_count}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-base font-extrabold text-[var(--nd-ink)]">
                                            {g.guild_name}
                                        </h3>
                                        <p className="text-xs text-[var(--nd-muted)] mt-1">
                                            {g.total_students} {isEn ? 'students' : 'siswa'} ·{' '}
                                            {g.evaluated_count} {isEn ? 'evaluated' : 'sudah dinilai'}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* ==================== TABS: QUEUE / EVALUATED / GOLDEN ==================== */}
                    {isStudentListTab && (
                        <section className="nd-card space-y-4">
                            <div className="nd-card-head">
                                <div>
                                    <h2 className="nd-card-title">{activeNavTitle}</h2>
                                    <p className="nd-card-sub">
                                        {visibleStudents.length}{' '}
                                        {isEn ? 'candidates in this list' : 'kandidat pada daftar ini'}
                                    </p>
                                </div>
                            </div>

                            <div className="nd-table-wrap">
                                <table className="nd-table">
                                    <thead>
                                        <tr>
                                            <th>{isEn ? 'Candidate' : 'Kandidat'}</th>
                                            <th>{isEn ? 'Main Project' : 'Project Utama'}</th>
                                            <th>{isEn ? 'Progress' : 'Progres'}</th>
                                            <th>{isEn ? 'Status / Verdict' : 'Status / Putusan'}</th>
                                            <th className="text-right">{isEn ? 'Action' : 'Aksi'}</th>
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
                                                        ? 'No matching candidates.'
                                                        : 'Belum ada kandidat pada daftar ini.'}
                                                </td>
                                            </tr>
                                        ) : (
                                            pagedStudents.map((s) => (
                                                <tr
                                                    key={s.id}
                                                    onClick={() => openStudentEvaluation(s)}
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
                                                                    {s.guild_name ?? '-'} · Rank{' '}
                                                                    {s.class_rank}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="max-w-[220px]">
                                                        <p className="truncate text-xs font-semibold text-[var(--nd-ink)]">
                                                            {s.main_quest_title ?? '-'}
                                                        </p>
                                                        <p className="text-[11px] text-[var(--nd-subtle)] truncate">
                                                            {s.project_theme_name ?? '-'} ·{' '}
                                                            {s.current_stage_label}
                                                        </p>
                                                    </td>
                                                    <td className="text-xs font-medium text-[var(--nd-muted)]">
                                                        {s.quests_done}/{s.quests_total} · {s.total_xp} XP ·{' '}
                                                        {s.reports_count} {isEn ? 'reports' : 'laporan'}
                                                    </td>
                                                    <td>
                                                        {!s.can_evaluate && s.evaluation ? (
                                                            <span className="nd-badge nd-badge--active gap-1">
                                                                <Lock size={11} />
                                                                {s.evaluation.decision_label} (
                                                                {s.evaluation.total_score})
                                                            </span>
                                                        ) : (
                                                            <span className="nd-badge nd-badge--accent">
                                                                {s.current_stage_label}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="text-right">
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                openStudentEvaluation(s);
                                                            }}
                                                            className="nd-btn-ghost"
                                                        >
                                                            <Gavel size={13} />
                                                            <span>
                                                                {!s.can_evaluate
                                                                    ? isEn
                                                                        ? 'View Verdict'
                                                                        : 'Lihat Putusan'
                                                                    : isEn
                                                                      ? 'Evaluate'
                                                                      : 'Uji & Putuskan'}
                                                            </span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center justify-between pt-2 border-t border-[var(--nd-border)] text-xs">
                                    <span className="text-[var(--nd-muted)]">
                                        {isEn ? 'Page' : 'Halaman'} {safePage} / {totalPages}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={safePage <= 1}
                                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                                            className="nd-btn-ghost disabled:opacity-40"
                                        >
                                            <ChevronLeft size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={safePage >= totalPages}
                                            onClick={() =>
                                                setPage((p) => Math.min(totalPages, p + 1))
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
                </>
            )}
        </NormalDashboardShell>
    );
}
