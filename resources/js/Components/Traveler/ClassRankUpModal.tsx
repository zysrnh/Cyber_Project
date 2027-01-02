import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, Check, Sparkles, X } from 'lucide-react';
import { playRankUpSampleSfx, primeRankUpAudio } from '@/lib/scrollSfx';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import { classCardSrc } from '@/lib/classCard';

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
    onClose: () => void;
    onStartNextSurvey?: () => void;
}

const RANK_ORDER: RankCode[] = ['C', 'B', 'A'];

function getUnlockedProjectTierLabel(rank: RankCode): string {
    if (rank === 'B') return 'Advance';
    if (rank === 'A' || rank === 'S') return 'Expert';
    return 'Basic';
}

function getLevelCapForRank(rank: RankCode): number {
    if (rank === 'B') return 10;
    if (rank === 'A') return 15;
    if (rank === 'S') return 25;
    return 5;
}

const RPG_SPARKS = [
    { left: '10%', top: '38%', dx: '-34px', dy: '-72px', delay: '0.05s' },
    { left: '20%', top: '66%', dx: '-24px', dy: '-54px', delay: '0.35s' },
    { left: '34%', top: '18%', dx: '-14px', dy: '-78px', delay: '0.2s' },
    { left: '52%', top: '12%', dx: '0px', dy: '-82px', delay: '0.12s' },
    { left: '68%', top: '22%', dx: '18px', dy: '-72px', delay: '0.45s' },
    { left: '84%', top: '36%', dx: '32px', dy: '-66px', delay: '0.08s' },
    { left: '88%', top: '62%', dx: '30px', dy: '-50px', delay: '0.52s' },
    { left: '64%', top: '80%', dx: '14px', dy: '-58px', delay: '0.3s' },
    { left: '36%', top: '82%', dx: '-14px', dy: '-56px', delay: '0.6s' },
    { left: '14%', top: '52%', dx: '-28px', dy: '-60px', delay: '0.7s' },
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
    onClose,
    onStartNextSurvey,
}: ClassRankUpModalProps) {
    const isEn = lang === 'en';
    const [phase, setPhase] = useState<'charging' | 'spinning' | 'flipped'>('charging');

    useEffect(() => {
        if (!open) {
            setPhase('charging');
            return;
        }

        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduced) {
            setPhase('flipped');
            return;
        }

        setPhase('charging');
        let stopped = false;
        let stopAudio: (() => void) | null = null;
        primeRankUpAudio();

        const flipTimer = window.setTimeout(() => {
            setPhase('spinning');
            void playRankUpSampleSfx().then((stop) => {
                if (stopped) stop?.();
                else stopAudio = stop;
            });
        }, 450);
        const revealTimer = window.setTimeout(() => {
            setPhase('flipped');
        }, 3050);

        return () => {
            stopped = true;
            stopAudio?.();
            window.clearTimeout(flipTimer);
            window.clearTimeout(revealTimer);
        };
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
    const unlockedCap = getLevelCapForRank(newRank);
    const visibleRanks: RankCode[] = newRank === 'S' ? ['C', 'B', 'A', 'S'] : RANK_ORDER;
    const prevIdx = visibleRanks.indexOf(previousRank);
    const newIdx = visibleRanks.indexOf(newRank);
    const previousCardSrc = classCardSrc(classSlug, previousRank);
    const newCardSrc = classCardSrc(classSlug, newRank);
    const isFlipped = phase === 'flipped';

    if (mode === 'normal') {
        return (
            <div
                role="dialog"
                aria-modal="true"
                aria-label={isEn ? 'Rank Promotion' : 'Naik Tingkat'}
                onClick={(e) => {
                    if (e.target === e.currentTarget) onClose();
                }}
                className="fixed inset-0 z-[120] flex items-center justify-center bg-[#060B16]/80 p-4 backdrop-blur-sm"
            >
                <div className="rankup-normal-pop relative w-full max-w-[460px] overflow-hidden rounded-2xl border border-[var(--nd-accent)]/50 bg-[var(--nd-surface)] p-6 text-[var(--nd-ink)] shadow-2xl">
                    {isFlipped && (
                        <div
                            aria-hidden="true"
                            className="rankup-impact-flash pointer-events-none absolute -inset-8 rounded-full bg-[var(--nd-accent)]/20 blur-2xl"
                        />
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={isEn ? 'Close' : 'Tutup'}
                        className="relative z-10 ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nd-border)] text-[var(--nd-muted)] transition-colors hover:bg-[var(--nd-soft)] hover:text-[var(--nd-ink)] cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    <div className="relative z-10 -mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--nd-accent)]">
                        <Award className="h-4 w-4" />
                        <span>
                            {isEn ? 'Rank Ascension Complete' : 'Kenaikan Class Berhasil'}
                        </span>
                    </div>

                    <h2 className="relative z-10 mt-2 text-2xl font-extrabold tracking-tight">
                        {isEn ? `Welcome to Rank ${newRank}!` : `Selamat Naik ke Rank ${newRank}!`}
                    </h2>
                    <p className="relative z-10 mt-1 text-xs leading-relaxed text-[var(--nd-muted)]">
                        {isEn
                            ? `${studentName}, your level cap has been expanded up to Lv. ${unlockedCap}.`
                            : `${studentName}, batas levelmu resmi terbuka hingga Lv. ${unlockedCap}.`}
                    </p>

                    <div className="relative z-10 mt-5 flex items-center justify-center gap-3">
                        <div className="flex min-w-0 flex-1 flex-col items-center rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3 py-3 text-center opacity-75">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-muted)]">
                                Rank {previousRank}
                            </span>
                            <p className="mt-0.5 truncate text-sm font-bold text-[var(--nd-ink)]">
                                {previousClassName}
                            </p>
                        </div>

                        <ArrowRight className="h-5 w-5 shrink-0 text-[var(--nd-accent)]" />

                        <div
                            className={`relative flex min-w-0 flex-1 flex-col items-center overflow-hidden rounded-xl border border-[var(--nd-accent)] bg-[var(--nd-sky)] px-3 py-3 text-center transition-all duration-500 ${
                                isFlipped ? 'scale-105 opacity-100 ring-2 ring-[var(--nd-accent)]/35' : 'scale-95 opacity-60'
                            }`}
                        >
                            {isFlipped && (
                                <div
                                    aria-hidden="true"
                                    className="rankup-shimmer-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-white/25 blur-sm"
                                />
                            )}
                            <span className="relative text-[10px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                                Rank {newRank}
                            </span>
                            <p className="relative mt-0.5 truncate text-sm font-extrabold text-[var(--nd-ink)]">
                                {newClassName}
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 mt-5 grid grid-cols-3 gap-2">
                        {visibleRanks.map((code, idx) => {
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

                    <div className="relative z-10 mt-4 rounded-xl border border-[var(--nd-border)] bg-[var(--nd-soft)] px-3.5 py-2.5 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--nd-accent)]">
                            {isEn ? 'Next Tier Unlocked' : 'Tahap Berikutnya Terbuka'}
                        </p>
                        <p className="text-xs text-[var(--nd-ink)]">
                            {isEn
                                ? `Max Level: Lv. ${unlockedCap} · Survey Tier: "${unlockedTier}"`
                                : `Batas Level Baru: Lv. ${unlockedCap} · Kuesioner Proyek: "${unlockedTier}"`}
                        </p>
                        <p className="text-[11px] text-[var(--nd-muted)]">{domainFocus}</p>
                    </div>

                    <div className="relative z-10 mt-5 flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-[var(--nd-border)] px-4 py-2 text-xs font-semibold text-[var(--nd-ink)] transition-colors hover:bg-[var(--nd-soft)] cursor-pointer"
                        >
                            {isEn ? 'Continue' : 'Lanjutkan'}
                        </button>
                        {onStartNextSurvey && (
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

    // RPG Mode — Tavern Ascension Ritual
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Class Ascension' : 'Naik Class'}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#080402]/88 p-4 backdrop-blur-[4px]"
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

                <div className="rankup-fade-up mb-3 flex items-center gap-2 font-cinzel text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2CA7E]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                        {isFlipped
                            ? isEn
                                ? 'Class Ascended!'
                                : 'Evolusi Class Berhasil!'
                            : isEn
                              ? 'Channeling EXP...'
                              : 'Menyalurkan EXP...'}
                    </span>
                    <Sparkles className="h-3.5 w-3.5" />
                </div>

                {/* 3D Flip Card Stage */}
                <div className="rankup-perspective relative flex h-[320px] w-[228px] items-center justify-center">
                    {isFlipped && (
                        <>
                            <div
                                aria-hidden="true"
                                className="rankup-impact-flash pointer-events-none absolute -inset-8 rounded-full bg-[#F2CA7E]/30 blur-2xl"
                            />
                            <div
                                aria-hidden="true"
                                className="rankup-burst-ring pointer-events-none absolute inset-1 rounded-2xl border-2 border-[#F4CF87]/85"
                            />
                            <div
                                aria-hidden="true"
                                className="rankup-burst-ring--delayed pointer-events-none absolute inset-1 rounded-2xl border border-[#E6B86A]/70"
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
                                    className="rankup-spark pointer-events-none absolute h-2 w-2 rounded-full bg-[#FDE4A3] shadow-[0_0_10px_#FDE4A3]"
                                />
                            ))}
                        </>
                    )}

                    <div
                        className={`rankup-card-inner h-full w-full ${
                            isFlipped ? 'is-flipped' : phase === 'spinning' ? 'is-spinning' : 'rankup-card-charging'
                        }`}
                    >
                        {/* Front: Previous Rank Card */}
                        <div className="rankup-card-face absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[6px] border-2 border-[#8D6841] bg-[#1D120B] p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.75)]">
                            <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A46B]">
                                Rank {previousRank}
                            </span>
                            <div className="flex flex-1 items-center justify-center py-2">
                                <img
                                    src={previousCardSrc}
                                    alt={previousClassName}
                                    draggable={false}
                                    className="max-h-[172px] w-auto object-contain opacity-90 drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
                                />
                            </div>
                            <div className="w-full border-t border-[#8D6841]/50 pt-2">
                                <p className="font-cinzel text-base font-bold uppercase tracking-[0.1em] text-[#E6D4B8]">
                                    {previousClassName}
                                </p>
                            </div>
                        </div>

                        {/* Back: Promoted Rank Card */}
                        <div className="rankup-card-face rankup-card-face--back absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[6px] border-2 border-[#F2CA7E] bg-[#26160C] p-3.5 shadow-[0_0_38px_rgba(242,202,126,0.45),0_22px_50px_rgba(0,0,0,0.9)]">
                            {isFlipped && (
                                <div
                                    aria-hidden="true"
                                    className="rankup-shimmer-sweep pointer-events-none absolute inset-y-0 z-10 w-1/2 bg-gradient-to-r from-transparent via-[#FFF4D6]/30 to-transparent"
                                />
                            )}
                            <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#F2CA7E]/80 bg-[#C6862C]/35 px-2.5 py-0.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFF1CF]">
                                Rank {newRank}
                            </span>
                            <div className="relative flex flex-1 items-center justify-center py-2">
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-3 rounded-full bg-[#F2CA7E]/25 blur-xl"
                                />
                                <img
                                    src={newCardSrc}
                                    alt={newClassName}
                                    draggable={false}
                                    className="relative max-h-[178px] w-auto object-contain drop-shadow-[0_0_20px_rgba(242,202,126,0.5)]"
                                />
                            </div>
                            <div className="w-full border-t border-[#F2CA7E]/65 pt-2">
                                <p className="font-cinzel text-lg font-bold uppercase tracking-[0.12em] text-[#FFF5D9]">
                                    {newClassName}
                                </p>
                                <p className="mt-0.5 text-[10px] font-medium text-[#E2C289]">
                                    {domainFocus}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Copy & Action */}
                <div
                    className={`mt-5 max-w-[400px] space-y-2 transition-all duration-500 ${
                        isFlipped ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 pointer-events-none'
                    }`}
                >
                    <h2 className="font-cinzel text-xl sm:text-2xl font-bold uppercase tracking-[0.08em] text-[#FFF3D6]">
                        {previousClassName} → {newClassName}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#E7D4B0]">
                        {isEn
                            ? `${studentName}, Level Cap expanded up to Lv. ${unlockedCap} & ${unlockedTier} Survey is unlocked!`
                            : `${studentName}, batas level terbuka sampai Lv. ${unlockedCap} & Survey Proyek ${unlockedTier} sudah kebuka!`}
                    </p>

                    <div className="flex items-center justify-center gap-2 pt-1 font-cinzel text-[10px] font-bold tracking-[0.14em]">
                        {visibleRanks.map((code, idx) => (
                            <span
                                key={code}
                                className={`rounded-[2px] border px-2.5 py-0.5 ${
                                    idx === newIdx
                                        ? 'border-[#F2CA7E] bg-[#C6862C]/40 text-[#FFF5D9]'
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
                            className="rounded-[3px] border border-[#8D6841]/80 bg-[#1B100A]/85 px-4 py-2 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E6D4B8] transition-colors hover:border-[#F2CA7E] hover:text-[#FFF3D6] cursor-pointer"
                        >
                            {isEn ? 'Continue' : 'Lanjutkan'}
                        </button>
                        {onStartNextSurvey && (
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
