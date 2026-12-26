import type React from 'react';
import { useMemo, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    FileText,
    KeyRound,
    LogOut,
    Plus,
    ScrollText,
    Search,
    Swords,
    Users,
    X,
} from 'lucide-react';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import {
    MentorAssignmentEditor,
    type MentorScopeDraft,
} from '@/Components/Shared/MentorAssignmentEditor';
import { renderTextWithLinks } from '@/lib/linkifyText';
import {
    buildCyberWarriorInviteLetter,
    type QuestMasterDashboardProps,
    type QuestMasterMentorItem,
    type QuestMasterReportItem,
    type QuestMasterToken,
} from '@/types/questMaster';

interface NormalQuestMasterDashboardProps extends QuestMasterDashboardProps {
    userName: string;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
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
    const [tab, setTab] = useState<'students' | 'reports' | 'quests' | 'tokens' | 'mentors'>('students');
    const [search, setSearch] = useState('');
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [selectedReport, setSelectedReport] = useState<QuestMasterReportItem | null>(null);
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

    const filteredStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return students;
        return students.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.guild_name ?? '').toLowerCase().includes(q) ||
                (s.division_label ?? '').toLowerCase().includes(q),
        );
    }, [students, search]);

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

    return (
        <div className="min-h-screen bg-[#F7F6F8] text-[#19151b] font-sans flex flex-col">
            <header className="sticky top-0 z-30 border-b border-[#19151b]/10 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                        <div className="flex items-center gap-2">
                            <BrandLogo variant="normal" theme="light" className="h-6 w-auto" />
                            <span className="text-[#19151b]/25">/</span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#19151b]/60">
                                {isEn ? 'Cyberlabs Supervisor' : 'Pembina Cyberlabs'}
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
                            <span>{isEn ? 'Total Students' : 'Total Siswa PKL'}</span>
                            <Users className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalStudents}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            Prog {summary.progCount} · DKV {summary.dkvCount} · DM {summary.dmCount}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Daily Reports' : 'Laporan Harian'}</span>
                            <FileText className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.totalReports}</p>
                        <p className="mt-0.5 text-[11px] text-[#19151b]/55">
                            {summary.todayReports} {isEn ? 'today' : 'hari ini'}
                        </p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Active Quests' : 'Quest Aktif'}</span>
                            <ScrollText className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.activeQuests}</p>
                    </div>

                    <div className="rounded-[4px] border border-[#19151b]/12 bg-white p-4">
                        <div className="flex items-center justify-between text-xs text-[#19151b]/60">
                            <span>{isEn ? 'Active Invites' : 'Kode Undangan Aktif'}</span>
                            <KeyRound className="h-4 w-4 text-[#19151b]/45" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">{summary.activeTokens}</p>
                    </div>
                    {tab === 'mentors' && (
                        <div className="p-4 divide-y divide-[#19151b]/8">
                            {mentors.map((mentor) => (
                                <div key={mentor.id} className="py-3 first:pt-0 last:pb-0 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                        <div>
                                            <p className="font-semibold">{mentor.name}</p>
                                            <p className="text-[11px] text-[#19151b]/55">{mentor.email}</p>
                                            <p className="mt-1 inline-block rounded-[4px] bg-[#19151b]/5 px-2 py-0.5 text-[11px] font-medium">
                                                {mentor.scope.summary_label}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleEditMentor(mentor)}
                                            className="rounded-[4px] border border-[#19151b]/25 px-3 py-1.5 text-xs font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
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
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="rounded-[4px] border border-[#19151b]/12 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#19151b]/10 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {(
                                [
                                    ['students', isEn ? 'Students' : 'Siswa PKL'],
                                    ['reports', isEn ? 'Daily Reports' : 'Pantau Laporan'],
                                    ['quests', isEn ? 'Quests' : 'Kelola Quest'],
                                    ['tokens', isEn ? 'Invitation Codes' : 'Kode Undangan'],
                                    ['mentors', isEn ? 'Mentors' : 'Atur Mentor'],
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
                                    placeholder={isEn ? 'Search student or school...' : 'Cari siswa / sekolah...'}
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
                                        <th className="px-4 py-3">{isEn ? 'School' : 'Sekolah'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Division' : 'Divisi'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Quests' : 'Quest'}</th>
                                        <th className="px-4 py-3">{isEn ? 'Reports' : 'Laporan'}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#19151b]/8">
                                    {filteredStudents.map((s) => (
                                        <tr key={s.id} className="hover:bg-[#19151b]/[0.02]">
                                            <td className="px-4 py-3">
                                                <p className="font-semibold">{s.name}</p>
                                                <p className="text-[11px] text-[#19151b]/55">{s.email}</p>
                                            </td>
                                            <td className="px-4 py-3">{s.guild_name ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                {s.division_label ?? '-'} · {s.class_name ?? '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {s.quests_done}/{s.quests_total}
                                            </td>
                                            <td className="px-4 py-3">{s.reports_count}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {tab === 'reports' && (
                        <div className="divide-y divide-[#19151b]/8">
                            {recentReports.map((rep) => (
                                <div key={rep.id} className="px-4 py-3.5 flex items-start justify-between gap-4">
                                    <div className="space-y-1 min-w-0">
                                        <p className="text-xs font-bold">
                                            {rep.student_name}{' '}
                                            <span className="font-normal text-[#19151b]/55">
                                                ({rep.guild_name ?? '-'}) · {rep.report_date ?? '-'}
                                            </span>
                                        </p>
                                        <p className="text-xs font-semibold text-[#19151b]/80">{rep.title}</p>
                                        <p className="text-xs text-[#19151b]/70 line-clamp-2">{rep.content}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedReport(rep)}
                                        className="shrink-0 rounded-[4px] border border-[#19151b]/20 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
                                    >
                                        {isEn ? 'Detail' : 'Detail'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {tab === 'quests' && (
                        <div className="p-4 space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    questForm.post('/quest-master/quests', {
                                        onSuccess: () => questForm.reset('title', 'description'),
                                    });
                                }}
                                className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-[4px] border border-[#19151b]/12 bg-[#FAF9FB] p-3 text-xs"
                            >
                                <input
                                    type="text"
                                    required
                                    value={questForm.data.title}
                                    onChange={(e) => questForm.setData('title', e.target.value)}
                                    placeholder={isEn ? 'New quest title...' : 'Judul quest baru...'}
                                    className="sm:col-span-2 rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                />
                                <select
                                    value={questForm.data.frequency}
                                    onChange={(e) =>
                                        questForm.setData('frequency', e.target.value as 'daily' | 'weekly')
                                    }
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                >
                                    <option value="daily">{isEn ? 'Daily' : 'Harian'}</option>
                                    <option value="weekly">{isEn ? 'Weekly' : 'Mingguan'}</option>
                                </select>
                                <select
                                    value={questForm.data.division}
                                    onChange={(e) => questForm.setData('division', e.target.value)}
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                >
                                    <option value="">{isEn ? 'All Divisions' : 'Semua Divisi'}</option>
                                    <option value="dkv">DKV</option>
                                    <option value="digital_marketer">Digital Marketing</option>
                                    <option value="programmer">Programmer</option>
                                </select>
                                <button
                                    type="submit"
                                    disabled={questForm.processing}
                                    className="inline-flex items-center justify-center gap-1 rounded-[4px] bg-[#19151b] px-3 py-1.5 font-semibold text-white cursor-pointer"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>{isEn ? 'Add Quest' : 'Tambah'}</span>
                                </button>
                            </form>

                            <div className="divide-y divide-[#19151b]/8">
                                {quests.map((q) => (
                                    <div key={q.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                                        <div>
                                            <p className="font-semibold">
                                                {q.title}{' '}
                                                <span className="text-[11px] font-normal text-[#19151b]/55">
                                                    · {q.frequency} · {q.division ?? 'Semua'} · {q.xp_reward} XP
                                                </span>
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.patch(`/quest-master/quests/${q.id}/toggle`)}
                                            className={`rounded-[4px] border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                                q.is_active
                                                    ? 'border-[#19151b] bg-[#19151b] text-white'
                                                    : 'border-[#19151b]/25 text-[#19151b]/65'
                                            }`}
                                        >
                                            {q.is_active ? (isEn ? 'Active' : 'Aktif') : isEn ? 'Inactive' : 'Nonaktif'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {tab === 'tokens' && (
                        <div className="p-4 space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    tokenForm.post('/quest-master/tokens', {
                                        onSuccess: () => tokenForm.reset('label'),
                                    });
                                }}
                                className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-[4px] border border-[#19151b]/12 bg-[#FAF9FB] p-3 text-xs"
                            >
                                <input
                                    type="text"
                                    required
                                    value={tokenForm.data.label}
                                    onChange={(e) => tokenForm.setData('label', e.target.value)}
                                    placeholder={isEn ? 'Invite label (e.g. SMKN 2)...' : 'Label undangan (misal SMKN 2)...'}
                                    className="sm:col-span-2 rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                />
                                <select
                                    value={schoolMode === 'new' ? '__new__' : tokenForm.data.guild_id}
                                    onChange={(e) => {
                                        if (e.target.value === '__new__') {
                                            setSchoolMode('new');
                                            tokenForm.setData('guild_id', '');
                                        } else {
                                            setSchoolMode('existing');
                                            tokenForm.setData({
                                                ...tokenForm.data,
                                                guild_id: e.target.value,
                                                new_guild_name: '',
                                                new_guild_city: '',
                                            });
                                        }
                                    }}
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                >
                                    <option value="">{isEn ? 'Any School' : 'Semua Sekolah'}</option>
                                    {guilds.map((g) => (
                                        <option key={g.id} value={String(g.id)}>
                                            {g.name}
                                        </option>
                                    ))}
                                    <option value="__new__">
                                        {isEn ? '+ Other / New School...' : '+ Sekolah Baru (Ketik)...'}
                                    </option>
                                </select>
                                {schoolMode === 'new' && (
                                    <input
                                        type="text"
                                        required
                                        value={tokenForm.data.new_guild_name}
                                        onChange={(e) => tokenForm.setData('new_guild_name', e.target.value)}
                                        placeholder={isEn ? 'New school name...' : 'Nama sekolah baru...'}
                                        className="sm:col-span-2 rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                    />
                                )}
                                <select
                                    value={tokenForm.data.target_role}
                                    onChange={(e) =>
                                        tokenForm.setData(
                                            'target_role',
                                            e.target.value as 'traveler' | 'guild_leader',
                                        )
                                    }
                                    className="rounded-[4px] border border-[#19151b]/20 bg-white px-2.5 py-1.5"
                                >
                                    <option value="traveler">{isEn ? 'PKL Student' : 'Siswa PKL'}</option>
                                    <option value="guild_leader">{isEn ? 'School Supervisor' : 'Pembina Sekolah'}</option>
                                </select>
                                <button
                                    type="submit"
                                    disabled={tokenForm.processing}
                                    className="inline-flex items-center justify-center gap-1 rounded-[4px] bg-[#19151b] px-3 py-1.5 font-semibold text-white cursor-pointer"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>{isEn ? 'Create Seal' : 'Buat Kode'}</span>
                                </button>
                            </form>

                            <div className="divide-y divide-[#19151b]/8">
                                {tokens.map((tok) => (
                                    <div key={tok.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                                        <div>
                                            <p className="font-mono font-bold">
                                                {tok.code}{' '}
                                                <span className="font-sans font-semibold">· {tok.label}</span>
                                            </p>
                                            <p className="text-[11px] text-[#19151b]/55">
                                                {tok.guild_name ?? 'Umum'} · {tok.target_role_label} · {tok.used_count}/
                                                {tok.max_uses}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => void handleCopyLetter(tok)}
                                                className="inline-flex items-center gap-1 rounded-[4px] border border-[#19151b]/25 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
                                            >
                                                {copiedId === tok.id ? (
                                                    <>
                                                        <Check className="h-3 w-3" />
                                                        <span>{isEn ? 'Copied!' : 'Tersalin!'}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3 w-3" />
                                                        <span>{isEn ? 'Copy Invite Letter' : 'Salin Surat Undangan'}</span>
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => router.patch(`/quest-master/tokens/${tok.id}/toggle`)}
                                                className={`rounded-[4px] border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                                    tok.is_active
                                                        ? 'border-[#19151b] bg-[#19151b] text-white'
                                                        : 'border-[#19151b]/25 text-[#19151b]/65'
                                                }`}
                                            >
                                                {tok.is_active ? (isEn ? 'Active' : 'Aktif') : isEn ? 'Off' : 'Nonaktif'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {tab === 'mentors' && (
                        <div className="p-4 divide-y divide-[#19151b]/8">
                            {mentors.map((mentor) => (
                                <div key={mentor.id} className="py-3 first:pt-0 last:pb-0 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                        <div>
                                            <p className="font-semibold">{mentor.name}</p>
                                            <p className="text-[11px] text-[#19151b]/55">{mentor.email}</p>
                                            <p className="mt-1 inline-block rounded-[4px] bg-[#19151b]/5 px-2 py-0.5 text-[11px] font-medium">
                                                {mentor.scope.summary_label}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleEditMentor(mentor)}
                                            className="rounded-[4px] border border-[#19151b]/25 px-3 py-1.5 text-xs font-semibold hover:bg-[#19151b] hover:text-white cursor-pointer"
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
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {selectedReport && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setSelectedReport(null)}
                >
                    <div
                        className="w-full max-w-lg rounded-[4px] border border-[#19151b]/20 bg-white p-5 space-y-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-2 border-b border-[#19151b]/10 pb-2.5">
                            <div>
                                <h3 className="text-sm font-bold">{selectedReport.title}</h3>
                                <p className="text-xs text-[#19151b]/60">
                                    {selectedReport.student_name} · {selectedReport.report_date ?? '-'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedReport(null)}
                                className="p-1 text-[#19151b]/60 hover:text-[#19151b] cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-xs leading-relaxed whitespace-pre-line">
                            {renderTextWithLinks(
                                selectedReport.content,
                                'underline font-semibold text-[#19151b] hover:opacity-70 break-all',
                            )}
                        </p>
                        {selectedReport.image_url && (
                            <a
                                href={selectedReport.image_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block pt-1"
                            >
                                <img
                                    src={selectedReport.image_url}
                                    alt={selectedReport.title}
                                    className="max-h-48 rounded-[4px] border border-[#19151b]/15 object-contain"
                                />
                            </a>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
