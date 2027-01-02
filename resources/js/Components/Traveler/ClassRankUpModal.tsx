import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, Check, Sparkles, X } from 'lucide-react';
import { playRankUpSfx } from '@/lib/scrollSfx';
import type { LandingLang } from '@/Pages/Landing/landingContent';

export type RankCode = 'C' | 'B' | 'A' | 'S';

export interface ClassRankUpModalProps {
    open: boolean;
    mode: 'rpg' | 'normal';
    lang: LandingLang;
    previousRank: RankCode;
    newRank: RankCode;
    previousClassName: string;
    newClassName: string;
    classSlug: string;
    domainFocus: string;
    studentName: string;
    isPreview?: boolean;
    onClose: () => void;
    onStartNextSurvey?: () => void;
}

const RANK_ORDER: RankCode[] = ['C', 'B', 'A', 'S'];

function getUnlockedProjectTierLabel(rank: RankCode): string {
    if (rank === 'B') return 'Advance';
    if (rank === 'A' || rank === 'S') return 'Expert';
    return 'Basic';
}

const RPG_SPARKS = [
    { left: '16%', top: '34%', dx: '-26px', dy: '-58px', delay: '0.1s' },
    { left: '26%', top: '62%', dx: '-18px', dy: '-44px', delay: '0.45s' },
    { left: '50%', top: '18%', dx: '0px', dy: '-64px', delay: '0.25s' },
    { left: '72%', top: '30%', dx: '24px', dy: '-54px', delay: '0.05s' },
    { left: '84%', top: '58%', dx: '28px', dy: '-42px', delay: '0.55s' },
    { left: '62%', top: '76%', dx: '12px', dy: '-50px', delay: '0.35s' },
    { left: '38%', top: '78%', dx: '-12px', dy: '-52px', delay: '0.65s' },
];

