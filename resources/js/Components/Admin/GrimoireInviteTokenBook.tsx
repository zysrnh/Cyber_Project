import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Check, Copy, KeyRound, Power, Trash2 } from 'lucide-react';
import { FantasyGrimoireBook } from '@/Components/Admin/FantasyGrimoireBook';
import { WoodButton } from '@/Components/Landing/WoodButton';
import type { GuildItem, PklPeriodItem } from '@/Components/Admin/GuildScrollPanel';
import type { UiMode, UserRoleValue } from '@/types/auth';

export interface InviteTokenItem {
    id: number;
    code: string;
    label: string;
    targetRole: UserRoleValue;
    targetRoleRpg: string;
    targetRoleNormal: string;
    guildName: string | null;
    periodName: string | null;
    maxUses: number;
    usedCount: number;
    expiresAt: string;
    isExpired: boolean;
    isActive: boolean;
    createdAt: string;
}

interface GrimoireInviteTokenBookProps {
    mode: UiMode;
    inviteTokens: InviteTokenItem[];
    guilds: GuildItem[];
    pklPeriods: PklPeriodItem[];
}

const TARGET_ROLE_OPTIONS: Array<{
    value: UserRoleValue;
    rpg: string;
    normal: string;
}> = [
    { value: 'traveler', rpg: 'Traveler (Siswa PKL)', normal: 'Siswa PKL' },
    { value: 'guild_leader', rpg: 'Guild Leader (Pembina Sekolah)', normal: 'Pembina Sekolah' },
    { value: 'quest_master', rpg: 'Quest Master (Pembina Cyberlabs)', normal: 'Pembina Cyberlabs' },
    { value: 'trainer', rpg: 'Trainer (Mentor)', normal: 'Mentor Teknis' },
    { value: 'main_boss', rpg: 'Main Boss (Penilai Utama)', normal: 'Penilai Utama' },
];

const TOKENS_PER_PAGE = 4;

