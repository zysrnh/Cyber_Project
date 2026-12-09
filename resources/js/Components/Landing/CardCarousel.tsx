import { useEffect, useRef, useState } from 'react';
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

    const goTo = (nextIndex: number) => {
        const normalized = (nextIndex + cards.length) % cards.length;
        setActiveIndex(normalized);
        const targetId = cards[normalized].id;
        setFlippedMap((prev) => ({ ...prev, [targetId]: true }));
    };

    const toggleCenterFlip = (cardId: string) => {
        setFlippedMap((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    };

    // Keyboard arrow support
    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft') goTo(activeIndex - 1);
            if (event.key === 'ArrowRight') goTo(activeIndex + 1);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    });

    // Order the 3 cards so activeIndex is always centered: [left, center, right]
    const leftIdx = (activeIndex - 1 + cards.length) % cards.length;
    const rightIdx = (activeIndex + 1) % cards.length;
    const ordered = [
        { card: cards[leftIdx], index: leftIdx, isCenter: false },
        { card: cards[activeIndex], index: activeIndex, isCenter: true },
        { card: cards[rightIdx], index: rightIdx, isCenter: false },
    ];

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

                {/* Carousel Stage with Dark Table Surface */}
                <div className="relative flex items-center justify-center py-6">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[66%] rounded-[8px] bg-black/20"
                    />

                    {/* Mobile: center card full with 12% peek on sides; Desktop: 3 cards centered */}
                    <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-8 md:gap-12 w-full overflow-visible">
                        {ordered.map(({ card, index, isCenter }) => (
                            <div
                                key={card.id}
                                className={
                                    isCenter
                                        ? 'shrink-0'
                                        : 'shrink-0 -mx-[10vw] sm:mx-0'
                                }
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
                        ))}
                    </div>
                </div>

                {/* Bottom Carousel Controls */}
                <div className="mt-10 flex items-center justify-between gap-4 max-w-3xl mx-auto">
                    <button
                        type="button"
                        onClick={() => goTo(activeIndex - 1)}
                        className="inline-flex items-center gap-3 text-white/85 hover:text-white transition-colors cursor-pointer"
                    >
                        <span className="h-7 w-7 rounded-[4px] bg-[var(--l-magenta)] hover:bg-[var(--l-magenta-hover)] inline-flex items-center justify-center transition-colors">
                            <ArrowLeft className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                            {pickText(landingContent.classes.prev, mode)}
                        </span>
                    </button>

                    {/* 3 thin indicator lines */}
                    <div className="flex items-center gap-2.5" role="tablist" aria-label="Pilih kelas">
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
                                    className="h-[2px] w-10 transition-colors duration-200 cursor-pointer"
                                    style={{
                                        backgroundColor: isCurrent
                                            ? 'var(--l-magenta)'
                                            : 'rgba(255, 255, 255, 0.25)',
                                    }}
                                />
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => goTo(activeIndex + 1)}
                        className="inline-flex items-center gap-3 text-white/85 hover:text-white transition-colors cursor-pointer"
                    >
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                            {pickText(landingContent.classes.next, mode)}
                        </span>
                        <span className="h-7 w-7 rounded-[4px] bg-[var(--l-magenta)] hover:bg-[var(--l-magenta-hover)] inline-flex items-center justify-center transition-colors">
                            <ArrowRight className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        </span>
                    </button>
                </div>
            </div>
        </section>
    );
}