export function ClassRankUpModal({
    open,
    mode,
    lang,
    previousRank,
    newRank,
    previousClassName,
    newClassName,
    classSlug,
    domainFocus,
    studentName,
    isPreview = false,
    onClose,
    onStartNextSurvey,
}: ClassRankUpModalProps) {
    const isEn = lang === 'en';
    const [flipped, setFlipped] = useState(false);
    const [showBurst, setShowBurst] = useState(false);

    useEffect(() => {
        if (!open) {
            setFlipped(false);
            setShowBurst(false);
            return;
        }

        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduced) {
            setFlipped(true);
            setShowBurst(false);
            return;
        }

        const flipTimer = window.setTimeout(() => {
            setFlipped(true);
            setShowBurst(true);
            playRankUpSfx(mode);
        }, 420);

        return () => window.clearTimeout(flipTimer);
    }, [open, mode]);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    const unlockedTier = getUnlockedProjectTierLabel(newRank);
    const prevIdx = RANK_ORDER.indexOf(previousRank);
    const newIdx = RANK_ORDER.indexOf(newRank);
    const characterSrc = `/landing/cards/character-${classSlug}.webp`;

    if (mode === 'normal') {
        return (
            <div
                role="dialog"
                aria-modal="true"
                aria-label={isEn ? 'Rank Promotion' : 'Kenaikan Tingkat'}
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
                className="fixed inset-0 z-[120] flex items-center justify-center bg-[#060B16]/75 p-4 backdrop-blur-sm"
            >
                <div className="rankup-normal-pop relative w-full max-w-[440px] rounded-2xl border border-[var(--nd-border)] bg-[var(--nd-surface)] p-6 text-[var(--nd-ink)] shadow-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={isEn ? 'Close' : 'Tutup'}
                        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nd-border)] text-[var(--nd-muted)] transition-colors hover:bg-[var(--nd-soft)] hover:text-[var(--nd-ink)] cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                        <Award className="h-4 w-4" />
                        <span>
                            {isPreview
                                ? isEn
                                    ? 'Simulation Preview'
                                    : 'Simulasi Kenaikan'
                                : isEn
                                  ? 'Promotion Unlocked'
                                  : 'Kenaikan Tingkat'}
                        </span>
                    </div>

                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                        {isEn ? `Welcome to Rank ${newRank}!` : `Selamat Naik ke Rank ${newRank}!`}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--nd-muted)]">
                        {isEn
                            ? `${studentName}, your progression track has advanced to the next stage.`
                            : `${studentName}, jalur kompetensimu resmi naik ke tahap berikutnya.`}
                    </p>

                    {/* 3D Flip Badge Transition */}
                    <div className="mt-5 flex items-center justify-center gap-4">
                        <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-3 text-center opacity-80">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-muted)]">
                                Rank {previousRank}
                            </span>
                            <p className="mt-0.5 truncate text-sm font-bold text-[var(--nd-ink)]">
                                {previousClassName}
                            </p>
                        </div>

                        <ArrowRight className="h-5 w-5 shrink-0 text-[var(--nd-accent)]" />

                        <div
                            className={`flex min-w-0 flex-1 flex-col items-center rounded-xl border border-[var(--nd-accent)] bg-[var(--nd-sky)] px-3 py-3 text-center transition-all duration-500 ${
                                flipped ? 'scale-105 opacity-100' : 'scale-95 opacity-60'
                            }`}
                        >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                Rank {newRank}
                            </span>
                            <p className="mt-0.5 truncate text-sm font-extrabold text-[var(--nd-ink)]">
                                {newClassName}
                            </p>
                        </div>
                    </div>

                    {/* Flat step progression */}
                    <div className="mt-5 grid grid-cols-4 gap-2">
                        {RANK_ORDER.map((code, idx) => {
                            const isCurrent = idx === newIdx;
                            const isPassed = idx < newIdx;
                            return (
                                <div
                                    key={code}
                                    className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-bold transition-all duration-500 ${
                                        isCurrent
                                            ? 'border-[var(--nd-accent)] bg-[var(--nd-accent)] text-white'
                                            : isPassed
                                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                              : 'border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-muted)]'
                                    }`}
                                >
                                    {isPassed && <Check className="h-3 w-3" />}
                                    <span>{code}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-4 rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3.5 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                            {isEn ? 'Next Survey Unlocked' : 'Kuesioner Berikutnya Terbuka'}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--nd-ink)]">
                            {isEn
                                ? `Project tier "${unlockedTier}" is now available in your dashboard.`
                                : `Pilihan proyek tingkat "${unlockedTier}" sekarang sudah bisa dipilih di Ringkasan.`}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--nd-muted)]">{domainFocus}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-[var(--nd-border)] px-4 py-2 text-xs font-semibold text-[var(--nd-ink)] transition-colors hover:bg-[var(--nd-soft)] cursor-pointer"
                        >
                            {isPreview
                                ? isEn
                                    ? 'Close Preview'
                                    : 'Tutup Simulasi'
                                : isEn
                                  ? 'Later'
                                  : 'Nanti Saja'}
                        </button>
                        {onStartNextSurvey && !isPreview && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onStartNextSurvey();
                                }}
                                className="rounded-lg bg-[var(--nd-accent)] px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer"
                            >
                                {isEn ? `Open ${unlockedTier} Survey` : `Survey Proyek ${unlockedTier}`}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // RPG Mode — Tavern Ascension Card Flip Ritual
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Class Ascension' : 'Naik Class'}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#090503]/85 p-4 backdrop-blur-[3px]"
        >
            <div className="relative flex w-full max-w-[460px] flex-col items-center text-center">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={isEn ? 'Close' : 'Tutup'}
                    className="absolute right-0 top-0 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#C6862C]/55 bg-[#1C1009]/90 text-[#E7C68B] transition-colors hover:bg-[#2F1A0E] hover:text-[#FFF3D6] cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>

                <div className="rankup-fade-up mb-3 flex items-center gap-2 font-cinzel text-[11px] font-bold uppercase tracking-[0.22em] text-[#E6B86A]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                        {isPreview
                            ? isEn
                                ? 'Ascension Simulation'
                                : 'Simulasi Naik Class'
                            : isEn
                              ? 'Class Ascension'
                              : 'Evolusi Class'}
                    </span>
                    <Sparkles className="h-3.5 w-3.5" />
                </div>

                {/* 3D Flip Card Stage */}
                <div className="rankup-perspective relative flex h-[310px] w-[220px] items-center justify-center">
                    {showBurst && (
                        <>
                            <div
                                aria-hidden="true"
                                className="rankup-burst-ring pointer-events-none absolute inset-2 rounded-2xl border-2 border-[#E6B86A]/75"
                            />
                            {RPG_SPARKS.map((sp, i) => (
                                <span
                                    key={i}
                                    aria-hidden="true"
                                    style={
                                        {
                                            left: sp.left,
                                            top: sp.top,
                                            animationDelay: sp.delay,
                                            '--spark-dx': sp.dx,
                                            '--spark-dy': sp.dy,
                                        } as React.CSSProperties
                                    }
                                    className="rankup-spark pointer-events-none absolute h-2 w-2 rounded-full bg-[#F6D68B] shadow-[0_0_8px_#F6D68B]"
                                />
                            ))}
                        </>
                    )}

                    <div className={`rankup-card-inner h-full w-full ${flipped ? 'is-flipped' : ''}`}>
                        {/* Front: Previous Rank Card */}
                        <div className="rankup-card-face absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[6px] border-2 border-[#8D6841] bg-[#1D120B] p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.7)]">
                            <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A46B]">
                                Rank {previousRank}
                            </span>
                            <div className="flex flex-1 items-center justify-center py-2">
                                <img
                                    src={characterSrc}
                                    alt={previousClassName}
                                    draggable={false}
                                    className="max-h-[168px] w-auto object-contain opacity-90 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
                                />
                            </div>
                            <div className="w-full border-t border-[#8D6841]/50 pt-2">
                                <p className="font-cinzel text-base font-bold uppercase tracking-[0.1em] text-[#E6D4B8]">
                                    {previousClassName}
                                </p>
                            </div>
                        </div>

                        {/* Back: New Promoted Rank Card */}
                        <div className="rankup-card-face rankup-card-face--back absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[6px] border-2 border-[#E6B86A] bg-[#24150C] p-3.5 shadow-[0_0_32px_rgba(230,184,106,0.35),0_20px_48px_rgba(0,0,0,0.85)]">
                            <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#E6B86A]/70 bg-[#C6862C]/25 px-2.5 py-0.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#FCE3A6]">
                                Rank {newRank}
                            </span>
                            <div className="relative flex flex-1 items-center justify-center py-2">
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-4 rounded-full bg-[#E6B86A]/18 blur-xl"
                                />
                                <img
                                    src={characterSrc}
                                    alt={newClassName}
                                    draggable={false}
                                    className="relative max-h-[172px] w-auto object-contain drop-shadow-[0_0_16px_rgba(230,184,106,0.38)]"
                                />
                            </div>
                            <div className="w-full border-t border-[#E6B86A]/60 pt-2">
                                <p className="font-cinzel text-lg font-bold uppercase tracking-[0.12em] text-[#FFF1CF]">
                                    {newClassName}
                                </p>
                                <p className="mt-0.5 text-[10px] font-medium text-[#D8B67A]">
                                    {domainFocus}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Copy & Action */}
                <div className="rankup-fade-up mt-4 max-w-[380px] space-y-2" style={{ animationDelay: '220ms' }}>
                    <h2 className="font-cinzel text-xl sm:text-2xl font-bold uppercase tracking-[0.08em] text-[#FFF1CF]">
                        {previousClassName} → {newClassName}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#E2CDA6]/90">
                        {isEn
                            ? `${studentName}, your ${unlockedTier} Main Quest survey is now unlocked in your Adventurer Room.`
                            : `${studentName}, Survey Main Quest tingkat ${unlockedTier} sekarang sudah terbuka di Kamar Petualang.`}
                    </p>

                    <div className="flex items-center justify-center gap-2 pt-1 font-cinzel text-[10px] font-bold tracking-[0.14em]">
                        {RANK_ORDER.map((code, idx) => (
                            <span
                                key={code}
                                className={`rounded-[2px] border px-2 py-0.5 ${
                                    idx === newIdx
                                        ? 'border-[#E6B86A] bg-[#C6862C]/35 text-[#FFF3D6]'
                                        : idx <= prevIdx
                                          ? 'border-[#8D6841]/60 bg-[#5A3418]/30 text-[#C9A46B]'
                                          : 'border-[#6E4728]/35 text-[#7F6243]'
                                }`}
                            >
                                {code}
                            </span>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-[3px] border border-[#8D6841]/75 bg-[#1B100A]/85 px-4 py-2 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E6D4B8] transition-colors hover:border-[#E6B86A] hover:text-[#FFF3D6] cursor-pointer"
                        >
                            {isPreview
                                ? isEn
                                    ? 'Close Simulation'
                                    : 'Tutup Simulasi'
                                : isEn
                                  ? 'Continue'
                                  : 'Lanjutkan'}
                        </button>
                        {onStartNextSurvey && !isPreview && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onStartNextSurvey();
                                }}
                                className="tavern-frame-btn !min-h-[36px] !px-4 !text-[10.5px]"
                            >
                                <span>
                                    {isEn ? `Start ${unlockedTier} Survey` : `Survey ${unlockedTier} →`}
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
