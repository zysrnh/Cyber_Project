import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
    LandingMode,
    QuestNoticeItem,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

export interface QuestBoardPreviewProps {
    mode: LandingMode;
}

const RAIL_CLAMPS = [
    'left-[12%] sm:left-[21%] top-[-2px]',
    'right-[12%] sm:right-[21%] top-[-2px]',
    'left-[12%] sm:left-[21%] bottom-[-2px]',
    'right-[12%] sm:right-[21%] bottom-[-2px]',
] as const;

export function QuestBoardPreview({ mode }: QuestBoardPreviewProps) {
    const boardCopy = landingContent.features.questBoard;
    const notices = boardCopy.items;
    const [selectedId, setSelectedId] = useState<string>(notices[2]?.id ?? notices[0].id);

    const stageRef = useRef<HTMLDivElement | null>(null);
    const boardTiltRef = useRef<HTMLDivElement | null>(null);
    const settersRef = useRef<{
        rotX: (value: number) => void;
        rotY: (value: number) => void;
    } | null>(null);

    useEffect(() => {
        const tiltEl = boardTiltRef.current;
        if (!tiltEl) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const desktop = window.matchMedia('(min-width: 768px)').matches;
        const restRotY = !reduced && desktop ? -3.2 : 0;
        const restRotX = !reduced && desktop ? 1.4 : 0;

        gsap.set(tiltEl, {
            transformPerspective: 1200,
            rotationX: restRotX,
            rotationY: restRotY,
        });

        if (reduced) return;

        const opts = { duration: 0.45, ease: 'power3.out' };
        settersRef.current = {
            rotX: gsap.quickTo(tiltEl, 'rotationX', opts),
            rotY: gsap.quickTo(tiltEl, 'rotationY', opts),
        };

        return () => {
            settersRef.current = null;
            gsap.killTweensOf(tiltEl);
        };
    }, []);

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const setters = settersRef.current;
        const el = stageRef.current;
        if (!setters || !el) return;

        const rect = el.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;

        setters.rotX(-ny * 7 + 1.2);
        setters.rotY(nx * 8 - 2.4);
    };

    const handleMouseLeave = () => {
        const setters = settersRef.current;
        if (!setters) return;
        const desktop = window.matchMedia('(min-width: 768px)').matches;
        setters.rotX(desktop ? 1.4 : 0);
        setters.rotY(desktop ? -3.2 : 0);
    };

    const selectedNotice =
        notices.find((item) => item.id === selectedId) ?? notices[0];

    return (
        <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="landing-perspective w-full max-w-[660px] mx-auto space-y-3.5"
        >
            {/* Reference-inspired Stepped-Notch Mahogany & Brass Guild Quest Board */}
            <div
                ref={boardTiltRef}
                aria-label={pickText(boardCopy.boardTitle, mode)}
                className="landing-preserve-3d relative w-full rounded-[6px] bg-[#2D1A14] p-2.5 sm:p-4 shadow-[0_22px_48px_rgba(12,8,7,0.72)] border border-[#7A592C]/65"
            >
                {/* Stepped corner bevel trim & inner mahogany board */}
                <div
                    className="landing-preserve-3d relative rounded-[4px] border border-[#D8B165]/75 px-3 pt-8 pb-8 sm:px-5 sm:pt-10 sm:pb-10"
                    style={{
                        background:
                            'radial-gradient(ellipse 85% 75% at 50% 45%, #5A382D 0%, #442820 70%, #341D17 100%)',
                        boxShadow: 'inset 0 0 28px rgba(18, 9, 7, 0.72)',
                    }}
                >
                    {/* Inner fine brass piping matching stepped board trim */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[6px] rounded-[3px] border border-[#D8B165]/45"
                        style={{ transform: 'translateZ(6px)' }}
                    />

                    {/* Corner geometric notches matching reference frame */}
                    <BoardCornerNotch position="tl" />
                    <BoardCornerNotch position="tr" />
                    <BoardCornerNotch position="bl" />
                    <BoardCornerNotch position="br" />

                    {/* 4 Gold Ribbed Bracket Clamps (top & bottom wood rails) */}
                    {RAIL_CLAMPS.map((posClass, idx) => (
                        <BrassClamp key={idx} posClass={posClass} />
                    ))}

                    {/* Top & bottom engraved guild runes */}
                    <GuildRailRunes position="top" />
                    <GuildRailRunes position="bottom" />

                    {/* Pinned Quest Parchments */}
                    <div
                        className="relative z-20 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 landing-preserve-3d"
                        style={{ transform: 'translateZ(18px)' }}
                    >
                        {notices.map((notice) => (
                            <QuestParchmentButton
                                key={notice.id}
                                notice={notice}
                                mode={mode}
                                selected={notice.id === selectedNotice.id}
                                onSelect={() => setSelectedId(notice.id)}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Active Parchment Quest Briefing Strip */}
            <div
                aria-live="polite"
                className="rounded-[6px] border border-[#D8B165]/40 bg-[#2A1813]/92 px-4 py-3 shadow-[0_10px_24px_rgba(12,8,7,0.45)]"
            >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                        <span className="inline-block rounded-[3px] bg-[#872408] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FFF8F1]">
                            {pickText(selectedNotice.stamp, mode)}
                        </span>
                        <h3 className="font-cinzel text-sm font-semibold uppercase tracking-[0.06em] text-[#EED08B]">
                            {pickText(selectedNotice.title, mode)}
                        </h3>
                    </div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#F0B569]">
                        {pickText(selectedNotice.tag, mode)}
                    </span>
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#FFF8F1]">
                    {pickText(selectedNotice.summary, mode)}
                </p>
                <p className="mt-1.5 text-[11px] text-[var(--l-text-dim)]">
                    {pickText(boardCopy.hint, mode)}
                </p>
            </div>
        </div>
    );
}

function QuestParchmentButton({
    notice,
    mode,
    selected,
    onSelect,
}: {
    notice: QuestNoticeItem;
    mode: LandingMode;
    selected: boolean;
    onSelect: () => void;
}) {
    const title = pickText(notice.title, mode);
    const tag = pickText(notice.tag, mode);
    const stamp = pickText(notice.stamp, mode);

    return (
        <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            aria-label={`${title}, ${tag}`}
            style={{ transform: `rotate(${selected ? 0 : notice.tiltDeg}deg)` }}
            className={`group relative flex min-h-[108px] sm:min-h-[124px] flex-col justify-between rounded-[3px] p-2.5 sm:p-3 text-left transition-all duration-200 motion-reduce:transform-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D475] ${
                selected
                    ? 'bg-[#FAF0DB] ring-2 ring-[#D8B165] -translate-y-1 shadow-[0_12px_22px_rgba(12,6,5,0.68)]'
                    : 'bg-[#EAD9BC] hover:bg-[#F3E6CE] hover:-translate-y-0.5 shadow-[0_6px_14px_rgba(15,8,6,0.52)]'
            }`}
        >
            {/* Top Brass Pin + Active Seal Indicator */}
            <span
                aria-hidden="true"
                className={`absolute left-1/2 -top-1.5 h-3 w-3 -translate-x-1/2 rounded-full border shadow-sm transition-colors ${
                    selected
                        ? 'border-[#241814] bg-[#872408] ring-2 ring-[#F7D475]'
                        : 'border-[#5C411C] bg-[#D8B165]'
                }`}
            />

            {/* Header sketch motif & tag */}
            <div className="pt-1 space-y-1.5">
                <div className="flex items-start justify-between gap-1.5">
                    <QuestInkMotif motif={notice.motif} />
                    <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#7E2018]">
                        {tag}
                    </span>
                </div>

                {/* Parchment title & hand-inked ruled lines mimicking posted quests */}
                <p className="font-cinzel text-[11px] sm:text-xs font-bold uppercase tracking-[0.04em] text-[#241814] leading-snug">
                    {title}
                </p>
                <div aria-hidden="true" className="space-y-1 pt-0.5">
                    <span className="block h-[1.5px] w-full bg-[#241814]/20" />
                    <span className="block h-[1.5px] w-4/5 bg-[#241814]/15" />
                </div>
            </div>

            {/* Crimson Guild Seal Stamp (circular wax or urgent strip matching reference) */}
            <div className="mt-2 flex items-center justify-between gap-1">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#241814]/75">
                    {selected ? 'Dipilih' : 'Detail'}
                </span>
                {notice.urgent ? (
                    <span className="rounded-[2px] bg-[#872408] px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1]">
                        {stamp}
                    </span>
                ) : (
                    <span className="inline-flex h-5 items-center justify-center rounded-full border border-[#7E2018]/75 bg-[#872408]/12 px-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#7E2018]">
                        {stamp}
                    </span>
                )}
            </div>
        </button>
    );
}

function QuestInkMotif({ motif }: { motif: QuestNoticeItem['motif'] }) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-4 w-4 text-[#241814]/80 shrink-0"
        >
            {motif === 'scroll' && (
                <path
                    d="M5 4h11a3 3 0 0 1 3 3v11a2 2 0 0 1-2 2H7a3 3 0 0 1-3-3V4Zm3 4h8M8 12h6M8 16h4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />
            )}
            {motif === 'blade' && (
                <path
                    d="M19 4 9 14m-3 1 4 4m-5 1 2-2M5 4l5 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                />
            )}
            {motif === 'crest' && (
                <polygon
                    points="12,3 20,8 17,19 12,22 7,19 4,8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
            )}
            {motif === 'shield' && (
                <path
                    d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Zm0 4v10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
            )}
            {motif === 'seal' && (
                <>
                    <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <polygon points="12,8 15,12 12,16 9,12" fill="currentColor" />
                </>
            )}
            {motif === 'crown' && (
                <path
                    d="M3 17h18l-1.5-9-4.5 4-3-6-3 6-4.5-4L3 17Zm2 3h14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />
            )}
        </svg>
    );
}

function BrassClamp({ posClass }: { posClass: string }) {
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute z-30 flex gap-[2px] rounded-[2px] border border-[#5D4119] bg-gradient-to-b from-[#F0D18A] via-[#C89B4E] to-[#7D5B26] px-[3px] py-[2px] shadow-md ${posClass}`}
            style={{ transform: 'translateZ(28px)' }}
        >
            <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#3E2A14]/65" />
            <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#3E2A14]/65" />
            <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#3E2A14]/65" />
        </div>
    );
}

function GuildRailRunes({ position }: { position: 'top' | 'bottom' }) {
    return (
        <svg
            viewBox="0 0 180 14"
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 z-30 h-2.5 w-20 sm:w-28 -translate-x-1/2 text-[#D8B165]/80 ${
                position === 'top' ? 'top-2' : 'bottom-2'
            }`}
            style={{ transform: 'translateX(-50%) translateZ(26px)' }}
        >
            <path
                d="M12 2v10M24 2l6 5-6 5M40 2v10M40 2h8v5h-8M62 2l-4 5 4 5M76 2v10M86 7h8M104 2v10M116 2h8l-4 5 4 5h-8M138 2v10M150 2l6 10M166 2v10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function BoardCornerNotch({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
    const posClass = {
        tl: 'top-0 left-0',
        tr: 'top-0 right-0 rotate-90',
        br: 'bottom-0 right-0 rotate-180',
        bl: 'bottom-0 left-0 -rotate-90',
    }[position];

    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`pointer-events-none absolute z-30 h-5 w-5 text-[#D8B165] ${posClass}`}
            style={{ transform: 'translateZ(26px)' }}
        >
            <path
                d="M2 16 H8 V8 H16 V2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="miter"
            />
        </svg>
    );
}
