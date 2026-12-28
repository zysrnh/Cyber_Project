import React, { useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Power, Shield, SlidersHorizontal, Trash2, UserPlus } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import type { GuildItem } from '@/Components/Admin/GuildScrollPanel';
import { WoodButton } from '@/Components/Landing/WoodButton';
import {
    MentorAssignmentEditor,
    type MentorScopeDraft,
} from '@/Components/Shared/MentorAssignmentEditor';
import type { SharedPageProps, UiMode, UserRoleValue } from '@/types/auth';
import type { MentorScopeSummary } from '@/types/trainer';

export interface AccountRowItem {
    id: number;
    name: string;
    email: string;
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    isActive: boolean;
    createdAt: string;
    mentorScope?: MentorScopeSummary | null;
}

interface AccountScrollPanelProps {
    mode: UiMode;
    accounts: AccountRowItem[];
    guilds: GuildItem[];
}

const ROLE_OPTIONS: Array<{ value: UserRoleValue; rpg: string; normal: string }> = [
    { value: 'super_admin', rpg: 'Game Master', normal: 'Super Admin' },
    { value: 'guild_leader', rpg: 'Guild Leader', normal: 'Pembina Sekolah' },
    { value: 'quest_master', rpg: 'Quest Master', normal: 'Pembina Cyberlabs' },
    { value: 'trainer', rpg: 'Trainer', normal: 'Mentor' },
    { value: 'main_boss', rpg: 'Main Boss', normal: 'Penilai Utama' },
    { value: 'traveler', rpg: 'Traveler', normal: 'Siswa PKL' },
];

