import type { RefObject } from 'react';
import { useState } from 'react';
import {
    LandingLang,
    LandingMode,
    QuestNoticeItem,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

export const SHOW_PAPER_TEXT = true;

export interface QuestPaperConfig {
    id: string;
    step: string;
    src: string;
    x: number;
    y: number;
    width: number;
    rotate: number;
    zIndex: number;
    nailOffsetX?: number;
}

/**
 * Editable quest paper layout on the board ordered by actual CyberTavern app flow (01 -> 06).
 */
export const QUEST_PAPERS: QuestPaperConfig[] = [
    { id: 'class-seal', step: '01', src: '/landing/board/paper-1.webp', x: 20, y: 31, width: 17, rotate: -4, zIndex: 2, nailOffsetX: 0 },
    { id: 'main-project', step: '02', src: '/landing/board/paper-2.webp', x: 41, y: 27, width: 16, rotate: 2.5, zIndex: 3, nailOffsetX: 2 },
    { id: 'daily-quest', step: '03', src: '/landing/board/paper-3.webp', x: 62, y: 33, width: 18, rotate: -1.5, zIndex: 5, nailOffsetX: -2 },
    { id: 'training', step: '04', src: '/landing/board/paper-4.webp', x: 82, y: 29, width: 16, rotate: 4, zIndex: 3, nailOffsetX: 0 },
    { id: 'mentor-review', step: '05', src: '/landing/board/paper-5.webp', x: 29, y: 69, width: 18, rotate: 3, zIndex: 3, nailOffsetX: -1 },
    { id: 'boss-battle', step: '06', src: '/landing/board/paper-6.webp', x: 54, y: 72, width: 17, rotate: -3, zIndex: 2, nailOffsetX: 2 },
    // { id: 'slot-7', step: '07', src: '/landing/board/paper-7.webp', x: 75, y: 69, width: 16, rotate: 2, zIndex: 3, nailOffsetX: 0 },
    // { id: 'slot-8', step: '08', src: '/landing/board/paper-8.webp', x: 90, y: 68, width: 15, rotate: -2.5, zIndex: 2, nailOffsetX: 0 },
];

export interface QuestBoardPreviewProps {
    mode: LandingMode;
    lang?: LandingLang;
    entered?: boolean;
    boardLayerRef?: RefObject<HTMLDivElement | null>;
    frameLayerRef?: RefObject<HTMLDivElement | null>;
}

export function QuestBoardPreview({
    mode,
    lang = 'id',
    entered = true,
    boardLayerRef,
    frameLayerRef,
}: QuestBoardPreviewProps) {
    const boardCopy = landingContent.features.questBoard;
    const notices = boardCopy.items;
    const [selectedId, setSelectedId] = useState<string>(
        QUEST_PAPERS[2]?.id ?? QUEST_PAPERS[0].id
    );
    const [boardError, setBoardError] = useState(false);
    const [frameError, setFrameError] = useState(false);

    const resolveNotice = (paperId: string, index: number): QuestNoticeItem =>
        notices.find((item) => item.id === paperId) ?? notices[index % notices.length];

    const selectedPaperIndex = Math.max(
        0,
        QUEST_PAPERS.findIndex((item) => item.id === selectedId)
    );
    const selectedNotice = resolveNotice(selectedId, selectedPaperIndex);

    return (
        <div
            aria-label={pickText(boardCopy.boardTitle, mode, lang)}
            className="w-full md:w-[96vw] md:max-w-[1860px] mx-auto"
        >
            {/* Wide board assembly (~2.8:1 aspect ratio on desktop, simple grid over wall on mobile) */}
            <div className="relative w-full md:aspect-[2.8/1]">
                <div
                    ref={boardLayerRef}
                    className="relative w-full md:absolute md:inset-0 will-change-transform"
                >
                    {/* 3-slice horizontal wooden plank board (overscanned under frame opening) */}
                    {!boardError && (
                        <div className="features-board-wood hidden md:flex pointer-events-none absolute inset-[2.2%] overflow-hidden items-stretch">
                            {/* Left cap (22% of source width, scaled uniformly to opening height) */}
                            <div
                                className="h-full shrink-0"
                                style={{
                                    aspectRatio: '422 / 823',
                                    backgroundImage: "url('/landing/board/board.webp')",
                                    backgroundPosition: '0% 50%',
                                    backgroundSize: '454.545% 100%',
                                    backgroundRepeat: 'no-repeat',
                                }}
                            />
                            {/* Middle stretched horizontal planks with 24px feathered seam mask */}
                            <div
                                className="relative z-[1] h-full flex-1 -mx-[24px]"
                                style={{
                                    backgroundImage: "url('/landing/board/board.webp')",
                                    backgroundPosition: '50% 50%',
                                    backgroundSize: '178.571% 100%',
                                    backgroundRepeat: 'no-repeat',
                                    WebkitMaskImage:
                                        'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)',
                                    maskImage:
                                        'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)',
                                }}
                            />
                            {/* Right cap (22% of source width, scaled uniformly to opening height) */}
                            <div
                                className="h-full shrink-0"
                                style={{
                                    aspectRatio: '422 / 823',
                                    backgroundImage: "url('/landing/board/board.webp')",
                                    backgroundPosition: '100% 50%',
                                    backgroundSize: '454.545% 100%',
                                    backgroundRepeat: 'no-repeat',
                                }}
                            />
                            <img
                                src="/landing/board/board.webp"
                                alt=""
                                loading="lazy"
                                decoding="async"
                                onError={() => setBoardError(true)}
                                className="sr-only"
                            />
                        </div>
                    )}

                    {/* Mobile: vertical wooden quest board with rotated plank + 9-slice frame */}
                    <div className="relative z-10 md:hidden space-y-4">
                        <header className="text-center px-1">
                            <h2
                                className="font-cinzel font-semibold uppercase text-[#FFF8F1] tracking-[0.06em] leading-tight"
                                style={{ fontSize: 'clamp(22px, 6vw, 30px)' }}
                            >
                                {pickText(landingContent.features.heading, mode, lang)}
                            </h2>
                        </header>

                        <div className="relative overflow-hidden rounded-xl bg-[#2B170E] p-6 sm:p-7 shadow-[0_18px_36px_rgba(8,4,2,0.85)]">
                            {/* Rotated wooden plank board background for portrait mobile */}
                            {!boardError && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-[10px] overflow-hidden rounded-lg"
                                >
                                    <div
                                        className="absolute left-1/2 top-1/2 h-[145%] w-[185%] -translate-x-1/2 -translate-y-1/2 -rotate-90 bg-cover bg-center"
                                        style={{
                                            backgroundImage: "url('/landing/board/board.webp')",
                                        }}
                                    />
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            background:
                                                'radial-gradient(ellipse 80% 75% at 50% 45%, rgba(20,10,6,0.08) 0%, rgba(12,6,4,0.42) 100%)',
                                        }}
                                    />
                                </div>
                            )}

                            {/* 9-slice wooden frame scaled for mobile portrait */}
                            {!frameError && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-20 box-border"
                                    style={{
                                        borderStyle: 'solid',
                                        borderColor: 'transparent',
                                        borderWidth: '22px 24px',
                                        borderImageSource: "url('/landing/board/frame.webp')",
                                        borderImageSlice: '185 220 185 220',
                                        borderImageRepeat: 'stretch',
                                        filter: 'drop-shadow(0 12px 20px rgba(8, 4, 2, 0.8))',
                                    }}
                                />
                            )}

                            <div className="relative z-10 space-y-3.5">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                                    {QUEST_PAPERS.map((paper, idx) => {
                                        const notice = resolveNotice(paper.id, idx);
                                        return (
                                            <QuestPaperButton
                                                key={paper.id}
                                                paper={paper}
                                                notice={notice}
                                                mode={mode}
                                                lang={lang}
                                                index={idx}
                                                entered={entered}
                                                selected={paper.id === selectedId}
                                                positioned={false}
                                                onSelect={() => setSelectedId(paper.id)}
                                            />
                                        );
                                    })}
                                </div>

                                {/* Selected quest detail card */}
                                <div
                                    key={selectedNotice.id}
                                    aria-live="polite"
                                    className="scene-fade-in rounded-lg border border-[#C59B5F]/45 bg-gradient-to-b from-[#2A150D]/95 to-[#1A0D08]/95 p-3.5 shadow-[0_8px_20px_rgba(8,4,2,0.7),inset_0_1px_0_rgba(247,212,117,0.18)]"
                                >
                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.15em] text-[#F0B569] mb-1.5">
                                        {pickText(selectedNotice.tag, mode, lang)}
                                    </p>
                                    <h3 className="font-cinzel text-[14px] font-bold uppercase tracking-[0.06em] text-[#FFF8F1] mb-1">
                                        {pickText(selectedNotice.title, mode, lang)}
                                    </h3>
                                    <p className="text-[12.5px] leading-relaxed text-[#F3E3C3]/85">
                                        {pickText(selectedNotice.summary, mode, lang)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Desktop: papers loosely spread across the wide board from QUEST_PAPERS config */}
                    <div className="hidden md:block relative z-10 h-full w-full">
                        {QUEST_PAPERS.map((paper, idx) => {
                            const notice = resolveNotice(paper.id, idx);
                            return (
                                <QuestPaperButton
                                    key={paper.id}
                                    paper={paper}
                                    notice={notice}
                                    mode={mode}
                                    lang={lang}
                                    index={idx}
                                    entered={entered}
                                    selected={paper.id === selectedId}
                                    positioned
                                    onSelect={() => setSelectedId(paper.id)}
                                />
                            );
                        })}
                    </div>
                </div>

                {/* 9-slice wooden frame with 4 iron corner plates (only top/bottom beams stretch) */}
                {!frameError && (
                    <div
                        ref={frameLayerRef}
                        aria-hidden="true"
                        className="features-board-frame hidden md:block pointer-events-none absolute inset-0 z-20 will-change-transform box-border"
                        style={{
                            borderStyle: 'solid',
                            borderColor: 'transparent',
                            borderWidth: 'clamp(64px, 5.2vw, 96px) clamp(76px, 6.2vw, 114px)',
                            borderImageSource: "url('/landing/board/frame.webp')",
                            borderImageSlice: '185 220 185 220',
                            borderImageRepeat: 'stretch',
                            filter: 'drop-shadow(0 22px 34px rgba(8, 4, 2, 0.88)) drop-shadow(0 6px 12px rgba(8, 4, 2, 0.65))',
                        }}
                    >
                        <img
                            src="/landing/board/frame.webp"
                            alt=""
                            loading="lazy"
                            decoding="async"
                            onError={() => setFrameError(true)}
                            className="sr-only"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

function QuestPaperButton({
    paper,
    notice,
    mode,
    lang = 'id',
    index,
    entered,
    selected,
    positioned,
    onSelect,
}: {
    paper: QuestPaperConfig;
    notice: QuestNoticeItem;
    mode: LandingMode;
    lang?: LandingLang;
    index: number;
    entered: boolean;
    selected: boolean;
    positioned: boolean;
    onSelect: () => void;
}) {
    const title = pickText(notice.title, mode, lang);
    const tag = pickText(notice.tag, mode, lang);
    const stamp = pickText(notice.stamp, mode, lang);
    const summary = pickText(notice.summary, mode, lang);
    const enterDelayMs = 220 + index * 110;
    const enterRotate = (index % 2 === 0 ? -1 : 1) * 6;

    return (
        <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            aria-label={`${title}, ${tag}`}
            style={
                positioned
                    ? {
                          left: `${paper.x}%`,
                          top: `${paper.y}%`,
                          width: `${paper.width}%`,
                          zIndex: selected ? 40 : paper.zIndex,
                          transform: `translate(-50%, -50%) rotate(${selected ? 0 : paper.rotate}deg)`,
                          containerType: 'inline-size',
                      }
                    : {
                          transform: `rotate(${selected ? 0 : Number((paper.rotate * 0.45).toFixed(2))}deg)`,
                          containerType: 'inline-size',
                      }
            }
            className={`group ${
                positioned ? 'absolute' : 'relative w-full'
            } aspect-[720/493] text-left transition-[transform,filter] duration-200 motion-reduce:transition-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7D475] rounded-[4px] hover:z-30 ${
                selected ? 'quest-paper-active -translate-y-1' : 'hover:-translate-y-1'
            }`}
        >
            <div
                className="relative h-full w-full transition-[transform,filter] duration-200 group-hover:scale-[1.03]"
                style={{
                    transform: selected ? 'scale(1.04)' : undefined,
                    filter: selected
                        ? 'drop-shadow(0 14px 24px rgba(10, 5, 3, 0.72)) drop-shadow(0 0 14px rgba(247, 212, 117, 0.48))'
                        : 'drop-shadow(0 8px 14px rgba(12, 6, 4, 0.58))',
                }}
            >
                <div
                    className={`relative h-full w-full transition-[transform,opacity] ${
                        entered
                            ? 'duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                            : 'duration-200 ease-out'
                    } motion-reduce:transition-none will-change-transform`}
                    style={{
                        opacity: entered ? 1 : 0,
                        transform: entered
                            ? 'translate3d(0px, 0px, 0px) scale(1) rotate(0deg)'
                            : `translate3d(0px, -26px, 0px) scale(1.08) rotate(${enterRotate}deg)`,
                        transitionDelay: entered ? `${enterDelayMs}ms` : '0ms',
                    }}
                >
                    <img
                        src={paper.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="quest-paper-img h-full w-full object-contain select-none pointer-events-none"
                    />

                    {/* Top Brass / Crimson Nail Head */}
                    <span
                        aria-hidden="true"
                        style={{
                            left: `calc(50% + ${paper.nailOffsetX ?? 0}px)`,
                        }}
                        className={`absolute top-[4%] h-3 w-3 -translate-x-1/2 rounded-full border shadow-sm transition-colors ${
                            selected
                                ? 'border-[#241814] bg-[#872408] ring-2 ring-[#F7D475]'
                                : 'border-[#5C411C] bg-[#D8B165]'
                        }`}
                    />

                    {SHOW_PAPER_TEXT || !positioned ? (
                        <div className="absolute inset-x-[13%] inset-y-[15%] flex flex-col justify-between gap-[1.5cqw] text-[#241814] overflow-hidden">
                            <div className="flex items-center justify-between gap-[2cqw]">
                                <div className="flex items-center gap-[1.6cqw] min-w-0">
                                    <QuestInkMotif motif={notice.motif} />
                                    <span className="font-cinzel text-[4.8cqw] md:text-[3.4cqw] font-extrabold tracking-[0.12em] text-[#7A2A14]">
                                        {paper.step}
                                    </span>
                                </div>
                                <span className="shrink-0 border border-[#7A2A14]/65 px-[1.8cqw] py-[0.4cqw] font-cinzel text-[3.8cqw] md:text-[2.6cqw] font-bold uppercase tracking-[0.12em] text-[#7A2A14] -rotate-2">
                                    {stamp}
                                </span>
                            </div>

                            <div className="space-y-[1.2cqw]">
                                <p className="font-cinzel text-[6.6cqw] md:text-[4.5cqw] font-bold uppercase tracking-[0.04em] text-[#241814] leading-[1.12] line-clamp-2">
                                    {title}
                                </p>
                                <p className="font-sans text-[4.4cqw] md:text-[3cqw] font-medium leading-[1.32] text-[#3B2518]/90 line-clamp-3">
                                    {summary}
                                </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-[#5B341A]/25 pt-[1cqw]">
                                <span className="font-cinzel text-[3.8cqw] md:text-[2.6cqw] font-bold uppercase tracking-[0.1em] text-[#5B341A]">
                                    {tag}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <span className="sr-only">
                            {title} — {tag} ({stamp}): {summary}
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
}

function QuestInkMotif({ motif }: { motif: QuestNoticeItem['motif'] }) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-[6cqw] w-[6cqw] text-[#241814]/80 shrink-0"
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
