import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { playBookFlipSfx } from '@/lib/scrollSfx';

export interface GrimoireBookmarkTab {
    id: string;
    label: string;
    shortLabel?: string;
    icon?: React.ReactNode;
}

export interface FantasyGrimoireBookProps {
    leftPage: React.ReactNode;
    rightPage: React.ReactNode;
    pageLabel?: string;
    canPrev?: boolean;
    canNext?: boolean;
    onPrevPage?: () => void;
    onNextPage?: () => void;
    bookmarks?: GrimoireBookmarkTab[];
    activeBookmarkId?: string;
    onSelectBookmark?: (id: string) => void;
    className?: string;
    /** Optional unique key representing the current spread so ink reveal runs smoothly */
    spreadKey?: string | number;
}

type FlipDirection = 'next' | 'prev' | null;

const FLIP_SWAP_MS = 250;
const FLIP_TOTAL_MS = 580;

/** Pixel-measured coordinates of the 5 painted right-edge parchment tabs on gmt-book-cover.webp */
const BOOKMARK_TAB_SLOTS = [
    { left: '94.3%', width: '5.0%', top: '17.5%', height: '9.2%' },
    { left: '94.3%', width: '4.8%', top: '30.5%', height: '9.0%' },
    { left: '94.3%', width: '4.9%', top: '43.6%', height: '9.2%' },
    { left: '94.5%', width: '4.7%', top: '57.0%', height: '9.3%' },
    { left: '94.5%', width: '4.8%', top: '70.1%', height: '9.2%' },
] as const;

/**
 * Reusable 3D page-turning leather Grimoire built from the pixel-aligned GMT Par layers:
 * gmt-book-cover.webp (no ribbon) + gmt-book-left.webp + gmt-book-right.webp + gmt-page-leaf.webp.
 */
