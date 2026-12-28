import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Building2, CalendarDays, Power, Trash2 } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { WoodButton } from '@/Components/Landing/WoodButton';
import type { UiMode } from '@/types/auth';

export interface GuildItem {
    id: number;
    name: string;
    code: string;
    city: string;
    isActive: boolean;
    periodsCount: number;
}

export type DurationType = '1_month' | '3_months' | '6_months' | 'custom';

export interface PklPeriodItem {
    id: number;
    guildId: number;
    guildName: string;
    guildCode: string;
    name: string;
    durationType: DurationType;
    startDate: string;
    endDate: string;
    isActive: boolean;
}

interface GuildScrollPanelProps {
    mode: UiMode;
    guilds: GuildItem[];
    pklPeriods: PklPeriodItem[];
}

const DURATION_LABELS: Record<DurationType, string> = {
    '1_month': '1 Bulan',
    '3_months': '3 Bulan',
    '6_months': '6 Bulan',
    custom: 'Custom',
};

function addMonthsIso(startIso: string, months: number): string {
    if (!startIso) return '';
    const d = new Date(`${startIso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return '';
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
}

export function GuildScrollPanel({ mode, guilds, pklPeriods }: GuildScrollPanelProps) {
    // Guild form state
    const [guildName, setGuildName] = useState('');
    const [guildCode, setGuildCode] = useState('');
    const [guildCity, setGuildCity] = useState('');
    const [submittingGuild, setSubmittingGuild] = useState(false);

    // Period form state
    const [periodGuildId, setPeriodGuildId] = useState<string>(() =>
        guilds[0] ? String(guilds[0].id) : '',
    );
    const [periodName, setPeriodName] = useState('');
    const [durationType, setDurationType] = useState<DurationType>('3_months');
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [endDate, setEndDate] = useState(() =>
        addMonthsIso(new Date().toISOString().slice(0, 10), 3),
    );
    const [submittingPeriod, setSubmittingPeriod] = useState(false);

    const handleDurationChange = (next: DurationType) => {
        setDurationType(next);
        if (next === '1_month') setEndDate(addMonthsIso(startDate, 1));
        else if (next === '3_months') setEndDate(addMonthsIso(startDate, 3));
        else if (next === '6_months') setEndDate(addMonthsIso(startDate, 6));
    };

    const handleStartDateChange = (nextStart: string) => {
        setStartDate(nextStart);
        if (durationType === '1_month') setEndDate(addMonthsIso(nextStart, 1));
        else if (durationType === '3_months') setEndDate(addMonthsIso(nextStart, 3));
        else if (durationType === '6_months') setEndDate(addMonthsIso(nextStart, 6));
    };

    const submitGuild = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingGuild(true);
        router.post(
            '/admin/guilds',
            { name: guildName, code: guildCode, city: guildCity },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setGuildName('');
                    setGuildCode('');
                    setGuildCity('');
                },
                onFinish: () => setSubmittingGuild(false),
            },
        );
    };

    const submitPeriod = (e: React.FormEvent) => {
        e.preventDefault();
        const gid = periodGuildId || (guilds[0] ? String(guilds[0].id) : '');
        if (!gid) return;
        setSubmittingPeriod(true);
        router.post(
            '/admin/periods',
            {
                guild_id: Number(gid),
                name: periodName,
                duration_type: durationType,
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setPeriodName(''),
                onFinish: () => setSubmittingPeriod(false),
            },
        );
    };

    const [mobilePane, setMobilePane] = useState<'guilds' | 'periods'>('guilds');
    const inkInput =
        'w-full bg-transparent border-0 border-b border-[#6E4A2E]/60 px-0.5 py-1.5 text-sm text-[#1E0F08] placeholder:text-[#7E5D43]/75 placeholder:italic focus:border-[#7A2A16] focus:outline-none';
    const inkLabel =
        'block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#6E4A2E] mb-0.5';

    return (
        <div className="space-y-3 lg:space-y-0">
            {/* Mobile single-scroll switcher */}
            <div className="lg:hidden grid grid-cols-2 gap-1.5 rounded-xl border border-[#C59B5F]/35 bg-[#150C08]/85 p-1 backdrop-blur-md">
                <button
                    type="button"
                    onClick={() => setMobilePane('guilds')}
                    className={`rounded-lg py-2 px-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        mobilePane === 'guilds'
                            ? 'bg-gradient-to-b from-[#6B3219] to-[#4A1F0F] text-[#FFE8B0] border border-[#D9A85A]/60'
                            : 'text-[#F3E3C3]/75 border border-transparent'
                    }`}
                >
                    {mode === 'rpg' ? 'Guild Mitra' : 'Sekolah'}
                </button>
                <button
                    type="button"
                    onClick={() => setMobilePane('periods')}
                    className={`rounded-lg py-2 px-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        mobilePane === 'periods'
                            ? 'bg-gradient-to-b from-[#6B3219] to-[#4A1F0F] text-[#FFE8B0] border border-[#D9A85A]/60'
                            : 'text-[#F3E3C3]/75 border border-transparent'
                    }`}
                >
                    {mode === 'rpg' ? 'Musim PKL' : 'Periode PKL'}
                </button>
            </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-8 items-start">
            {/* LEFT SCROLL: GUILD / SEKOLAH MITRA */}
            <div className={mobilePane === 'guilds' ? 'block' : 'hidden lg:block'}>
            <FantasyScrollPanel delayMs={40}>
                <div className="flex items-center gap-2 text-[#7A351E]">
                    <Building2 className="h-4 w-4 shrink-0" />
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em]">
                        {mode === 'rpg' ? 'Piagam Aliansi Guild' : 'Master Sekolah Mitra'}
                    </p>
                </div>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Daftar Guild Mitra' : 'Daftar Sekolah'}
                </h2>
                <p className="mt-0.5 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Daftarkan panji sekolah sekutu tempat lahirnya para Traveler muda.'
                        : 'Tambahkan sekolah mitra PKL dan kelola status aktif masing-masing.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                <form onSubmit={submitGuild} className="space-y-2.5">
                    <div>
                        <label htmlFor="guild-name" className={inkLabel}>
                            {mode === 'rpg' ? 'Nama Guild (Sekolah)' : 'Nama Sekolah'}
                        </label>
                        <input
                            id="guild-name"
                            type="text"
                            required
                            value={guildName}
                            onChange={(e) => setGuildName(e.target.value)}
                            placeholder="Misal: SMK Negeri 4 Bandung"
                            className={inkInput}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3 sm:gap-4">
                        <div>
                            <label htmlFor="guild-code" className={inkLabel}>
                                Kode Unik
                            </label>
                            <input
                                id="guild-code"
                                type="text"
                                required
                                value={guildCode}
                                onChange={(e) => setGuildCode(e.target.value.toUpperCase())}
                                placeholder="SMKN4-BDG"
                                className={`${inkInput} uppercase`}
                            />
                        </div>
                        <div>
                            <label htmlFor="guild-city" className={inkLabel}>
                                Kota / Wilayah
                            </label>
                            <input
                                id="guild-city"
                                type="text"
                                required
                                value={guildCity}
                                onChange={(e) => setGuildCity(e.target.value)}
                                placeholder="Bandung"
                                className={inkInput}
                            />
                        </div>
                    </div>

                    <div className="pt-2.5 flex justify-center">
                        <WoodButton type="submit" variant="secondary" disabled={submittingGuild}>
                            {submittingGuild
                                ? 'Mengesahkan...'
                                : mode === 'rpg'
                                  ? 'Sahkan Guild'
                                  : 'Daftarkan'}
                        </WoodButton>
                    </div>
                </form>

                <div className="my-4 h-[1px] w-full bg-[#6E4A2E]/35" />

                <div className="max-h-[250px] overflow-y-auto manuscript-scroll pr-1">
                    {guilds.length === 0 ? (
                        <p className="py-5 text-center italic text-sm text-[#6E4A2E]">
                            Belum ada Guild terdaftar.
                        </p>
                    ) : (
                        <ul className="divide-y divide-[#6E4A2E]/25">
                            {guilds.map((guild) => (
                                <li key={guild.id} className="py-2.5 first:pt-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-cinzel text-xs font-bold text-[#1E0F08] truncate">
                                            {guild.name}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span
                                                className={`font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                                    guild.isActive
                                                        ? 'text-[#1E5631] border-[#1E5631]/55'
                                                        : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                                }`}
                                            >
                                                {guild.isActive ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/guilds/${guild.id}/toggle`,
                                                        {},
                                                        { preserveScroll: true, preserveState: true },
                                                    )
                                                }
                                                title="Toggle status"
                                                className="p-0.5 text-[#5C3A24] hover:text-[#1E0F08] cursor-pointer"
                                            >
                                                <Power className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            `Hapus Guild ${guild.name} beserta periodenya?`,
                                                        )
                                                    ) {
                                                        router.delete(`/admin/guilds/${guild.id}`, {
                                                            preserveScroll: true,
                                                            preserveState: true,
                                                        });
                                                    }
                                                }}
                                                title="Hapus Guild"
                                                className="p-0.5 text-[#7A1E1E]/80 hover:text-[#7A1E1E] cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#6E4A2E]">
                                        <span className="font-cinzel text-[10px] tracking-[0.1em] text-[#7A351E]">
                                            {guild.code} · {guild.city}
                                        </span>
                                        <span className="italic">{guild.periodsCount} periode</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </FantasyScrollPanel>
            </div>

            {/* RIGHT SCROLL: KONTRAK PERIODE PKL */}
            <div className={mobilePane === 'periods' ? 'block' : 'hidden lg:block'}>
            <FantasyScrollPanel delayMs={150}>
                <div className="flex items-center gap-2 text-[#7A351E]">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em]">
                        {mode === 'rpg' ? 'Sumpah Musim Ekspedisi' : 'Jadwal Periode PKL'}
                    </p>
                </div>
                <h2 className="mt-1 font-cinzel text-lg xl:text-xl font-bold uppercase tracking-[0.06em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Musim Petualangan' : 'Periode PKL'}
                </h2>
                <p className="mt-0.5 text-xs italic text-[#5C3A24]">
                    {mode === 'rpg'
                        ? 'Tetapkan panjang musim pengembaraan (1, 3, 6 bulan atau khusus) bagi setiap Guild.'
                        : 'Tentukan durasi kontrak (1, 3, 6 bulan atau custom) untuk tiap sekolah.'}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                <form onSubmit={submitPeriod} className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3 sm:gap-4">
                        <div>
                            <label htmlFor="period-guild" className={inkLabel}>
                                Pilih Guild
                            </label>
                            <select
                                id="period-guild"
                                required
                                value={periodGuildId || (guilds[0] ? String(guilds[0].id) : '')}
                                onChange={(e) => setPeriodGuildId(e.target.value)}
                                className={`${inkInput} cursor-pointer bg-[#EFE0C2]/40`}
                            >
                                {guilds.length === 0 ? (
                                    <option value="">Daftarkan Guild dulu</option>
                                ) : (
                                    guilds.map((g) => (
                                        <option
                                            key={g.id}
                                            value={g.id}
                                            className="bg-[#EFE0C2] text-[#1E0F08]"
                                        >
                                            {g.code} — {g.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="period-name" className={inkLabel}>
                                Nama Gelombang
                            </label>
                            <input
                                id="period-name"
                                type="text"
                                required
                                value={periodName}
                                onChange={(e) => setPeriodName(e.target.value)}
                                placeholder="Gelombang 2 — 2026"
                                className={inkInput}
                            />
                        </div>
                    </div>

                    <div>
                        <span className={inkLabel}>Durasi Kontrak</span>
                        <div className="flex flex-wrap gap-3 pt-0.5">
                            {(['1_month', '3_months', '6_months', 'custom'] as const).map((dur) => (
                                <button
                                    key={dur}
                                    type="button"
                                    onClick={() => handleDurationChange(dur)}
                                    className={`font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] pb-0.5 border-b-2 cursor-pointer transition-colors ${
                                        durationType === dur
                                            ? 'border-[#7A2A16] text-[#5B1A0B]'
                                            : 'border-transparent text-[#6E4A2E]/80 hover:text-[#1E0F08]'
                                    }`}
                                >
                                    {DURATION_LABELS[dur]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3 sm:gap-4">
                        <div>
                            <label htmlFor="period-start" className={inkLabel}>
                                Mulai
                            </label>
                            <input
                                id="period-start"
                                type="date"
                                required
                                value={startDate}
                                onChange={(e) => handleStartDateChange(e.target.value)}
                                className={inkInput}
                            />
                        </div>
                        <div>
                            <label htmlFor="period-end" className={inkLabel}>
                                Selesai
                            </label>
                            <input
                                id="period-end"
                                type="date"
                                required
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setDurationType('custom');
                                }}
                                className={inkInput}
                            />
                        </div>
                    </div>

                    <div className="pt-2.5 flex justify-center">
                        <WoodButton
                            type="submit"
                            variant="secondary"
                            disabled={submittingPeriod || guilds.length === 0}
                        >
                            {submittingPeriod
                                ? 'Mencatat...'
                                : mode === 'rpg'
                                  ? 'Tetapkan Musim'
                                  : 'Catat Periode'}
                        </WoodButton>
                    </div>
                </form>

                <div className="my-4 h-[1px] w-full bg-[#6E4A2E]/35" />

                <div className="max-h-[250px] overflow-y-auto manuscript-scroll pr-1">
                    {pklPeriods.length === 0 ? (
                        <p className="py-5 text-center italic text-sm text-[#6E4A2E]">
                            Belum ada kontrak periode PKL.
                        </p>
                    ) : (
                        <ul className="divide-y divide-[#6E4A2E]/25">
                            {pklPeriods.map((period) => (
                                <li key={period.id} className="py-2.5 first:pt-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-cinzel text-xs font-bold text-[#1E0F08] truncate">
                                            {period.name}
                                        </span>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span
                                                className={`font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] border-b ${
                                                    period.isActive
                                                        ? 'text-[#1E5631] border-[#1E5631]/55'
                                                        : 'text-[#7A1E1E] border-[#7A1E1E]/55'
                                                }`}
                                            >
                                                {period.isActive ? 'Aktif' : 'Selesai'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/periods/${period.id}/toggle`,
                                                        {},
                                                        { preserveScroll: true, preserveState: true },
                                                    )
                                                }
                                                title="Toggle status periode"
                                                className="p-0.5 text-[#5C3A24] hover:text-[#1E0F08] cursor-pointer"
                                            >
                                                <Power className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            `Hapus periode "${period.name}"?`,
                                                        )
                                                    ) {
                                                        router.delete(`/admin/periods/${period.id}`, {
                                                            preserveScroll: true,
                                                            preserveState: true,
                                                        });
                                                    }
                                                }}
                                                title="Hapus periode"
                                                className="p-0.5 text-[#7A1E1E]/80 hover:text-[#7A1E1E] cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#6E4A2E]">
                                        <span className="font-cinzel text-[10px] text-[#7A351E]">
                                            {period.guildCode} · {DURATION_LABELS[period.durationType]}
                                        </span>
                                        <span className="italic">
                                            {period.startDate} – {period.endDate}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </FantasyScrollPanel>
            </div>
        </div>
        </div>
    );
}