export function GrimoireInviteTokenBook({
    mode,
    inviteTokens,
    guilds,
    pklPeriods,
}: GrimoireInviteTokenBookProps) {
    const [page, setPage] = useState(0);
    const [label, setLabel] = useState('');
    const [targetRole, setTargetRole] = useState<UserRoleValue>('traveler');
    const [guildId, setGuildId] = useState<string>('');
    const [periodId, setPeriodId] = useState<string>('');
    const [maxUses, setMaxUses] = useState('30');
    const [expiresAt, setExpiresAt] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const matchingPeriods = guildId
        ? pklPeriods.filter((p) => String(p.guildId) === guildId)
        : pklPeriods;

    const totalPages = Math.max(1, Math.ceil(inviteTokens.length / TOKENS_PER_PAGE));
    const safePage = Math.min(page, totalPages - 1);
    const visibleTokens = inviteTokens.slice(
        safePage * TOKENS_PER_PAGE,
        safePage * TOKENS_PER_PAGE + TOKENS_PER_PAGE,
    );

    const activeCount = inviteTokens.filter((t) => t.isActive && !t.isExpired).length;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!label.trim()) return;
        setSubmitting(true);

        router.post(
            '/admin/tokens',
            {
                label: label.trim(),
                target_role: targetRole,
                guild_id: guildId ? Number(guildId) : null,
                pkl_period_id: periodId ? Number(periodId) : null,
                max_uses: Number(maxUses) || 30,
                expires_at: expiresAt || null,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setLabel('');
                    setGuildId('');
                    setPeriodId('');
                    setMaxUses('30');
                    setExpiresAt('');
                    setPage(0);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleCopy = (token: InviteTokenItem) => {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(token.code).catch(() => undefined);
        }
        setCopiedId(token.id);
        window.setTimeout(() => {
            setCopiedId((prev) => (prev === token.id ? null : prev));
        }, 1600);
    };

    const handleToggle = (token: InviteTokenItem) => {
        router.patch(
            `/admin/tokens/${token.id}/toggle`,
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    const handleDelete = (token: InviteTokenItem) => {
        if (!window.confirm(`Hapus permanen Invite Token ${token.code}?`)) return;
        router.delete(`/admin/tokens/${token.id}`, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    // Manuscript-blended underline input styling (zero white floating boxes)
    const inkInputClass =
        'w-full bg-transparent border-0 border-b border-[#6E4A2E]/60 px-0.5 py-1.5 text-sm text-[#1E0F08] placeholder:text-[#7E5D43]/75 placeholder:italic focus:border-[#7A2A16] focus:outline-none';
    const inkLabelClass =
        'block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#6E4A2E] mb-0.5';

    // ==================== LEFT PAGE: ISSUE NEW INVITE SEAL ====================
    const leftPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Tempaan Segel Undangan' : 'Generator Token Daftar'}
                </p>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08] leading-snug">
                    {mode === 'rpg' ? 'Cetak Segel Masuk' : 'Terbitkan Token Baru'}
                </h2>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Cetak sandi undangan bersegel untuk disebarkan oleh Guild Leader kepada calon pengelana.'
                        : 'Kode pendaftaran otomatis dibuat dengan kuota dan masa berlaku sesuai kebutuhan.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div>
                        <label htmlFor="invite-label" className={inkLabelClass}>
                            {mode === 'rpg' ? 'Label Guild & Gelombang' : 'Keterangan Sekolah / Periode'}
                        </label>
                        <input
                            id="invite-label"
                            type="text"
                            required
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            placeholder="Misal: SMK Negeri 1 · Gelombang 1"
                            className={inkInputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="invite-role" className={inkLabelClass}>
                            {mode === 'rpg' ? 'Peran Tujuan Segel' : 'Role Pengguna'}
                        </label>
                        <select
                            id="invite-role"
                            value={targetRole}
                            onChange={(e) => setTargetRole(e.target.value as UserRoleValue)}
                            className={`${inkInputClass} cursor-pointer bg-[#EFE0C2]/40`}
                        >
                            {TARGET_ROLE_OPTIONS.map((opt) => (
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

                    <div className="grid grid-cols-2 items-end gap-3">
                        <div>
                            <label htmlFor="invite-guild" className={inkLabelClass}>
                                {mode === 'rpg' ? 'Guild (Opsional)' : 'Sekolah (Opsional)'}
                            </label>
                            <select
                                id="invite-guild"
                                value={guildId}
                                onChange={(e) => {
                                    setGuildId(e.target.value);
                                    setPeriodId('');
                                }}
                                className={`${inkInputClass} cursor-pointer bg-[#EFE0C2]/40`}
                            >
                                <option value="" className="bg-[#EFE0C2] text-[#1E0F08]">
                                    — Umum —
                                </option>
                                {guilds.map((g) => (
                                    <option
                                        key={g.id}
                                        value={g.id}
                                        className="bg-[#EFE0C2] text-[#1E0F08]"
                                    >
                                        {g.code}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="invite-period" className={inkLabelClass}>
                                Periode (Opsional)
                            </label>
                            <select
                                id="invite-period"
                                value={periodId}
                                onChange={(e) => setPeriodId(e.target.value)}
                                className={`${inkInputClass} cursor-pointer bg-[#EFE0C2]/40`}
                            >
                                <option value="" className="bg-[#EFE0C2] text-[#1E0F08]">
                                    — Bebas —
                                </option>
                                {matchingPeriods.map((p) => (
                                    <option
                                        key={p.id}
                                        value={p.id}
                                        className="bg-[#EFE0C2] text-[#1E0F08]"
                                    >
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 items-end gap-4">
                        <div>
                            <label htmlFor="invite-max-uses" className={inkLabelClass}>
                                Kuota
                            </label>
                            <input
                                id="invite-max-uses"
                                type="number"
                                min={1}
                                max={500}
                                required
                                value={maxUses}
                                onChange={(e) => setMaxUses(e.target.value)}
                                className={inkInputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="invite-expires" className={inkLabelClass}>
                                Kadaluarsa
                            </label>
                            <input
                                id="invite-expires"
                                type="date"
                                value={expiresAt}
                                onChange={(e) => setExpiresAt(e.target.value)}
                                className={inkInputClass}
                            />
                        </div>
                    </div>

                    <div className="pt-3 flex justify-center px-1">
                        <WoodButton
                            type="submit"
                            variant="secondary"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Mencetak...'
                                : mode === 'rpg'
                                  ? 'Terbitkan'
                                  : 'Buat Token'}
                        </WoodButton>
                    </div>
                </form>
            </div>

            <div className="mt-3 border-t border-[#6E4A2E]/25 pt-2 flex items-center justify-between text-[11px] italic text-[#6E4A2E]">
                <span>Segel Aktif: {activeCount}</span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em]">
                    Lembar Penerbit
                </span>
            </div>
        </div>
    );

    // ==================== RIGHT PAGE: ISSUED INVITE TOKENS LEDGER ====================
    const rightPage = (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Arsip Segel Bercap' : 'Daftar Token Aktif'}
                </p>
                <h3 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Segel Undangan' : 'Daftar Token Pendaftaran'}
                </h3>
                <p className="mt-1 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Ketuk sandi segel untuk menyalin dan menyerahkannya kepada utusan Guild.'
                        : 'Klik ikon salin untuk membagikan kode pendaftaran ke pembina atau siswa.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                {visibleTokens.length === 0 ? (
                    <div className="py-10 text-center">
                        <KeyRound className="mx-auto h-7 w-7 text-[#6E4A2E]/45" />
                        <p className="mt-2 italic text-sm text-[#6E4A2E]">
                            Belum ada segel Invite Token yang diterbitkan.
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-[#6E4A2E]/28">
                        {visibleTokens.map((token) => {
                            const statusText = !token.isActive
                                ? 'Dicabut'
                                : token.isExpired
                                  ? 'Kadaluarsa'
                                  : token.usedCount >= token.maxUses
                                    ? 'Penuh'
                                    : 'Aktif';
                            const isUsable = statusText === 'Aktif';

                            return (
                                <li key={token.id} className="py-2.5 first:pt-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(token)}
                                            title="Salin kode token"
                                            className="group inline-flex items-center gap-1.5 font-cinzel text-xs font-bold tracking-[0.12em] text-[#5B1A0B] hover:text-[#1E0F08] cursor-pointer"
                                        >
                                            <span>{token.code}</span>
                                            {copiedId === token.id ? (
                                                <Check className="h-3.5 w-3.5 text-[#1E5631]" />
                                            ) : (
                                                <Copy className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                                            )}
                                        </button>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <span
                                                className={`font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                                    isUsable
                                                        ? 'text-[#1E5631] border-[#1E5631]/55'
                                                        : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                                }`}
                                            >
                                                {statusText}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleToggle(token)}
                                                title={token.isActive ? 'Cabut token' : 'Aktifkan kembali'}
                                                className="p-0.5 text-[#5C3A24] hover:text-[#1E0F08] cursor-pointer"
                                            >
                                                <Power className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(token)}
                                                title="Hapus token"
                                                className="p-0.5 text-[#7A1E1E]/80 hover:text-[#7A1E1E] cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="mt-0.5 text-xs font-semibold text-[#2B170D] truncate">
                                        {token.label}
                                        {token.guildName ? ` · ${token.guildName}` : ''}
                                    </p>

                                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#6E4A2E]">
                                        <span className="font-cinzel text-[9.5px] uppercase tracking-[0.1em] text-[#7A351E]">
                                            {mode === 'rpg'
                                                ? token.targetRoleRpg
                                                : token.targetRoleNormal}
                                        </span>
                                        <span className="italic">
                                            Kuota {token.usedCount}/{token.maxUses} · s/d{' '}
                                            {token.expiresAt}
                                        </span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            <div className="mt-3 border-t border-[#6E4A2E]/25 pt-2 flex items-center justify-between text-[11px] italic text-[#6E4A2E]">
                <span>Total diterbitkan: {inviteTokens.length} token</span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em]">
                    Hal. {safePage + 1} / {totalPages}
                </span>
            </div>
        </div>
    );

    return (
        <div className="desk-paper-enter">
            <FantasyGrimoireBook
                leftPage={leftPage}
                rightPage={rightPage}
                canPrev={safePage > 0}
                canNext={safePage < totalPages - 1}
                onPrevPage={() => setPage((p) => Math.max(0, p - 1))}
                onNextPage={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                pageLabel={
                    totalPages > 1
                        ? `Hal. ${safePage + 1} / ${totalPages}`
                        : mode === 'rpg'
                          ? 'Kitab Invite Token'
                          : 'Token Pendaftaran'
                }
                spreadKey={`tokens-${safePage}`}
            />
        </div>
    );
}