export function AccountScrollPanel({ mode, accounts, guilds }: AccountScrollPanelProps) {
    const currentUserId = usePage<SharedPageProps>().props.auth.user?.id ?? null;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRoleValue>('trainer');
    const [createScope, setCreateScope] = useState<MentorScopeDraft>({
        all_guilds: false,
        guild_ids: guilds[0]?.id ? [guilds[0].id] : [],
        all_divisions: true,
        divisions: [],
    });
    const [submitting, setSubmitting] = useState(false);

    const [editingMentorId, setEditingMentorId] = useState<number | null>(null);
    const [editScope, setEditScope] = useState<MentorScopeDraft>({
        all_guilds: false,
        guild_ids: [],
        all_divisions: false,
        divisions: [],
    });
    const [savingScopeId, setSavingScopeId] = useState<number | null>(null);

    const [roleFilter, setRoleFilter] = useState<'all' | UserRoleValue>('all');

    const filteredAccounts = useMemo(() => {
        if (roleFilter === 'all') return accounts;
        return accounts.filter((acc) => acc.role === roleFilter);
    }, [accounts, roleFilter]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const payload =
            role === 'trainer'
                ? {
                      name,
                      email,
                      password,
                      role,
                      all_guilds: createScope.all_guilds,
                      guild_ids: createScope.guild_ids,
                      all_divisions: createScope.all_divisions,
                      divisions: createScope.divisions,
                  }
                : { name, email, password, role };
        router.post(
            '/admin/accounts',
            payload,
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setName('');
                    setEmail('');
                    setPassword('');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const startEditingMentor = (acc: AccountRowItem) => {
        if (editingMentorId === acc.id) {
            setEditingMentorId(null);
            return;
        }
        setEditingMentorId(acc.id);
        setEditScope({
            all_guilds: acc.mentorScope?.all_guilds ?? false,
            guild_ids: acc.mentorScope?.guild_ids ?? [],
            all_divisions: acc.mentorScope?.all_divisions ?? false,
            divisions: acc.mentorScope?.divisions ?? [],
        });
    };

    const saveMentorScope = (trainerId: number) => {
        setSavingScopeId(trainerId);
        router.put(
            `/admin/accounts/${trainerId}/assignments`,
            {
                all_guilds: editScope.all_guilds,
                guild_ids: editScope.guild_ids,
                all_divisions: editScope.all_divisions,
                divisions: editScope.divisions,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setEditingMentorId(null),
                onFinish: () => setSavingScopeId(null),
            },
        );
    };

    const [mobilePane, setMobilePane] = useState<'create' | 'list'>('create');
    const inkInput =
        'w-full bg-transparent border-0 border-b border-[#6E4A2E]/60 px-0.5 py-1 text-[13px] text-[#1E0F08] placeholder:text-[#7E5D43]/75 placeholder:italic focus:border-[#7A2A16] focus:outline-none';
    const inkLabel =
        'block font-cinzel text-[9px] font-bold uppercase tracking-[0.15em] text-[#6E4A2E] mb-0.5';

    return (
        <div className="space-y-3 lg:space-y-0">
            {/* Mobile single-scroll switcher */}
            <div className="lg:hidden grid grid-cols-2 gap-1.5 rounded-xl border border-[#C59B5F]/35 bg-[#150C08]/85 p-1 backdrop-blur-md">
                <button
                    type="button"
                    onClick={() => setMobilePane('create')}
                    className={`rounded-lg py-2 px-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        mobilePane === 'create'
                            ? 'bg-gradient-to-b from-[#6B3219] to-[#4A1F0F] text-[#FFE8B0] border border-[#D9A85A]/60'
                            : 'text-[#F3E3C3]/75 border border-transparent'
                    }`}
                >
                    {mode === 'rpg' ? 'Lantik Penghuni' : 'Buat Akun'}
                </button>
                <button
                    type="button"
                    onClick={() => setMobilePane('list')}
                    className={`rounded-lg py-2 px-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        mobilePane === 'list'
                            ? 'bg-gradient-to-b from-[#6B3219] to-[#4A1F0F] text-[#FFE8B0] border border-[#D9A85A]/60'
                            : 'text-[#F3E3C3]/75 border border-transparent'
                    }`}
                >
                    {mode === 'rpg' ? `Dewan (${filteredAccounts.length})` : `Daftar (${filteredAccounts.length})`}
                </button>
            </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 xl:gap-7 items-start">
            {/* LEFT SCROLL: REGISTER NEW ROLE ACCOUNT */}
            <div className={mobilePane === 'create' ? 'block' : 'hidden lg:block'}>
            <FantasyScrollPanel
                delayMs={40}
                compact
                bodyClassName="!px-[11%] sm:!px-[12%] !pt-[9.5%] !pb-[5.5%] !min-h-0"
            >
                    <div className="flex items-center gap-2 text-[#7A351E]">
                        <UserPlus className="h-3.5 w-3.5 shrink-0" />
                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.2em]">
                            {mode === 'rpg' ? 'Ritual Pelantikan Gelar' : 'Tambah Akun Sistem'}
                        </p>
                    </div>
                    <h2 className="mt-0.5 font-cinzel text-base xl:text-lg font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                        {mode === 'rpg' ? 'Lantik Penghuni' : 'Buat Akun Baru'}
                    </h2>
                    <p className="mt-0.5 text-[11.5px] italic leading-snug text-[#5C3A24]">
                        {mode === 'rpg'
                            ? 'Anugerahkan mandat kepada Guild Leader, Quest Master, Trainer, Main Boss, atau Traveler.'
                            : 'Daftarkan akun Pembina, Mentor, Penilai Utama, atau Siswa PKL secara langsung.'}
                    </p>

                    <div className="my-2 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                    <form onSubmit={handleCreate} className="space-y-2">
                        <div>
                            <label htmlFor="acc-name" className={inkLabel}>
                                Nama Lengkap
                            </label>
                            <input
                                id="acc-name"
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Misal: Budi Santoso"
                                className={inkInput}
                            />
                        </div>

                        <div>
                            <label htmlFor="acc-email" className={inkLabel}>
                                Alamat Email
                            </label>
                            <input
                                id="acc-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="nama@cybertavern.test"
                                className={inkInput}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3 sm:gap-4">
                            <div>
                                <label htmlFor="acc-pass" className={inkLabel}>
                                    Kata Sandi
                                </label>
                                <input
                                    id="acc-pass"
                                    type="password"
                                    minLength={6}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Min. 6 karakter"
                                    className={inkInput}
                                />
                            </div>

                            <div>
                                <label htmlFor="acc-role" className={inkLabel}>
                                    Peran
                                </label>
                                <select
                                    id="acc-role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as UserRoleValue)}
                                    className={`${inkInput} cursor-pointer bg-[#EFE0C2]/40`}
                                >
                                    {ROLE_OPTIONS.map((opt) => (
                                        <option
                                            key={opt.value}
                                            value={opt.value}
                                            className="bg-[#EFE0C2] text-[#1E0F08]"
                                        >
                                            {mode === 'rpg' ? opt.rpg : opt.normal}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {role === 'trainer' && (
                            <MentorAssignmentEditor
                                guilds={guilds}
                                value={createScope}
                                onChange={setCreateScope}
                                variant="parchment"
                            />
                        )}

                        <div className="pt-3 flex justify-center">
                            <WoodButton type="submit" variant="secondary" disabled={submitting}>
                                {submitting
                                    ? 'Mendaftarkan...'
                                    : mode === 'rpg'
                                      ? 'Sahkan Gelar'
                                      : 'Buat Akun'}
                            </WoodButton>
                        </div>
                    </form>
                </FantasyScrollPanel>
            </div>

            {/* RIGHT SCROLL: 6-ROLE ROSTER & ACCESS CONTROL */}
            <div className={mobilePane === 'list' ? 'block' : 'hidden lg:block'}>
            <FantasyScrollPanel
                delayMs={150}
                compact
                bodyClassName="!px-[11%] sm:!px-[12%] !pt-[9.5%] !pb-[5.5%] !min-h-0"
            >
                    <div className="flex items-center gap-2 text-[#7A351E]">
                        <Shield className="h-3.5 w-3.5 shrink-0" />
                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.2em]">
                            {mode === 'rpg' ? 'Daftar Mandat Perisai' : 'Manajemen Hak Akses'}
                        </p>
                    </div>
                    <h2 className="mt-0.5 font-cinzel text-base xl:text-lg font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                        {mode === 'rpg'
                            ? `Dewan Peran (${filteredAccounts.length})`
                            : `Daftar Pengguna (${filteredAccounts.length})`}
                    </h2>

                    {/* Filter Bar */}
                    <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 border-b border-[#6E4A2E]/35 pb-2">
                        <button
                            type="button"
                            onClick={() => setRoleFilter('all')}
                            className={`font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] pb-0.5 border-b-2 cursor-pointer transition-colors ${
                                roleFilter === 'all'
                                    ? 'border-[#7A2A16] text-[#5B1A0B]'
                                    : 'border-transparent text-[#6E4A2E]/80 hover:text-[#1E0F08]'
                            }`}
                        >
                            Semua ({accounts.length})
                        </button>
                        {ROLE_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setRoleFilter(opt.value)}
                                className={`font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] pb-0.5 border-b-2 cursor-pointer transition-colors ${
                                    roleFilter === opt.value
                                        ? 'border-[#7A2A16] text-[#5B1A0B]'
                                        : 'border-transparent text-[#6E4A2E]/80 hover:text-[#1E0F08]'
                                }`}
                            >
                                {mode === 'rpg' ? opt.rpg : opt.normal}
                            </button>
                        ))}
                    </div>

                    <div className="mt-2 max-h-[250px] xl:max-h-[295px] overflow-y-auto manuscript-scroll pr-1.5">
                        {filteredAccounts.length === 0 ? (
                            <p className="py-8 text-center italic text-sm text-[#6E4A2E]">
                                Belum ada akun pada peran ini.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[#6E4A2E]/25">
                                {filteredAccounts.map((acc) => {
                                    const isSelf = acc.id === currentUserId;
                                    return (
                                        <li key={acc.id} className="py-2.5 first:pt-0">
                                            <div className="flex items-baseline justify-between gap-2">
                                                <p className="font-cinzel text-xs font-bold text-[#1E0F08] truncate">
                                                    {acc.name}{' '}
                                                    {isSelf && (
                                                        <span className="font-sans text-[10px] font-normal italic text-[#7A351E]">
                                                            (Anda)
                                                        </span>
                                                    )}
                                                </p>
                                                <span
                                                    className={`shrink-0 font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                                        acc.isActive
                                                            ? 'text-[#1E5631] border-[#1E5631]/55'
                                                            : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                                    }`}
                                                >
                                                    {acc.isActive ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </div>

                                            <p className="text-xs italic text-[#5C3A24] truncate">
                                                {acc.email}
                                            </p>

                                            {acc.role === 'trainer' && (
                                                <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5">
                                                    <span className="inline-block rounded-[2px] border border-[#6E4A2E]/35 bg-[#5A3218]/[0.06] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#4A2E1B]">
                                                        Cakupan: {acc.mentorScope?.summary_label ?? 'Belum ditugaskan'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditingMentor(acc)}
                                                        className="inline-flex items-center gap-1 font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#6E2511] border-b border-[#6E2511]/45 hover:border-[#6E2511] cursor-pointer"
                                                    >
                                                        <SlidersHorizontal className="h-3 w-3" />
                                                        <span>
                                                            {editingMentorId === acc.id ? 'Tutup' : 'Atur Sekolah & Jurusan'}
                                                        </span>
                                                    </button>
                                                </div>
                                            )}

                                            {acc.role === 'trainer' && editingMentorId === acc.id && (
                                                <div className="mt-2">
                                                    <MentorAssignmentEditor
                                                        guilds={guilds}
                                                        value={editScope}
                                                        onChange={setEditScope}
                                                        onSave={() => saveMentorScope(acc.id)}
                                                        saving={savingScopeId === acc.id}
                                                        variant="parchment"
                                                    />
                                                </div>
                                            )}

                                            <div className="mt-1.5 flex items-center justify-between gap-2">
                                                <select
                                                    aria-label={`Ubah peran ${acc.name}`}
                                                    disabled={isSelf}
                                                    value={acc.role}
                                                    onChange={(e) =>
                                                        router.patch(
                                                            `/admin/accounts/${acc.id}/role`,
                                                            { role: e.target.value },
                                                            {
                                                                preserveScroll: true,
                                                                preserveState: true,
                                                            },
                                                        )
                                                    }
                                                    className="bg-transparent border-0 border-b border-[#6E4A2E]/55 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.06em] text-[#5B1A0B] focus:outline-none disabled:opacity-60 cursor-pointer"
                                                >
                                                    {ROLE_OPTIONS.map((opt) => (
                                                        <option
                                                            key={opt.value}
                                                            value={opt.value}
                                                            className="bg-[#EFE0C2] text-[#1E0F08]"
                                                        >
                                                            {mode === 'rpg' ? opt.rpg : opt.normal}
                                                        </option>
                                                    ))}
                                                </select>

                                                {!isSelf && (
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                router.patch(
                                                                    `/admin/accounts/${acc.id}/toggle`,
                                                                    {},
                                                                    {
                                                                        preserveScroll: true,
                                                                        preserveState: true,
                                                                    },
                                                                )
                                                            }
                                                            title={
                                                                acc.isActive
                                                                    ? 'Nonaktifkan akun'
                                                                    : 'Aktifkan akun'
                                                            }
                                                            className="p-0.5 text-[#5C3A24] hover:text-[#1E0F08] cursor-pointer"
                                                        >
                                                            <Power className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (
                                                                    window.confirm(
                                                                        `Hapus permanen akun ${acc.name}?`,
                                                                    )
                                                                ) {
                                                                    router.delete(
                                                                        `/admin/accounts/${acc.id}`,
                                                                        {
                                                                            preserveScroll: true,
                                                                            preserveState: true,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                            title="Hapus akun"
                                                            className="p-0.5 text-[#7A1E1E]/80 hover:text-[#7A1E1E] cursor-pointer"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </FantasyScrollPanel>
            </div>
        </div>
        </div>
    );
}
