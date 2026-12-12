import React, { useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Power, Shield, Trash2, UserPlus } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { WoodButton } from '@/Components/Landing/WoodButton';
import type { SharedPageProps, UiMode, UserRoleValue } from '@/types/auth';

export interface AccountRowItem {
    id: number;
    name: string;
    email: string;
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    isActive: boolean;
    createdAt: string;
}

interface AccountScrollPanelProps {
    mode: UiMode;
    accounts: AccountRowItem[];
}

const ROLE_OPTIONS: Array<{ value: UserRoleValue; rpg: string; normal: string }> = [
    { value: 'super_admin', rpg: 'Game Master', normal: 'Super Admin' },
    { value: 'guild_leader', rpg: 'Guild Leader', normal: 'Pembina Sekolah' },
    { value: 'quest_master', rpg: 'Quest Master', normal: 'Pembina Cyberlabs' },
    { value: 'trainer', rpg: 'Trainer', normal: 'Mentor' },
    { value: 'main_boss', rpg: 'Main Boss', normal: 'Penilai Utama' },
    { value: 'traveler', rpg: 'Traveler', normal: 'Siswa PKL' },
];

export function AccountScrollPanel({ mode, accounts }: AccountScrollPanelProps) {
    const currentUserId = usePage<SharedPageProps>().props.auth.user?.id ?? null;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRoleValue>('trainer');
    const [submitting, setSubmitting] = useState(false);

    const [roleFilter, setRoleFilter] = useState<'all' | UserRoleValue>('all');

    const filteredAccounts = useMemo(() => {
        if (roleFilter === 'all') return accounts;
        return accounts.filter((acc) => acc.role === roleFilter);
    }, [accounts, roleFilter]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/admin/accounts',
            { name, email, password, role },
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

    const inkInput =
        'w-full bg-transparent border-0 border-b border-[#6E4A2E]/60 px-0.5 py-1.5 text-sm text-[#1E0F08] placeholder:text-[#7E5D43]/75 placeholder:italic focus:border-[#7A2A16] focus:outline-none';
    const inkLabel =
        'block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#6E4A2E] mb-0.5';

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
            {/* LEFT SCROLL: REGISTER NEW ROLE ACCOUNT */}
            <div className="lg:col-span-5">
                <FantasyScrollPanel delayMs={40}>
                    <div className="flex items-center gap-2 text-[#7A351E]">
                        <UserPlus className="h-4 w-4 shrink-0" />
                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em]">
                            {mode === 'rpg' ? 'Pelantikan Penghuni Baru' : 'Tambah Akun Sistem'}
                        </p>
                    </div>
                    <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                        {mode === 'rpg' ? 'Angkat Peran' : 'Buat Akun Baru'}
                    </h2>
                    <p className="mt-0.5 text-xs italic text-[#5C3A24]">
                        Daftarkan akun Pembina, Mentor, Penilai Utama, atau Traveler secara langsung.
                    </p>

                    <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                    <form onSubmit={handleCreate} className="space-y-3">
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

                        <div className="grid grid-cols-2 items-end gap-4">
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

                        <div className="pt-3 flex justify-center">
                            <WoodButton type="submit" variant="secondary" disabled={submitting}>
                                {submitting ? 'Mendaftarkan...' : 'Lantik Akun'}
                            </WoodButton>
                        </div>
                    </form>
                </FantasyScrollPanel>
            </div>

            {/* RIGHT SCROLL: 6-ROLE ROSTER & ACCESS CONTROL */}
            <div className="lg:col-span-7">
                <FantasyScrollPanel delayMs={150}>
                    <div className="flex items-center gap-2 text-[#7A351E]">
                        <Shield className="h-4 w-4 shrink-0" />
                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em]">
                            {mode === 'rpg' ? 'Daftar Penghuni Perisai Guild' : 'Manajemen Hak Akses'}
                        </p>
                    </div>
                    <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                        {mode === 'rpg'
                            ? `Akun Peran (${filteredAccounts.length})`
                            : `Daftar Pengguna (${filteredAccounts.length})`}
                    </h2>

                    {/* Filter Bar */}
                    <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 border-b border-[#6E4A2E]/35 pb-2.5">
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

                    <div className="mt-3 max-h-[380px] overflow-y-auto manuscript-scroll pr-1">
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
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-cinzel text-xs font-bold text-[#1E0F08] truncate">
                                                        {acc.name}{' '}
                                                        {isSelf && (
                                                            <span className="font-sans text-[10px] font-normal italic text-[#7A351E]">
                                                                (Anda)
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-xs italic text-[#5C3A24] truncate">
                                                        {acc.email}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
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
                                                                {mode === 'rpg'
                                                                    ? opt.rpg
                                                                    : opt.normal}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    <span
                                                        className={`font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                                            acc.isActive
                                                                ? 'text-[#1E5631] border-[#1E5631]/55'
                                                                : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                                        }`}
                                                    >
                                                        {acc.isActive ? 'Aktif' : 'Nonaktif'}
                                                    </span>

                                                    {!isSelf && (
                                                        <>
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
                                                        </>
                                                    )}
                                                </div>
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
    );
}
