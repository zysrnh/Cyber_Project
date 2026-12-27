import type React from 'react';
import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useForm } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Dices,
    LogOut,
    Moon,
    Sparkles,
    Sun,
    Swords,
} from 'lucide-react';
import { PanelVisual } from '@/Components/Auth/PanelVisual';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import type { DivisionKey } from '@/data/divisionNpcs';
import '@/Layouts/NormalDashboardShell.css';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { OnboardingClassLineItem } from '@/Pages/Traveler/Onboarding';

interface NormalOnboardingViewProps {
    userName: string;
    guildName: string | null;
    periodName: string | null;
    classLines: OnboardingClassLineItem[];
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    onLogout: () => void;
}

const DIVISIONS: Array<{
    key: DivisionKey;
    visualId: 'npc-prog' | 'npc-dkv' | 'npc-dm';
    titleId: string;
    titleEn: string;
    subId: string;
    subEn: string;
}> = [
    {
        key: 'programmer',
        visualId: 'npc-prog',
        titleId: 'Programmer',
        titleEn: 'Programmer',
        subId: 'Web fullstack, frontend, backend, DevOps & keamanan sistem.',
        subEn: 'Fullstack web, frontend, backend, DevOps & security.',
    },
    {
        key: 'dkv',
        visualId: 'npc-dkv',
        titleId: 'Desain Komunikasi Visual',
        titleEn: 'Visual Design (DKV)',
        subId: 'UI/UX design, branding, ilustrasi digital & aset visual.',
        subEn: 'UI/UX design, branding, digital illustration & visual assets.',
    },
    {
        key: 'digital_marketer',
        visualId: 'npc-dm',
        titleId: 'Digital Marketing',
        titleEn: 'Digital Marketing',
        subId: 'Copywriting, kampanye media sosial, SEO & analitik audiens.',
        subEn: 'Copywriting, social campaigns, SEO & audience analytics.',
    },
];

