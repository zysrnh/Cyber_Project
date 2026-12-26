import type React from 'react';
import { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    Award,
    CheckCircle2,
    LogOut,
    MessageSquarePlus,
    Search,
    Send,
    Swords,
    Users,
    X,
} from 'lucide-react';
import { renderTextWithLinks } from '@/lib/linkifyText';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { TrainerDashboardProps, TrainerStudent } from '@/types/trainer';

interface NormalTrainerDashboardProps extends TrainerDashboardProps {
    userName: string;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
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
    const [tab, setTab] = useState<'students' | 'logs' | 'reports'>('students');
    const [search, setSearch] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

    const feedbackForm = useForm({ message: '' });

    const selectedStudent: TrainerStudent | null = useMemo(
        () => students.find((s) => s.id === selectedStudentId) ?? null,
        [students, selectedStudentId],
    );

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return students;
        return students.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.main_quest_title ?? '').toLowerCase().includes(q) ||
                (s.project_theme_name ?? '').toLowerCase().includes(q),
        );
    }, [students, search]);

    return (
        <div className="min-h-screen bg-[#F7F6F8] text-[#19151b] font-sans flex flex-col">
            <header className="sticky top-0 z-30 border-b border-[#19151b]/10 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                        <div className="flex items-center gap-2">
                            <BrandLogo variant="normal" theme="light" className="h-6 w-auto" />
                            <span className="text-[#19151b]/25">/</span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#19151b]/60">
                                {isEn ? 'Technical Mentor' : 'Mentor Teknis'}
                            </span>
                        </div>
                        <p className="text-xs text-[#19151b]/55">
                            {userName} · <span className="font-semibold text-[#19151b]">{assignmentScope.summary_label}</span>
                        </p>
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
                            <span>{isEn ? 'Mentees' : 'Siswa Bimbingan'}</span>
                            <Users className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalStudents}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {summary.withMainQuest} {isEn ? 'with Main Quest' : 'punya Main Quest'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Quests Completed' : 'Quest Selesai'}</span>
                            <CheckCircle2 className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalCompletedQuests}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">{summary.totalXpEarned} XP</p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Feedback Sent' : 'Feedback Terkirim'}</span>
                            <MessageSquarePlus className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalFeedbacks}</p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Divisions' : 'Sebaran Divisi'}</span>
                            <Award className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-lg font-bold">
                            {summary.progCount} / {summary.dkvCount} / {summary.dmCount}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">Prog · DKV · Digital</p>
                    </div>
                </section>

                <section className="rounded-[4px] border border-[#19151b]/12 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#19151b]/10 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {(
                                [
                                    ['students', isEn ? 'Main Quest Progress' : 'Progres Main Quest'],
                                    ['logs', isEn ? 'Quest Proofs' : 'Bukti Quest'],
                                    ['reports', isEn ? 'Reports' : 'Laporan Siswa'],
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

                        {tab === 'students' && (
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#19151b]/45" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={isEn ? 'Search student or project...' : 'Cari siswa / project...'}
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                                />
                            </div>
                        )}
                    </div>

                    {tab === 'students' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-[#19151b]/10 bg-[#FAF9FB] text-[11px] font-semibold uppercase tracking-wider text-[#19151b]/60">
                                    <tr>
                                        <th className="px-4 py-3">{isEn ? 'Student' : 'Siswa'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Main Quest' : 'Main Quest / Project'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Quests & XP' : 'Quest & XP'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Feedback' : 'Feedback'}</th>
                                        <th className="px-4 py-3 text-right">{isEn ? 'Action' : 'Aksi'}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#19151b]/8">
                                    {filteredStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#19151b]/55">
                                                {students.length === 0
                                                    ? isEn
                                                        ? `No students in your current scope (${assignmentScope.summary_label}). Ask Super Admin or Cyberlabs Supervisor to assign schools & divisions.`
                                                        : `Belum ada siswa dalam cakupan pengawasan (${assignmentScope.summary_label}). Hubungi Admin atau Pembina Cyberlabs untuk penugasan sekolah & jurusan.`
                                                    : isEn
                                                      ? 'No matching students.'
                                                      : 'Siswa tidak ditemukan.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredStudents.map((s) => (
                                            <tr key={s.id} className="hover:bg-[#19151b]/[0.02]">
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold">{s.name}</p>
                                                    <p className="text-[11px] text-[#19151b]/55">
                                                        {s.guild_name ?? '-'} · {s.division_label ?? '-'} · {s.class_name ?? '-'}
                                                    </p>
                                                </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold">{s.main_quest_title ?? '-'}</p>
                                                <p className="text-[11px] text-[#19151b]/55">
                                                    {s.project_theme_name ?? (isEn ? 'No theme yet' : 'Belum pilih tema')}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                {s.quests_done}/{s.quests_total} · {s.total_xp} XP
                                            </td>
                                            <td className="px-4 py-3">{s.feedbacks_count}</td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedStudentId(s.id)}
                                                    className="inline-flex items-center gap-1 rounded-[4px] border border-[#19151b]/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
                                                >
                                                    <MessageSquarePlus className="h-3 w-3" />
                                                    <span>{isEn ? 'Inspect & Feedback' : 'Pantau & Feedback'}</span>
                                                </button>
                                            </td>
                                        </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {tab === 'logs' && (
                        <div className="divide-y divide-[#19151b]/8">
                            {recentLogs.map((log) => (
                                <div key={log.id} className="px-4 py-3.5 flex flex-wrap items-start justify-between gap-4 text-xs">
                                    <div className="space-y-1">
                                        <p className="font-bold">
                                            {log.student_name} · <span className="font-semibold">{log.quest_title}</span>
                                        </p>
                                        <p className="text-[11px] text-[#19151b]/55">
                                            +{log.xp_earned} XP · {log.completed_at ?? '-'}
                                        </p>
                                        {log.notes && (
                                            <p className="text-[#19151b]/80">
                                                {renderTextWithLinks(log.notes, 'underline font-semibold text-[#19151b] break-all')}
                                            </p>
                                        )}
                                    </div>
                                    {log.proof_image_url && (
                                        <a href={log.proof_image_url} target="_blank" rel="noopener noreferrer">
                                            <img
                                                src={log.proof_image_url}
                                                alt={log.quest_title}
                                                className="h-16 w-24 rounded-[4px] border border-[#19151b]/15 object-cover"
                                            />
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {tab === 'reports' && (
                        <div className="divide-y divide-[#19151b]/8">
                            {recentReports.map((rep) => (
                                <div key={rep.id} className="px-4 py-3.5 space-y-1.5 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-bold">
                                            {rep.student_name} · {rep.title}
                                        </p>
                                        <span className="text-[11px] text-[#19151b]/55">{rep.report_date ?? '-'}</span>
                                    </div>
                                    <p className="text-[#19151b]/75 leading-relaxed">
                                        {renderTextWithLinks(rep.content, 'underline font-semibold text-[#19151b] break-all')}
                                    </p>
                                    {rep.image_url && (
                                        <a href={rep.image_url} target="_blank" rel="noopener noreferrer" className="inline-block">
                                            <img
                                                src={rep.image_url}
                                                alt={rep.title}
                                                className="max-h-36 rounded-[4px] border border-[#19151b]/15 object-contain"
                                            />
                                        </a>
                                    )}
                                </div>
                            ))}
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
                        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[4px] border border-[#19151b]/20 bg-white p-5 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-2 border-b border-[#19151b]/10 pb-3">
                            <div>
                                <h3 className="text-sm font-bold">{selectedStudent.name}</h3>
                                <p className="text-xs text-[#19151b]/60">
                                    {selectedStudent.main_quest_title ?? '-'} · {selectedStudent.project_theme_name ?? '-'}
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

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                feedbackForm.post(`/trainer/students/${selectedStudent.id}/feedback`, {
                                    onSuccess: () => feedbackForm.reset('message'),
                                });
                            }}
                            className="space-y-2 rounded-[4px] border border-[#19151b]/12 bg-[#FAF9FB] p-3"
                        >
                            <label className="block text-xs font-semibold">
                                {isEn ? 'Send Mentor Feedback' : 'Kirim Feedback Bimbingan'}
                            </label>
                            <textarea
                                required
                                rows={2}
                                value={feedbackForm.data.message}
                                onChange={(e) => feedbackForm.setData('message', e.target.value)}
                                placeholder={
                                    isEn
                                        ? 'Write guidance or revision notes for Main Quest...'
                                        : 'Tulis arahan atau catatan progres Main Quest siswa...'
                                }
                                className="w-full rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                            />
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={feedbackForm.processing}
                                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#19151b] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    <span>{isEn ? 'Send Feedback' : 'Kirim Feedback'}</span>
                                </button>
                            </div>
                        </form>

                        <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#19151b]/70">
                                {isEn ? 'Feedback History' : 'Riwayat Feedback'}
                            </h4>
                            {selectedStudent.feedbacks.length === 0 ? (
                                <p className="text-xs text-[#19151b]/55">
                                    {isEn ? 'No feedback sent yet.' : 'Belum ada feedback.'}
                                </p>
                            ) : (
                                selectedStudent.feedbacks.map((fb) => (
                                    <div key={fb.id} className="rounded-[4px] border border-[#19151b]/12 p-2.5 text-xs space-y-1">
                                        <div className="flex justify-between text-[11px] text-[#19151b]/55">
                                            <span className="font-semibold text-[#19151b]">{fb.trainer_name}</span>
                                            <span>{fb.created_at ?? '-'}</span>
                                        </div>
                                        <p>{fb.message}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