export function FantasyGrimoireBook({
    leftPage,
    rightPage,
    pageLabel,
    canPrev = false,
    canNext = false,
    onPrevPage,
    onNextPage,
    bookmarks = [],
    activeBookmarkId,
    onSelectBookmark,
    className = '',
    spreadKey,
}: FantasyGrimoireBookProps) {
    const [flipDir, setFlipDir] = useState<FlipDirection>(null);
    const swapTimerRef = useRef<number | null>(null);
    const endTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
            if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
        };
    }, []);

    const triggerFlip = useCallback(
        (dir: 'next' | 'prev', callback?: () => void) => {
            if (!callback) return;

            if (
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
                callback();
                return;
            }

            if (flipDir !== null) return;

            playBookFlipSfx();
            setFlipDir(dir);
            swapTimerRef.current = window.setTimeout(() => {
                callback();
            }, FLIP_SWAP_MS);

            endTimerRef.current = window.setTimeout(() => {
                setFlipDir(null);
            }, FLIP_TOTAL_MS);
        },
        [flipDir],
    );

    // Keyboard Left/Right arrow support for flipping pages
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable)
            ) {
                return;
            }
            if (event.key === 'ArrowLeft' && canPrev && onPrevPage) {
                event.preventDefault();
                triggerFlip('prev', onPrevPage);
            } else if (event.key === 'ArrowRight' && canNext && onNextPage) {
                event.preventDefault();
                triggerFlip('next', onNextPage);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [canPrev, canNext, onPrevPage, onNextPage, triggerFlip]);

    const handleBookmarkClick = (tabId: string) => {
        if (!onSelectBookmark || tabId === activeBookmarkId) return;
        const currentIdx = bookmarks.findIndex((b) => b.id === activeBookmarkId);
        const nextIdx = bookmarks.findIndex((b) => b.id === tabId);
        const dir: 'next' | 'prev' = nextIdx >= currentIdx ? 'next' : 'prev';
        triggerFlip(dir, () => onSelectBookmark(tabId));
    };

    const showPaging = Boolean(onPrevPage || onNextPage);

    return (
        <div className={`relative mx-auto w-full max-w-[980px] select-none ${className}`}>
            {/* Book + Flanking Wooden Prev/Next Buttons */}
            <div className="relative flex items-center justify-center gap-3 xl:gap-5">
                {/* LEFT WOODEN PAGE-TURN BUTTON (Desktop) */}
                {showPaging && (
                    <div className="hidden lg:flex flex-col items-center gap-1.5 shrink-0 z-30">
                        <WoodButton
                            variant="icon"
                            icon="prev"
                            aria-label="Halaman Sebelumnya"
                            aria-disabled={!canPrev || flipDir !== null}
                            onClick={() => {
                                if (canPrev && onPrevPage) triggerFlip('prev', onPrevPage);
                            }}
                        />
                        <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0]/80 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                            Prev
                        </span>
                    </div>
                )}

                {/* Book Stage: exact 1520:1091 aspect ratio on desktop, stacked fallback on mobile */}
                <div className="relative flex-1 min-w-0 lg:aspect-[1520/1091] drop-shadow-[0_22px_36px_rgba(6,3,2,0.88)]">
                    {/* LAYER 1: Leather cover with brass corners & 5 right bookmark tabs (NO red ribbon) */}
                    <img
                        src="/landing/dashboard/gmt-book-cover.webp"
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full object-fill"
                    />

                    {/* LAYER 2: Left & Right aged parchment page stacks */}
                    <img
                        src="/landing/dashboard/gmt-book-left.webp"
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full object-fill"
                    />
                    <img
                        src="/landing/dashboard/gmt-book-right.webp"
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full object-fill"
                    />

                    {/* Subtle center spine shading so both pages look organically bound */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none hidden lg:block absolute inset-y-[4%] left-[45.5%] w-[7.4%] z-[5]"
                        style={{
                            background:
                                'linear-gradient(to right, transparent 0%, rgba(46, 24, 12, 0.22) 44%, rgba(34, 16, 7, 0.34) 50%, rgba(46, 24, 12, 0.18) 58%, transparent 100%)',
                        }}
                    />

                    {/* Interactive Right-Edge Bookmarks positioned 1:1 on the exact measured paper tabs (no boxy borders) */}
                    {bookmarks.length > 0 && (
                        <div className="hidden lg:block">
                            {bookmarks.slice(0, 5).map((tab, slotIdx) => {
                                const slot = BOOKMARK_TAB_SLOTS[slotIdx];
                                if (!slot) return null;
                                const isActive = tab.id === activeBookmarkId;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => handleBookmarkClick(tab.id)}
                                        title={tab.label}
                                        aria-label={tab.label}
                                        aria-pressed={isActive}
                                        style={{
                                            left: slot.left,
                                            top: slot.top,
                                            width: slot.width,
                                            height: slot.height,
                                        }}
                                        className={`group absolute z-30 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus:outline-none ${
                                            isActive
                                                ? 'text-[#6B1B0C] scale-105'
                                                : 'text-[#4B2E19]/70 hover:text-[#231007] hover:scale-105'
                                        }`}
                                    >
                                        <span className="transition-transform group-hover:scale-110">
                                            {tab.icon}
                                        </span>
                                        {tab.shortLabel && (
                                            <span className="font-cinzel text-[7.5px] font-bold uppercase tracking-[0.04em] leading-none">
                                                {tab.shortLabel}
                                            </span>
                                        )}
                                        {isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="mt-0.5 h-1 w-4 rounded-full bg-[#6B1B0C]/85"
                                            />
                                        )}
                                        <span
                                            role="tooltip"
                                            className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-2.5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[3px] border border-[#D4A15A]/75 bg-[#1B110C]/95 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0] shadow-lg z-50"
                                        >
                                            {tab.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Mobile Bookmark Tab Strip (replaces right-edge book tabs hidden on < lg) */}
                    {bookmarks.length > 0 && (
                        <div className="lg:hidden mb-3 flex flex-wrap items-center justify-center gap-1.5">
                            {bookmarks.map((tab) => {
                                const isActive = tab.id === activeBookmarkId;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => handleBookmarkClick(tab.id)}
                                        aria-pressed={isActive}
                                        className={`tavern-frame-btn !min-h-[34px] !px-3 !text-[10px] ${
                                            isActive ? '!text-[#FFE8B0] brightness-115' : 'opacity-85'
                                        }`}
                                    >
                                        {tab.icon}
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Mobile parchment container fallback */}
                    <div
                        className="lg:hidden rounded-[4px] border-4 border-[#4A2B18] bg-[#E8D5B0] p-4 sm:p-7 text-[#2B170D] space-y-5 shadow-2xl overflow-x-clip"
                        style={{
                            backgroundImage:
                                'radial-gradient(ellipse at center, #F3E5C8 0%, #DFC698 100%)',
                        }}
                    >
                        <div key={`m-l-${spreadKey}`} className="grimoire-ink-reveal">
                            {leftPage}
                        </div>
                        <div className="h-[1px] w-full bg-[#6E4A2E]/35" />
                        <div key={`m-r-${spreadKey}`} className="grimoire-ink-reveal">
                            {rightPage}
                        </div>
                    </div>

                    {/* Desktop Two-Page Manuscript Content Overlay with generous safe margins clear of curled corners */}
                    <div className="hidden lg:block absolute inset-0 z-10 select-text">
                        {/* LEFT PAGE SAFE AREA (clear of bottom-left curled corner) */}
                        <div
                            key={`d-l-${spreadKey}`}
                            className="grimoire-ink-reveal manuscript-ink manuscript-scroll absolute left-[10.2%] top-[9.2%] w-[35.6%] h-[77.5%] overflow-y-auto pr-1.5 flex flex-col"
                        >
                            {leftPage}
                        </div>

                        {/* RIGHT PAGE SAFE AREA (clear of top-right & bottom-right curled corners) */}
                        <div
                            key={`d-r-${spreadKey}`}
                            className="grimoire-ink-reveal manuscript-ink manuscript-scroll absolute left-[52.8%] top-[9.2%] w-[35.4%] h-[77.5%] overflow-y-auto pr-1.5 flex flex-col"
                        >
                            {rightPage}
                        </div>
                    </div>

                    {/* LAYER 3: 3D Animated Turning Page Leaf pivoted on exact Spine X (49.13%) */}
                    {flipDir !== null && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none hidden lg:block absolute inset-0 z-40 overflow-visible"
                            style={{ perspective: '2200px' }}
                        >
                            <div
                                className={`absolute top-[3.3%] left-[49.13%] w-[45.8%] h-[92.7%] ${
                                    flipDir === 'next'
                                        ? 'grimoire-leaf-flip-next'
                                        : 'grimoire-leaf-flip-prev'
                                }`}
                            >
                                <img
                                    src="/landing/dashboard/gmt-page-leaf.webp"
                                    alt=""
                                    draggable={false}
                                    className="block h-full w-full object-fill"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT WOODEN PAGE-TURN BUTTON (Desktop) */}
                {showPaging && (
                    <div className="hidden lg:flex flex-col items-center gap-1.5 shrink-0 z-30">
                        <WoodButton
                            variant="icon"
                            icon="next"
                            aria-label="Halaman Berikutnya"
                            aria-disabled={!canNext || flipDir !== null}
                            onClick={() => {
                                if (canNext && onNextPage) triggerFlip('next', onNextPage);
                            }}
                        />
                        <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0]/80 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                            Next
                        </span>
                    </div>
                )}
            </div>

            {/* Clean Footer Bar underneath the book: Page indicator + Mobile Wooden Prev/Next */}
            {(showPaging || pageLabel) && (
                <div className="mt-3 flex items-center justify-center gap-4">
                    {showPaging && (
                        <div className="lg:hidden">
                            <WoodButton
                                variant="icon"
                                icon="prev"
                                iconSize="sm"
                                aria-label="Halaman Sebelumnya"
                                aria-disabled={!canPrev || flipDir !== null}
                                onClick={() => {
                                    if (canPrev && onPrevPage) triggerFlip('prev', onPrevPage);
                                }}
                            />
                        </div>
                    )}

                    {pageLabel && (
                        <div className="inline-flex items-center gap-2.5 rounded-[3px] border border-[#D4A15A]/45 bg-[#190F0A]/85 px-4 py-1 shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#D4A15A]" />
                            <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-[#F6E3B0]">
                                {pageLabel}
                            </span>
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#D4A15A]" />
                        </div>
                    )}

                    {showPaging && (
                        <div className="lg:hidden">
                            <WoodButton
                                variant="icon"
                                icon="next"
                                iconSize="sm"
                                aria-label="Halaman Berikutnya"
                                aria-disabled={!canNext || flipDir !== null}
                                onClick={() => {
                                    if (canNext && onNextPage) triggerFlip('next', onNextPage);
                                }}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
