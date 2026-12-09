import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FlipCard } from './FlipCard';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface CardCarouselProps {
    mode: LandingMode;
}

export function CardCarousel({ mode }: CardCarouselProps) {
    const cards = landingContent.classes.items;
    const [activeIndex, setActiveIndex] = useState(1);
    const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({
        [cards[1].id]: true,
    });
    const touchStartX = useRef<number | null>(null);

    const goTo = useCallback(
        (nextIndex: number) => {
            const normalized = ((nextIndex % cards.length) + cards.length) % cards.length;
            setActiveIndex(normalized);
            const targetId = cards[normalized].id;
            setFlippedMap((prev) => ({ ...prev, [targetId]: true }));
        },
        [cards]
    );

    const toggleCenterFlip = useCallback((cardId: string) => {
        setFlippedMap((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    }, []);

    // Keyboard arrow support with proper dependency list
    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const tag = (event.target as HTMLElement | null)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (event.key === 'ArrowLeft') goTo(activeIndex - 1);
            if (event.key === 'ArrowRight') goTo(activeIndex + 1);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [activeIndex, goTo]);

    const getCircularOffset = (index: number) => {
        let offset = index - activeIndex;
        if (offset > cards.length / 2) offset -= cards.length;
        if (offset < -cards.length / 2) offset += cards.length;
        return offset;
    };

    return (
        <section
            id="classes"
            className="relative min-h-screen w-full overflow-hidden snap-start flex flex-col justify-center py-20 px-4 md:px-12"
            style={{ backgroundColor: 'var(--l-plum)' }}
            onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                if (Math.abs(delta) > 40) {
                    goTo(delta > 0 ? activeIndex - 1 : activeIndex + 1);
                }
                touchStartX.current = null;
            }}
        >
            <div className="w-full max-w-6xl mx-auto">
                <header className="text-center mb-10 space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--l-magenta-light)]">
                        {pickText(landingContent.classes.eyebrow, mode)}
                    </p>
                    <h2
                        className="font-cinzel font-semibold uppercase text-white tracking-[0.08em] leading-[1.05]"
                        style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}
                    >
                        {pickText(landingContent.classes.heading, mode)}
                    </h2>
                </header>

                {/* 3D Carousel Stage with Dark Table Surface */}
                <div className="relative flex items-center justify-center py-6">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[66%] rounded-[8px] bg-black/20"
                    />

                    {/* Stable keyed cards positioned in 3D space so left/center/right glide smoothly */}
                    <div
                        className="landing-card-stage relative z-10 w-full h-[395px] sm:h-[370px] md:h-[435px] overflow-visible"
                        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
                    >
                        {cards.map((card, index) => {
                            const offset = getCircularOffset(index);
                            const isCenter = offset === 0;
                            const isAdjacent = Math.abs(offset) <= 1;

                            const slotTransform = isCenter
                                ? 'translate3d(-50%, -50%, 90px) scale(1) rotateY(0deg)'
                                : offset < 0
                                  ? 'translate3d(calc(-50% - var(--card-spread)), -50%, 0px) scale(0.84) rotateY(15deg)'
                                  : 'translate3d(calc(-50% + var(--card-spread)), -50%, 0px) scale(0.84) rotateY(-15deg)';

                            return (
                                <div
                                    key={card.id}
                                    className={`absolute left-1/2 top-1/2 transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                        isCenter
                                            ? 'z-30 opacity-100 brightness-100'
                                            : isAdjacent
                                              ? 'z-20 opacity-90 brightness-75 hover:opacity-100 hover:brightness-90'
                                              : 'z-10 opacity-0 pointer-events-none'
                                    }`}
                                    style={{
                                        transform: slotTransform,
                                        transformStyle: 'preserve-3d',
                                    }}
                                >
                                    <FlipCard
                                        card={card}
                                        mode={mode}
                                        isCenter={isCenter}
                                        flipped={isCenter ? Boolean(flippedMap[card.id]) : false}
                                        onClick={() => {
                                            if (isCenter) {
                                                toggleCenterFlip(card.id);
                                            } else {
                                                goTo(index);
                                            }
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom Carousel Controls */}
                <div className="mt-10 flex items-center justify-between gap-2 sm:gap-4 max-w-3xl mx-auto">
                    <button
                        type="button"
                        onClick={() => goTo(activeIndex - 1)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-3 text-white/85 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                        <span className="h-7 w-7 rounded-[4px] bg-[var(--l-magenta)] hover:bg-[var(--l-magenta-hover)] inline-flex items-center justify-center transition-colors shrink-0">
                            <ArrowLeft className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        </span>
                        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em]">
                            {pickText(landingContent.classes.prev, mode)}
                        </span>
                    </button>

                    {/* Indicator tabs with full 44px touch target */}
                    <div className="flex items-center gap-1 sm:gap-2" role="tablist" aria-label="Pilih kelas">
                        {cards.map((card, idx) => {
                            const isCurrent = idx === activeIndex;
                            return (
                                <button
                                    key={card.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isCurrent}
                                    aria-label={pickText(card.name, mode)}
                                    onClick={() => goTo(idx)}
                                    className="inline-flex min-h-[44px] items-center justify-center px-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tavern-cream rounded-sm"
                                >
                                    <span
                                        className="block h-[2px] w-5 sm:w-10 transition-colors duration-200"
                                        style={{
                                            backgroundColor: isCurrent
                                                ? 'var(--l-magenta)'
                                                : 'rgba(255, 255, 255, 0.25)',
                                        }}
                                    />
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => goTo(activeIndex + 1)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-3 text-white/85 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em]">
                            {pickText(landingContent.classes.next, mode)}
                        </span>
                        <span className="h-7 w-7 rounded-[4px] bg-[var(--l-magenta)] hover:bg-[var(--l-magenta-hover)] inline-flex items-center justify-center transition-colors shrink-0">
                            <ArrowRight className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}
