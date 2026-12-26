import type React from 'react';
import { useMemo, useState } from 'react';
import {
    BookOpen,
    Calendar,
    CheckCircle2,
    FileText,
    LogOut,
    Search,
    Swords,
    Users,
    X,
} from 'lucide-react';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import { renderTextWithLinks } from '@/lib/linkifyText';
import type {
    GuildLeaderDashboardProps,
    GuildLeaderStudent,
} from '@/types/guildLeader';

interface NormalGuildLeaderDashboardProps extends GuildLeaderDashboardProps {
    userName: string;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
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
    const [search, setSearch] = useState('');
    const [divisionFilter, setDivisionFilter] = useState<string>('all');
    const [periodFilter, setPeriodFilter] = useState<string>('all');
    const [selectedStudent, setSelectedStudent] =
        useState<GuildLeaderStudent | null>(null);
    const [activeTab, setActiveTab] = useState<'students' | 'reports'>('students');

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        return students.filter((s) => {
            if (divisionFilter !== 'all' && s.division !== divisionFilter) {
                return false;
            }
            if (
                periodFilter !== 'all' &&
                String(s.period_id ?? '') !== periodFilter
            ) {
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

    return (
        <div className="min-h-screen bg-[#F7F6F8] text-[#19151b] font-sans flex flex-col">
            {/* Top Bar */}
            <header className="sticky top-0 z-30 border-b border-[#19151b]/10 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold tracking-tight text-[#19151b]">
                                CyberTavern
                            </span>
                            <span className="text-[#19151b]/25">/</span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#19151b]/60">
                                {isEn ? 'School Supervisor' : 'Pembina Sekolah'}
                            </span>
                        </div>
                        <p className="text-xs text-[#19151b]/55 truncate">
                            {userName}
                            {guild ? ` · ${guild.name}` : ''}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-[4px] border border-[#19151b]/15 p-0.5 text-[11px] font-bold">
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`px-2 py-1 uppercase transition-colors cursor-pointer ${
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
                            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#19151b]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#19151b] hover:bg-[#19151b]/5 cursor-pointer"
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
                {/* Summary Cards */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs font-medium text-[#19151b]/60">
                            <span>{isEn ? 'Total Students' : 'Total Siswa PKL'}</span>
                            <Users className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalStudents}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {summary.activeStudents}{' '}
                            {isEn ? 'active accounts' : 'akun aktif'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs font-medium text-[#19151b]/60">
                            <span>{isEn ? 'Division Placed' : 'Sudah Pilih Divisi'}</span>
                            <CheckCircle2 className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            {summary.onboardedStudents}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {isEn ? 'of' : 'dari'} {summary.totalStudents}{' '}
                            {isEn ? 'students' : 'siswa'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs font-medium text-[#19151b]/60">
                            <span>{isEn ? 'Total Reports' : 'Total Laporan'}</span>
                            <FileText className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalReports}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {summary.todayReports}{' '}
                            {isEn ? 'submitted today' : 'masuk hari ini'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs font-medium text-[#19151b]/60">
                            <span>{isEn ? 'PKL Periods' : 'Periode PKL'}</span>
                            <Calendar className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{periods.length}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55 truncate">
                            {summary.evaluatedCount > 0
                                ? `Evaluasi: ${summary.evaluatedCount} · Golden Ticket: ${summary.goldenTicketCount}`
                                : periods.find((p) => p.is_active)?.name ??
                                  (isEn ? 'No active period' : 'Belum ada periode aktif')}
                        </p>
                    </div>
                </section>

                {/* Tabs + Filters */}
                <section className="rounded-[4px] border border-[#19151b]/12 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#19151b]/10 px-4 py-3">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setActiveTab('students')}
                                className={`rounded-[4px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                    activeTab === 'students'
                                        ? 'bg-[#19151b] text-white'
                                        : 'text-[#19151b]/65 hover:bg-[#19151b]/5'
                                }`}
                            >
                                {isEn ? 'Students & Progress' : 'Daftar Siswa & Progres'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('reports')}
                                className={`rounded-[4px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                    activeTab === 'reports'
                                        ? 'bg-[#19151b] text-white'
                                        : 'text-[#19151b]/65 hover:bg-[#19151b]/5'
                                }`}
                            >
                                {isEn ? 'Latest Daily Reports' : 'Laporan Harian Terbaru'}
                            </button>
                        </div>

                        {activeTab === 'students' && (
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#19151b]/45" />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder={
                                            isEn ? 'Search student...' : 'Cari nama siswa...'
                                        }
                                        className="rounded-[4px] border border-[#19151b]/20 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                                    />
                                </div>

                                <select
                                    value={divisionFilter}
                                    onChange={(e) => setDivisionFilter(e.target.value)}
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                                >
                                    <option value="all">
                                        {isEn ? 'All Divisions' : 'Semua Divisi'}
                                    </option>
                                    <option value="dkv">DKV</option>
                                    <option value="digital_marketer">Digital Marketing</option>
                                    <option value="programmer">Programmer</option>
                                </select>

                                {periods.length > 0 && (
                                    <select
                                        value={periodFilter}
                                        onChange={(e) => setPeriodFilter(e.target.value)}
                                        className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5 text-xs focus:border-[#19151b] focus:outline-none"
                                    >
                                        <option value="all">
                                            {isEn ? 'All Periods' : 'Semua Periode'}
                                        </option>
                                        {periods.map((p) => (
                                            <option key={p.id} value={String(p.id)}>
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        )}
                    </div>

                    {activeTab === 'students' ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-[#19151b]/10 bg-[#FAF9FB] text-[11px] font-semibold uppercase tracking-wider text-[#19151b]/60">
                                    <tr>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Student' : 'Siswa'}
                                        </th>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Division & Class' : 'Divisi & Kelas'}
                                        </th>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Main Project' : 'Project Utama'}
                                        </th>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Quests' : 'Quest'}
                                        </th>
                                        <th className="px-4 py-3">
                                            {isEn ? 'Reports' : 'Laporan'}
                                        </th>
                                        <th className="px-4 py-3 text-right">
                                            {isEn ? 'Action' : 'Detail'}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#19151b]/8">
                                    {filteredStudents.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-8 text-center text-[#19151b]/55"
                                            >
                                                {isEn
                                                    ? 'No matching students found.'
                                                    : 'Belum ada data siswa yang cocok.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredStudents.map((student) => (
                                            <tr
                                                key={student.id}
                                                className="hover:bg-[#19151b]/[0.02]"
                                            >
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-[#19151b]">
                                                        {student.name}
                                                    </p>
                                                    <p className="text-[11px] text-[#19151b]/55">
                                                        {student.email}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-medium">
                                                        {student.division_label ?? '-'}
                                                    </p>
                                                    <p className="text-[11px] text-[#19151b]/55">
                                                        Rank {student.class_rank} ·{' '}
                                                        {student.class_name ??
                                                            (isEn ? 'Pending' : 'Belum pilih')}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3 max-w-[220px]">
                                                    <p className="truncate">
                                                        {student.project_title ?? '-'}
                                                    </p>
                                                    {student.boss_evaluation ? (
                                                        <p className="text-[11px] font-semibold text-amber-800">
                                                            {student.boss_evaluation.decision_label} ({student.boss_evaluation.total_score})
                                                        </p>
                                                    ) : (
                                                        student.period_name && (
                                                            <p className="text-[11px] text-[#19151b]/55">
                                                                {student.period_name}
                                                            </p>
                                                        )
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-medium">
                                                    {student.quests_done}/{student.quests_total}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="font-semibold">
                                                        {student.reports_count}
                                                    </span>
                                                    {student.latest_report_date && (
                                                        <p className="text-[11px] text-[#19151b]/55">
                                                            {student.latest_report_date}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedStudent(student)}
                                                        className="inline-flex items-center gap-1 rounded-[4px] border border-[#19151b]/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer transition-colors"
                                                    >
                                                        <BookOpen className="h-3 w-3" />
                                                        <span>{isEn ? 'Inspect' : 'Lihat'}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#19151b]/8">
                            {recentReports.length === 0 ? (
                                <p className="px-4 py-8 text-center text-xs text-[#19151b]/55">
                                    {isEn
                                        ? 'No reports submitted yet.'
                                        : 'Belum ada laporan harian masuk.'}
                                </p>
                            ) : (
                                recentReports.map((rep) => (
                                    <div key={rep.id} className="px-4 py-3.5 space-y-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="text-xs font-bold text-[#19151b]">
                                                {rep.student_name} ·{' '}
                                                <span className="font-semibold text-[#19151b]/75">
                                                    {rep.title}
                                                </span>
                                            </p>
                                            <span className="rounded-[4px] border border-[#19151b]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#19151b]/70">
                                                {rep.report_date ?? '-'} · {rep.type}
                                            </span>
                                        </div>
                                        <p className="text-xs leading-relaxed text-[#19151b]/75">
                                            {renderTextWithLinks(
                                                rep.content,
                                                'underline font-semibold text-[#19151b] hover:opacity-70 break-all',
                                            )}
                                        </p>
                                        {rep.image_url && (
                                            <a
                                                href={rep.image_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block pt-1"
                                            >
                                                <img
                                                    src={rep.image_url}
                                                    alt={rep.title}
                                                    className="max-h-36 rounded-[4px] border border-[#19151b]/15 object-contain"
                                                />
                                            </a>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </section>
            </main>

            {/* Student Detail Modal */}
            {selectedStudent && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setSelectedStudent(null)}
                >
                    <div
                        className="w-full max-w-xl rounded-[4px] border border-[#19151b]/20 bg-white shadow-xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-[#19151b]/10 px-5 py-3.5">
                            <div>
                                <h2 className="text-sm font-bold text-[#19151b]">
                                    {selectedStudent.name}
                                </h2>
                                <p className="text-xs text-[#19151b]/60">
                                    {selectedStudent.division_label ?? '-'} ·{' '}
                                    {selectedStudent.class_name ?? '-'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedStudent(null)}
                                aria-label="Close"
                                className="rounded-[4px] p-1 text-[#19151b]/60 hover:bg-[#19151b]/5 cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="max-h-[70vh] overflow-y-auto p-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3 rounded-[4px] border border-[#19151b]/10 bg-[#FAF9FB] p-3 text-xs">
                                <div>
                                    <span className="text-[#19151b]/55">
                                        {isEn ? 'Project' : 'Project Utama'}
                                    </span>
                                    <p className="font-semibold mt-0.5">
                                        {selectedStudent.project_title ?? '-'}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#19151b]/55">
                                        {isEn ? 'Quest Progress' : 'Progres Quest'}
                                    </span>
                                    <p className="font-semibold mt-0.5">
                                        {selectedStudent.quests_done}/
                                        {selectedStudent.quests_total}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-[#19151b]/70">
                                    {isEn ? 'Recent Reports' : 'Riwayat Laporan'}
                                </h3>
                                {selectedStudent.recent_reports.length === 0 ? (
                                    <p className="text-xs text-[#19151b]/55">
                                        {isEn
                                            ? 'No reports yet.'
                                            : 'Belum ada laporan yang dikirim.'}
                                    </p>
                                ) : (
                                    selectedStudent.recent_reports.map((rep) => (
                                        <div
                                            key={rep.id}
                                            className="rounded-[4px] border border-[#19151b]/12 p-3 space-y-1"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="font-semibold">
                                                    {rep.title}
                                                </span>
                                                <span className="text-[11px] text-[#19151b]/55">
                                                    {rep.report_date ?? '-'}
                                                </span>
                                            </div>
                                            <p className="text-xs leading-relaxed text-[#19151b]/75">
                                                {renderTextWithLinks(
                                                    rep.content,
                                                    'underline font-semibold text-[#19151b] hover:opacity-70 break-all',
                                                )}
                                            </p>
                                            {rep.image_url && (
                                                <a
                                                    href={rep.image_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-block pt-1"
                                                >
                                                    <img
                                                        src={rep.image_url}
                                                        alt={rep.title}
                                                        className="max-h-36 rounded-[4px] border border-[#19151b]/15 object-contain"
                                                    />
                                                </a>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
