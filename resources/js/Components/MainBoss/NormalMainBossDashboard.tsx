import type React from 'react';
import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    Crown,
    Gavel,
    Lock,
    LogOut,
    School,
    Search,
    Swords,
    Users,
    X,
} from 'lucide-react';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import type { BossDecision, BossStudentItem, MainBossDashboardProps } from '@/types/mainBoss';

interface NormalMainBossDashboardProps extends MainBossDashboardProps {
    userName: string;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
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
    const [tab, setTab] = useState<'queue' | 'evaluated' | 'golden' | 'schools'>('queue');
    const [search, setSearch] = useState('');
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

    const openStudentModal = (student: BossStudentItem) => {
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

    return (
        <div className="min-h-screen bg-[#F7F6F8] text-[#19151b] font-sans flex flex-col">
            <header className="sticky top-0 z-30 border-b border-[#19151b]/10 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                        <div className="flex items-center gap-2">
                            <BrandLogo variant="normal" theme="light" className="h-6 w-auto" />
                            <span className="text-[#19151b]/25">/</span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#19151b]/60">
                                {isEn ? 'Chief Examiner' : 'Penilai Utama'}
                            </span>
                        </div>
                        <p className="text-xs text-[#19151b]/55">{userName}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-[4px] border border-[#19151b]/15 p-0.5 text-[11px] font-bold">
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`px-2 py-1 uppercase cursor-pointer ${
                                        lang === code
                                            ? 'bg-[#19151b] text-white'
                                            : 'text-[#19151b]/55 hover:text-[#19151b]'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#19151b]/20 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#19151b]/5 cursor-pointer"
                        >
                            <Swords className="h-3.5 w-3.5" />
                            <span>{isEn ? 'RPG Mode' : 'Mode RPG'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={onLogout}
                            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#19151b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19151b]/85 cursor-pointer"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>{isEn ? 'Sign Out' : 'Keluar'}</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 space-y-6">
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Judgement Queue' : 'Antrian Sidang'}</span>
                            <Users className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.pendingCount}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {summary.totalStudents} {isEn ? 'total candidates' : 'total kandidat'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Finalized' : 'Sudah Dievaluasi'}</span>
                            <CheckCircle2 className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.evaluatedCount}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {isEn ? 'Avg score' : 'Rata-rata'}: {summary.averageScore}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>Golden Ticket</span>
                            <Crown className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.goldenTicketCount}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {isEn ? 'Recruitment priority' : 'Prioritas rekrutmen'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Pass & Upgrade' : 'Lulus & Upgrade'}</span>
                            <Award className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            {summary.regularPassCount + summary.classUpgradeCount}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            Upgrade {summary.classUpgradeCount} · Reguler {summary.regularPassCount}
                        </p>
                    </div>
                </section>

                <section className="rounded-[4px] border border-[#19151b]/12 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#19151b]/10 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {(
                                [
                                    ['queue', isEn ? `Queue (${summary.pendingCount})` : `Antrian Sidang (${summary.pendingCount})`],
                                    ['evaluated', isEn ? `Evaluated (${summary.evaluatedCount})` : `Sudah Dinilai (${summary.evaluatedCount})`],
                                    ['golden', isEn ? `Golden Ticket (${summary.goldenTicketCount})` : `Golden Ticket (${summary.goldenTicketCount})`],
                                    ['schools', isEn ? 'Schools Recap' : 'Rekap Sekolah'],
                                ] as const
                            ).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setTab(key)}
                                    className={`rounded-[4px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                        tab === key
                                            ? 'bg-[#19151b] text-white'
                                            : 'text-[#19151b]/65 hover:bg-[#19151b]/5'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {tab !== 'schools' && (
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#19151b]/45" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={isEn ? 'Search candidate...' : 'Cari kandidat / sekolah...'}
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                                />
                            </div>
                        )}
                    </div>

                    {tab === 'schools' ? (
                        <div className="divide-y divide-[#19151b]/8">
                            {guildBreakdown.map((g) => (
                                <div key={g.guild_name} className="px-4 py-3.5 flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2.5">
                                        <School className="h-4 w-4 text-[#19151b]/50" />
                                        <div>
                                            <p className="font-semibold">{g.guild_name}</p>
                                            <p className="text-[11px] text-[#19151b]/55">
                                                {g.total_students} {isEn ? 'students' : 'siswa'} · {g.evaluated_count}{' '}
                                                {isEn ? 'evaluated' : 'sudah dinilai'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-[4px] border border-amber-500/40 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                                        Golden Ticket: {g.golden_count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-[#19151b]/10 bg-[#FAF9FB] text-[11px] font-semibold uppercase tracking-wider text-[#19151b]/60">
                                    <tr>
                                        <th className="px-4 py-3">{isEn ? 'Candidate' : 'Kandidat'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Main Project' : 'Project Utama'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Quest Progress' : 'Progres Quest'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Status / Decision' : 'Status / Putusan'}</th>
                                        <th className="px-4 py-3 text-right">{isEn ? 'Action' : 'Aksi'}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#19151b]/8">
                                    {visibleStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#19151b]/55">
                                                {isEn ? 'No matching candidates.' : 'Belum ada kandidat pada daftar ini.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        visibleStudents.map((s) => (
                                            <tr key={s.id} className="hover:bg-[#19151b]/[0.02]">
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold">{s.name}</p>
                                                    <p className="text-[11px] text-[#19151b]/55">
                                                        {s.guild_name ?? '-'} · Rank {s.class_rank} ({s.class_name ?? '-'})
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold">{s.main_quest_title ?? '-'}</p>
                                                    <p className="text-[11px] text-[#19151b]/55">
                                                        {s.project_theme_name ?? '-'} · {s.current_stage_label}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {s.quests_done}/{s.quests_total} · {s.total_xp} XP ·{' '}
                                                    {s.reports_count} {isEn ? 'reports' : 'laporan'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {!s.can_evaluate && s.evaluation ? (
                                                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#19151b]/20 bg-[#19151b]/5 px-2 py-0.5 font-semibold">
                                                            <Lock className="h-3 w-3" />
                                                            <span>
                                                                {s.evaluation.decision_label} ({s.evaluation.total_score})
                                                            </span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-[#19151b]/65 font-medium">
                                                            {s.current_stage_label}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openStudentModal(s)}
                                                        className="inline-flex items-center gap-1 rounded-[4px] border border-[#19151b]/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
                                                    >
                                                        <Gavel className="h-3 w-3" />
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
                    )}
                </section>
            </main>

            {selectedStudent && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setSelectedStudentId(null)}
                >
                    <div
                        className="w-full max-w-xl rounded-[4px] border border-[#19151b]/20 bg-white p-5 space-y-4 max-h-[88dvh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-2 border-b border-[#19151b]/10 pb-3">
                            <div>
                                <h3 className="text-sm font-bold">{selectedStudent.name}</h3>
                                <p className="text-xs text-[#19151b]/60">
                                    {selectedStudent.guild_name ?? '-'} · {selectedStudent.division_label ?? '-'} ·{' '}
                                    {selectedStudent.main_quest_title ?? '-'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedStudentId(null)}
                                className="p-1 text-[#19151b]/60 hover:text-[#19151b] cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {!selectedStudent.can_evaluate && selectedStudent.evaluation ? (
                            <div className="space-y-3 text-xs">
                                <div className="rounded-[4px] border border-[#19151b]/15 bg-[#FAF9FB] p-3.5 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-sm">
                                            {selectedStudent.evaluation.decision_label}
                                        </span>
                                        <span className="rounded-[4px] bg-[#19151b] px-2.5 py-0.5 font-bold text-white">
                                            Total: {selectedStudent.evaluation.total_score}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                                        <p>Project: <strong>{selectedStudent.evaluation.score_project}</strong></p>
                                        <p>UI/UX: <strong>{selectedStudent.evaluation.score_uiux}</strong></p>
                                        <p>Presentasi: <strong>{selectedStudent.evaluation.score_presentation}</strong></p>
                                    </div>
                                    {selectedStudent.evaluation.notes && (
                                        <p className="pt-2 border-t border-[#19151b]/10 whitespace-pre-line">
                                            {selectedStudent.evaluation.notes}
                                        </p>
                                    )}
                                </div>
                                <p className="text-[11px] text-[#19151b]/55">
                                    {isEn ? 'Evaluated by' : 'Dinilai oleh'} {selectedStudent.evaluation.evaluator_name} ·{' '}
                                    {selectedStudent.evaluation.evaluated_at ?? '-'}
                                </p>
                            </div>
                        ) : (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    evalForm.post(`/main-boss/students/${selectedStudent.id}/evaluate`, {
                                        preserveScroll: true,
                                    });
                                }}
                                className="space-y-3 text-xs"
                            >
                                <div className="grid grid-cols-3 gap-3">
                                    {(
                                        [
                                            ['score_project', isEn ? 'Project (0-100)' : 'Project / Teknis'],
                                            ['score_uiux', 'UI / UX (0-100)'],
                                            ['score_presentation', isEn ? 'Presentation' : 'Presentasi'],
                                        ] as const
                                    ).map(([field, label]) => (
                                        <div key={field}>
                                            <label className="block text-[11px] font-semibold text-[#19151b]/70 mb-1">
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
                                                        Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                                                    )
                                                }
                                                className="w-full rounded-[4px] border border-[#19151b]/20 px-2.5 py-1.5 font-bold focus:border-[#19151b] focus:outline-none"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div>
                                    <label className="block text-[11px] font-semibold text-[#19151b]/70 mb-1">
                                        {isEn
                                            ? `Final Decision (${selectedStudent.current_stage_label}) · Avg: ${previewAvg}`
                                            : `Keputusan ${selectedStudent.current_stage_label} · Rata-rata: ${previewAvg}`}
                                    </label>
                                    {selectedStudent.next_class_rank && (
                                        <p className="mb-1.5 text-[11px] font-semibold text-emerald-800">
                                            {isEn ? 'Class Upgrade target' : 'Target Naik Class'}:{' '}
                                            {selectedStudent.class_name ?? `Rank ${selectedStudent.class_rank}`} (
                                            {selectedStudent.class_rank}) →{' '}
                                            {selectedStudent.next_class_name ?? `Rank ${selectedStudent.next_class_rank}`} (
                                            {selectedStudent.next_class_rank})
                                        </p>
                                    )}
                                    <div className="grid grid-cols-3 gap-2">
                                        {(
                                            [
                                                ['class_upgrade', 'Class Upgrade'],
                                                ['regular_pass', isEn ? 'Regular Pass' : 'Lulus Reguler'],
                                                ['golden_ticket', 'Golden Ticket'],
                                            ] as const
                                        ).map(([val, label]) => (
                                            <button
                                                key={val}
                                                type="button"
                                                onClick={() => evalForm.setData('decision', val)}
                                                className={`rounded-[4px] border px-2.5 py-2 font-semibold cursor-pointer ${
                                                    evalForm.data.decision === val
                                                        ? 'border-[#19151b] bg-[#19151b] text-white'
                                                        : 'border-[#19151b]/20 bg-white hover:bg-[#19151b]/5'
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[11px] font-semibold text-[#19151b]/70 mb-1">
                                        {isEn ? 'Examiner Notes' : 'Catatan Penilai Utama'}
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={evalForm.data.notes}
                                        onChange={(e) => evalForm.setData('notes', e.target.value)}
                                        placeholder={
                                            isEn
                                                ? 'Write final evaluation remarks...'
                                                : 'Tulis catatan kelayakan & evaluasi akhir...'
                                        }
                                        className="w-full rounded-[4px] border border-[#19151b]/20 p-2.5 focus:border-[#19151b] focus:outline-none"
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={evalForm.processing}
                                        className="rounded-[4px] bg-[#19151b] px-4 py-2 font-semibold text-white hover:bg-[#19151b]/85 cursor-pointer disabled:opacity-50"
                                    >
                                        {isEn ? 'Lock Final Verdict' : 'Kunci Putusan Final'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