export function NormalOnboardingView({
    userName,
    guildName,
    periodName,
    classLines,
    lang,
    onChangeLang,
    onToggleMode,
    onLogout,
}: NormalOnboardingViewProps) {
    const [dark, toggleDark] = useIndonesiaNormalDark();
    const isEn = lang === 'en';
    const [selectedDivision, setSelectedDivision] = useState<DivisionKey>('programmer');
    const [selectedClassId, setSelectedClassId] = useState<number | null>(() => {
        const first = classLines.find((c) => c.division === 'programmer');
        return first?.id ?? classLines[0]?.id ?? null;
    });

    const form = useForm<{ division: string; rpg_class_line_id: number | '' }>({
        division: '',
        rpg_class_line_id: '',
    });

    const divisionClasses = useMemo(
        () => classLines.filter((c) => c.division === selectedDivision),
        [classLines, selectedDivision],
    );

    const activeClass = useMemo(
        () =>
            divisionClasses.find((c) => c.id === selectedClassId) ??
            divisionClasses[0] ??
            null,
        [divisionClasses, selectedClassId],
    );

    const handleSelectDivision = (div: DivisionKey) => {
        setSelectedDivision(div);
        const first = classLines.find((c) => c.division === div);
        setSelectedClassId(first?.id ?? null);
    };

    const handleRandomPick = () => {
        if (divisionClasses.length <= 1) return;
        const pool = divisionClasses.filter((c) => c.id !== activeClass?.id);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) setSelectedClassId(pick.id);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeClass || form.processing) return;
        form.transform(() => ({
            division: selectedDivision,
            rpg_class_line_id: activeClass.id,
        }));
        form.post('/traveler/onboarding');
    };

    const handleToggleDark = (event: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => toggleDark());
            },
            850,
            'circle',
            reducedMotion,
        );
    };

    return (
        <div className="nd-root" data-theme={dark ? 'dark' : 'light'}>
            <div className="nd-body">
                {/* CyberLabs Ambient Background */}
                <div className="nd-bg-stage" style={{ inset: 0 }} aria-hidden="true">
                    <div className="nd-bg-dots" />
                    <div className="nd-bg-glow nd-bg-glow--tr" />
                    <div className="nd-bg-glow nd-bg-glow--bl" />
                    <svg
                        className="nd-bg-svg"
                        viewBox="0 0 1440 900"
                        preserveAspectRatio="xMidYMid slice"
                        fill="none"
                    >
                        <path
                            d="M-80 180 C 260 40, 620 260, 1020 110 C 1220 35, 1360 95, 1520 190"
                            stroke="currentColor"
                            strokeOpacity="0.28"
                            strokeWidth="1.4"
                            strokeDasharray="6 8"
                        />
                        <g className="nd-bg-orbit-tr">
                            <circle
                                cx="1290"
                                cy="145"
                                r="126"
                                stroke="currentColor"
                                strokeOpacity="0.24"
                                strokeDasharray="4 7"
                            />
                            <ellipse
                                cx="1290"
                                cy="145"
                                rx="158"
                                ry="56"
                                transform="rotate(-24 1290 145)"
                                stroke="currentColor"
                                strokeOpacity="0.3"
                                strokeWidth="1.3"
                            />
                        </g>
                        <path
                            className="nd-bg-float"
                            d="M1140 236 L1145 251 L1160 256 L1145 261 L1140 276 L1135 261 L1120 256 L1135 251 Z"
                            fill="currentColor"
                            fillOpacity="0.38"
                        />
                    </svg>
                </div>

                {/* Topbar */}
                <header className="nd-topbar">
                    <div className="nd-topbar-left">
                        <BrandLogo variant="normal" theme={dark ? 'dark' : 'light'} size="sm" />
                        <div className="min-w-0">
                            <h1 className="nd-page-title">
                                {isEn ? 'Internship Onboarding' : 'Penempatan Divisi PKL'}
                            </h1>
                            {(guildName || periodName) && (
                                <p className="text-[11px] text-[var(--nd-muted)] truncate">
                                    {[guildName, periodName].filter(Boolean).join(' · ')}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="nd-topbar-right">
                        <div
                            role="group"
                            aria-label={isEn ? 'Language' : 'Bahasa'}
                            className="nd-lang-switch"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    aria-pressed={lang === code}
                                    onClick={() => onChangeLang(code)}
                                >
                                    {code.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleToggleDark}
                            className="nd-icon-btn"
                            aria-label={dark ? 'Light mode' : 'Dark mode'}
                        >
                            {dark ? <Sun size={16} /> : <Moon size={16} />}
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="nd-icon-btn"
                            title={isEn ? 'Switch to RPG Mode' : 'Mode RPG'}
                            aria-label={isEn ? 'Switch to RPG Mode' : 'Mode RPG'}
                        >
                            <Swords size={16} />
                        </button>

                        <button
                            type="button"
                            onClick={onLogout}
                            className="nd-btn-ghost"
                            title={isEn ? 'Sign Out' : 'Keluar'}
                        >
                            <LogOut size={14} />
                            <span className="hidden sm:inline">{isEn ? 'Sign Out' : 'Keluar'}</span>
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <main className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-8 py-8 space-y-6 nd-tab-enter">
                    <section className="nd-hero-banner">
                        <div className="nd-hero-banner-content">
                            <span className="nd-hero-kicker">
                                {isEn ? 'STEP 1 OF 1 · PLACEMENT' : 'LANGKAH AWAL · PENEMPATAN'}
                            </span>
                            <h2>
                                {isEn
                                    ? `Welcome, ${userName.split(' ')[0]}! Choose your division.`
                                    : `Selamat datang, ${userName.split(' ')[0]}! Pilih divisimu.`}
                            </h2>
                            <p>
                                {isEn
                                    ? 'Select your internship division and specialization track before entering your workspace.'
                                    : 'Tentukan divisi dan jalur keahlian PKL yang ingin kamu tekuni sebelum masuk ke dashboard.'}
                            </p>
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
                            </g>
                            <path
                                className="nd-hero-star"
                                d="M70 40 L76 64 L100 70 L76 76 L70 100 L64 76 L40 70 L64 64 Z"
                                fill="#F9FCFF"
                            />
                        </svg>
                    </section>

                    {/* 1. Division Picker */}
                    <section className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--nd-muted)]">
                            {isEn ? '1. Select Division' : '1. Pilih Divisi'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {DIVISIONS.map((div) => {
                                const active = selectedDivision === div.key;
                                return (
                                    <button
                                        key={div.key}
                                        type="button"
                                        onClick={() => handleSelectDivision(div.key)}
                                        className={`nd-card text-left cursor-pointer transition-all flex flex-col gap-3 ${
                                            active
                                                ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)] ring-2 ring-[var(--nd-accent)]/20'
                                                : 'hover:-translate-y-0.5'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="h-14 w-14 rounded-xl bg-[var(--nd-banner-bg)] p-1.5 flex items-center justify-center shrink-0">
                                                <PanelVisual id={div.visualId} />
                                            </div>
                                            {active && (
                                                <span className="nd-badge nd-badge--active gap-1">
                                                    <CheckCircle2 size={12} />
                                                    {isEn ? 'Selected' : 'Dipilih'}
                                                </span>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-base font-extrabold text-[var(--nd-ink)]">
                                                {isEn ? div.titleEn : div.titleId}
                                            </h4>
                                            <p className="text-xs text-[var(--nd-muted)] mt-1 leading-relaxed">
                                                {isEn ? div.subEn : div.subId}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    {/* 2. Class Line / Specialization Track */}
                    <section className="nd-card space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="nd-card-title">
                                    {isEn
                                        ? '2. Select Competency Track'
                                        : '2. Pilih Jalur Kompetensi'}
                                </h3>
                                <p className="nd-card-sub">
                                    {isEn
                                        ? 'Pick a focus track or let the system recommend one.'
                                        : 'Pilih jalur fokus yang sesuai atau gunakan pilihan acak.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleRandomPick}
                                className="nd-btn-ghost"
                            >
                                <Dices size={14} />
                                {isEn ? 'Randomize' : 'Pilih Acak'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {divisionClasses.map((cls) => {
                                const isSelected = activeClass?.id === cls.id;
                                return (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() => setSelectedClassId(cls.id)}
                                        className={`text-left rounded-xl border p-4 transition-all cursor-pointer space-y-1.5 ${
                                            isSelected
                                                ? 'border-[var(--nd-accent)] bg-[var(--nd-sky)]'
                                                : 'border-[var(--nd-border)] bg-[var(--nd-soft)] hover:border-[var(--nd-border-strong)]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                                {cls.domainFocus}
                                            </span>
                                            {isSelected && (
                                                <Sparkles
                                                    size={14}
                                                    className="text-[var(--nd-accent)]"
                                                />
                                            )}
                                        </div>
                                        <p className="text-sm font-extrabold text-[var(--nd-ink)]">
                                            {cls.rankCName}
                                        </p>
                                        <p className="text-[11px] font-semibold text-[var(--nd-subtle)]">
                                            {cls.rankCName} → {cls.rankBName} → {cls.rankAName} →{' '}
                                            {cls.rankSName}
                                        </p>
                                        <p className="text-xs text-[var(--nd-muted)] leading-relaxed">
                                            {cls.descriptionNormal}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="pt-3 border-t border-[var(--nd-border)] flex flex-wrap items-center justify-between gap-3"
                        >
                            <p className="text-xs text-[var(--nd-muted)]">
                                {activeClass ? (
                                    <>
                                        {isEn ? 'Selected track:' : 'Jalur terpilih:'}{' '}
                                        <strong className="text-[var(--nd-ink)]">
                                            {activeClass.rankCName}
                                        </strong>
                                    </>
                                ) : null}
                            </p>
                            <button
                                type="submit"
                                disabled={!activeClass || form.processing}
                                className="nd-btn-primary"
                            >
                                {form.processing
                                    ? isEn
                                        ? 'Saving...'
                                        : 'Menyimpan...'
                                    : isEn
                                      ? 'Confirm & Enter Dashboard'
                                      : 'Konfirmasi & Masuk Dashboard'}
                                <ArrowRight size={15} />
                            </button>
                        </form>
                    </section>
                </main>
            </div>
        </div>
    );
}
