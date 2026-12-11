import type { RefObject } from 'react';
import { useState } from 'react';
import {
    LandingMode,
    QuestNoticeItem,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

export interface QuestBoardPreviewProps {
    mode: LandingMode;
    boardLayerRef?: RefObject<HTMLDivElement | null>;
    frameLayerRef?: RefObject<HTMLDivElement | null>;
}

export function QuestBoardPreview({
    mode,
    boardLayerRef,
    frameLayerRef,
}: QuestBoardPreviewProps) {
    const boardCopy = landingContent.features.questBoard;
    const notices = boardCopy.items;
    const [selectedId, setSelectedId] = useState<string>(notices[2]?.id ?? notices[0].id);
    const [boardError, setBoardError] = useState(false);
    const [frameError, setFrameError] = useState(false);

    const selectedNotice =
        notices.find((item) => item.id === selectedId) ?? notices[0];

    return (
        <div
            aria-label={pickText(boardCopy.boardTitle, mode)}
            className="w-full md:w-[94%] max-w-[1220px] mx-auto space-y-3"
        >
            {/* Board assembly: wooden plank back + 6 pinned notes in empty center + iron-plated frame on top */}
            <div className="relative w-full md:aspect-[3061/1312]">
                <div
                    ref={boardLayerRef}
                    className="relative w-full md:absolute md:inset-0 will-change-transform"
                >
                    {!boardError && (
                        <div className="hidden md:block pointer-events-none absolute inset-[2.2%] overflow-hidden">
                            <img
                                src="/landing/board/board.webp"
                                alt=""
                                loading="lazy"
                                decoding="async"
                                onError={() => setBoardError(true)}
                                className="h-full w-full object-cover scale-[1.04] select-none"
                            />
                        </div>
                    )}

                    {/* Pinned Quest Parchments (mobile: simple grid over wall; desktop: centered inside board) */}
                    <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 md:h-full md:content-center md:px-[16.5%] md:py-[10.5%]">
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

                {!frameError && (
                    <div
                        ref={frameLayerRef}
                        aria-hidden="true"
                        className="hidden md:block pointer-events-none absolute inset-0 z-20 will-change-transform"
                        style={{
                            filter: 'drop-shadow(0 22px 34px rgba(8, 4, 2, 0.88)) drop-shadow(0 6px 12px rgba(8, 4, 2, 0.65))',
                        }}
                    >
                        <img
                            src="/landing/board/frame.webp"
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => setFrameError(true)}
                            className="h-full w-full object-fill select-none"
                        />
                    </div>
                )}
            </div>

            {/* Active Parchment Quest Briefing Strip */}
            <div
                aria-live="polite"
                className="max-w-[780px] mx-auto rounded-[6px] border border-[#D8B165]/40 bg-[#2A1813]/92 px-4 py-2.5 shadow-[0_10px_24px_rgba(12,8,7,0.45)]"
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
                <p className="mt-1 text-[11px] text-[var(--l-text-dim)]">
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
