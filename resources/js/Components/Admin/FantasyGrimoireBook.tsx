import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface GrimoireBookmarkTab {
    id: string;
    label: string;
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

    const triggerFlip = (dir: 'next' | 'prev', callback?: () => void) => {
        if (!callback) return;

        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            callback();
            return;
        }

        if (flipDir !== null) return;

        setFlipDir(dir);
        swapTimerRef.current = window.setTimeout(() => {
            callback();
        }, FLIP_SWAP_MS);

        endTimerRef.current = window.setTimeout(() => {
            setFlipDir(null);
        }, FLIP_TOTAL_MS);
    };

    const handleBookmarkClick = (tabId: string) => {
        if (!onSelectBookmark || tabId === activeBookmarkId) return;
        const currentIdx = bookmarks.findIndex((b) => b.id === activeBookmarkId);
        const nextIdx = bookmarks.findIndex((b) => b.id === tabId);
        const dir: 'next' | 'prev' = nextIdx >= currentIdx ? 'next' : 'prev';
        triggerFlip(dir, () => onSelectBookmark(tabId));
    };

    return (
        <div className={`relative mx-auto w-full max-w-[1060px] select-none ${className}`}>
            {/* Book Stage: exact 1520:1091 aspect ratio on desktop, stacked fallback on small screens */}
            <div className="relative w-full lg:aspect-[1520/1091] drop-shadow-[0_22px_36px_rgba(6,3,2,0.88)]">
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

                {/* Interactive Right-Edge Bookmarks aligned with the 5 painted tabs on gmt-book-cover.webp */}
                {bookmarks.length > 0 && (
                    <div className="hidden lg:flex flex-col gap-[2.3%] absolute right-[0.2%] top-[19.2%] w-[5.5%] h-[62%] z-30">
                        {bookmarks.slice(0, 5).map((tab) => {
                            const isActive = tab.id === activeBookmarkId;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => handleBookmarkClick(tab.id)}
                                    title={tab.label}
                                    aria-label={tab.label}
                                    aria-pressed={isActive}
                                    className={`group relative flex-1 w-full rounded-r-[3px] flex items-center justify-center transition-all cursor-pointer ${
                                        isActive
                                            ? 'bg-[#6B2614]/28 ring-1 ring-[#6B2614]/75 text-[#220E06] translate-x-[2px]'
                                            : 'hover:bg-[#6B2614]/16 text-[#4D2F1B] hover:translate-x-[2px]'
                                    }`}
                                >
                                    {tab.icon}
                                    <span
                                        role="tooltip"
                                        className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[3px] border border-[#D4A15A]/75 bg-[#1B110C]/95 px-2.5 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0] shadow-lg"
                                    >
                                        {tab.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Mobile parchment container fallback */}
                <div
                    className="lg:hidden rounded-[4px] border-4 border-[#4A2B18] bg-[#E8D5B0] p-5 sm:p-7 text-[#2B170D] space-y-6 shadow-2xl"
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

                {/* Desktop Two-Page Manuscript Content Overlay aligned inside LEFT & RIGHT pages */}
                <div className="hidden lg:block absolute inset-0 z-10 select-text">
                    {/* LEFT PAGE SAFE AREA (left: 7.4%..46.8%, top: 7.5%..89.5%) */}
                    <div
                        key={`d-l-${spreadKey}`}
                        className="grimoire-ink-reveal manuscript-ink manuscript-scroll absolute left-[7.4%] top-[7.5%] w-[39.4%] h-[82%] overflow-y-auto pr-2 flex flex-col"
                    >
                        {leftPage}
                    </div>

                    {/* RIGHT PAGE SAFE AREA (left: 52.0%..91.2%, top: 7.5%..89.5%) */}
                    <div
                        key={`d-r-${spreadKey}`}
                        className="grimoire-ink-reveal manuscript-ink manuscript-scroll absolute left-[52.0%] top-[7.5%] w-[39.2%] h-[82%] overflow-y-auto pr-2 flex flex-col"
                    >
                        {rightPage}
                    </div>

                    {/* Subtle clickable page-turn corners (bottom-left prev, bottom-right next) */}
                    {canPrev && onPrevPage && (
                        <button
                            type="button"
                            onClick={() => triggerFlip('prev', onPrevPage)}
                            aria-label="Halaman Sebelumnya"
                            title="Balik ke Halaman Sebelumnya"
                            className="group absolute left-[4.4%] bottom-[5.4%] z-20 flex items-center gap-1 rounded-[3px] px-2 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#5C3A24]/85 hover:text-[#231007] hover:bg-[#5C3A24]/10 transition-colors cursor-pointer"
                        >
                            <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                            <span>Prev</span>
                        </button>
                    )}

                    {pageLabel && (
                        <div className="pointer-events-none absolute left-[49.13%] bottom-[5.8%] -translate-x-1/2 z-20">
                            <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#5C3A24]/85 bg-[#EBD9B7]/85 px-2.5 py-0.5 rounded-[2px]">
                                {pageLabel}
                            </span>
                        </div>
                    )}

                    {canNext && onNextPage && (
                        <button
                            type="button"
                            onClick={() => triggerFlip('next', onNextPage)}
                            aria-label="Halaman Berikutnya"
                            title="Balik ke Halaman Berikutnya"
                            className="group absolute right-[7.2%] bottom-[5.4%] z-20 flex items-center gap-1 rounded-[3px] px-2 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#5C3A24]/85 hover:text-[#231007] hover:bg-[#5C3A24]/10 transition-colors cursor-pointer"
                        >
                            <span>Next</span>
                            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                    )}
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

            {/* Mobile Page Controls */}
            {(canPrev || canNext || pageLabel) && (
                <div className="mt-3 flex lg:hidden items-center justify-between gap-2 px-1">
                    <button
                        type="button"
                        disabled={!canPrev}
                        onClick={() => triggerFlip('prev', onPrevPage)}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#D4A15A]/50 bg-[#1B110C]/90 px-3 py-1.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0] disabled:opacity-40 cursor-pointer"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Sebelumnya
                    </button>
                    {pageLabel && (
                        <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                            {pageLabel}
                        </span>
                    )}
                    <button
                        type="button"
                        disabled={!canNext}
                        onClick={() => triggerFlip('next', onNextPage)}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-[#D4A15A]/50 bg-[#1B110C]/90 px-3 py-1.5 font-cinzel text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0] disabled:opacity-40 cursor-pointer"
                    >
                        Berikutnya
                        <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
}
