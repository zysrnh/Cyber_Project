import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlipCard } from './FlipCard';
import { TavernTableBackground } from './TavernTableBackground';
import { WoodButton } from './WoodButton';
import { useInView } from '@/hooks/useInView';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

const CAROUSEL_TEXT_LABEL_CLASS =
    'hidden sm:inline font-cinzel text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9A85A]/70 select-none';

export interface CardCarouselProps {
    mode: LandingMode;
    lang?: LandingLang;
    selection: ReturnType<typeof useCardSelection>;
    active: boolean;
}

export function useCardSelection() {
    const [activeIndex, setActiveIndex] = useState(1);
    const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
    const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
    return { activeIndex, setActiveIndex, revealedMap, setRevealedMap, flippedMap, setFlippedMap };
}

export function CardCarousel({ mode, lang = 'id', selection, active }: CardCarouselProps) {
    const cards = useMemo(() => {
        const list = [...landingContent.classes.items];
        for (let i = list.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
    }, []);
    const { activeIndex, setActiveIndex, revealedMap, setRevealedMap, flippedMap, setFlippedMap } = selection;
    const [revealingId, setRevealingId] = useState<string | null>(null);
    const touchStartX = useRef<number | null>(null);

    const goTo = useCallback(
        (nextIndex: number) => {
            const normalized = ((nextIndex % cards.length) + cards.length) % cards.length;
            setRevealingId(null);
            setActiveIndex(normalized);
        },
        [cards.length, setActiveIndex]
    );

    const triggerGachaReveal = useCallback(
        (cardId: string) => {
            if (revealingId) return;
            const target = cards.find((item) => item.id === cardId);
            if (target?.locked) return;

            if (revealedMap[cardId]) {
                setFlippedMap((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
                return;
            }

            setRevealingId(cardId);
        },
        [cards, revealedMap, revealingId, setFlippedMap]
    );

    const handleRevealComplete = useCallback((cardId: string) => {
        setRevealedMap((prev) => ({ ...prev, [cardId]: true }));
        setFlippedMap((prev) => ({ ...prev, [cardId]: true }));
        setRevealingId((prev) => (prev === cardId ? null : prev));
    }, [setRevealedMap, setFlippedMap]);

    // Keyboard arrow support with proper dependency list
    useEffect(() => {
        if (!active) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const tag = (event.target as HTMLElement | null)?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (event.key === 'ArrowLeft') goTo(activeIndex - 1);
            if (event.key === 'ArrowRight') goTo(activeIndex + 1);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [active, activeIndex, goTo]);

    const getCircularOffset = (index: number) => {
        let offset = index - activeIndex;
        if (offset > cards.length / 2) offset -= cards.length;
        if (offset < -cards.length / 2) offset += cards.length;
        return offset;
    };

    const centerCard = cards[activeIndex];
    const isCenterLocked = Boolean(centerCard.locked);
    const isCenterRevealed = !isCenterLocked && Boolean(revealedMap[centerCard.id]);
    const isCenterRevealing = revealingId === centerCard.id;
    const { ref: sectionRef, inView } = useInView<HTMLElement>(0.18);

    return (
        <section
            id={mode === 'rpg' ? 'classes' : undefined}
            ref={sectionRef}
            className="relative md:min-h-screen w-full overflow-hidden snap-start flex flex-col justify-center py-16 sm:py-20 px-4 sm:px-6 md:px-12"
            style={mode === 'rpg' ? { backgroundColor: 'var(--l-seam-board-table)' } : undefined}
            onTouchStart={(e) => {
                e.stopPropagation();
                touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
                e.stopPropagation();
                if (touchStartX.current === null) return;
                const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                if (Math.abs(delta) > 40) {
                    goTo(delta > 0 ? activeIndex - 1 : activeIndex + 1);
                }
                touchStartX.current = null;
            }}
        >
            {mode === 'rpg' && <TavernTableBackground />}

            <div className="relative z-10 w-full max-w-6xl mx-auto">
                <header
                    className={`text-center mb-6 sm:mb-8 transition-[transform,opacity] duration-700 delay-[100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                    }`}
                >
                    <h2
                        className="font-cinzel font-semibold uppercase text-white tracking-[0.06em] sm:tracking-[0.08em] leading-[1.08]"
                        style={{ fontSize: 'clamp(24px, 5vw, 48px)' }}
                    >
                        {pickText(landingContent.classes.heading, mode, lang)}
                    </h2>
                </header>

                {/* 3D Carousel Stage with Atmospheric RPG Summon Altar */}
                <div
                    className={`class-stage-wrap relative flex items-center justify-center py-4 sm:py-6 transition-[transform,opacity] duration-700 delay-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
                    }`}
                >
                    {/* Soft oval ambient shadow melting seamlessly into the wooden table planks */}
                    <div
                        aria-hidden="true"
                        hidden={mode === 'normal'}
                        className="pointer-events-none absolute -inset-x-[10%] -inset-y-[16%]"
                        style={{
                            background:
                                'radial-gradient(ellipse 56% 52% at 50% 54%, rgba(12, 6, 3, 0.62) 0%, rgba(12, 6, 3, 0.28) 54%, transparent 80%)',
                        }}
                    />

                    {/* Subtle arcane compass & filigree altar horizon behind the levitating cards */}
                    <svg
                        viewBox="0 0 960 420"
                        aria-hidden="true"
                        className="classes-altar-svg pointer-events-none absolute left-1/2 top-1/2 w-[96%] max-w-[940px] -translate-x-1/2 -translate-y-1/2 text-[#D8B165] transition-[filter] duration-700"
                    >
                        <defs>
                            <radialGradient id="altarMaskGrad" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="white" stopOpacity="0.95" />
                                <stop offset="65%" stopColor="white" stopOpacity="0.55" />
                                <stop offset="100%" stopColor="white" stopOpacity="0" />
                            </radialGradient>
                            <mask id="altarFadeMask">
                                <rect width="960" height="420" fill="url(#altarMaskGrad)" />
                            </mask>
                        </defs>

                        <g mask="url(#altarFadeMask)">
                            {/* Horizontal altar filigree line with diamond accents */}
                            <line
                                x1="40"
                                y1="210"
                                x2="920"
                                y2="210"
                                stroke="currentColor"
                                strokeOpacity="0.22"
                                strokeWidth="1"
                            />
                            <polygon points="96,210 104,204 112,210 104,216" fill="currentColor" fillOpacity="0.32" />
                            <polygon points="848,210 856,204 864,210 856,216" fill="currentColor" fillOpacity="0.32" />

                            {/* Concentric summon circle & compass ticks centered behind active card */}
                            <circle
                                cx="480"
                                cy="210"
                                r="186"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.18"
                                strokeWidth="1.2"
                                strokeDasharray="6 8"
                            />
                            <circle
                                cx="480"
                                cy="210"
                                r="154"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.24"
                                strokeWidth="1.2"
                            />
                            <polygon
                                points="480,32 658,210 480,388 302,210"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.14"
                                strokeWidth="1"
                            />
                            <polygon
                                points="354,84 606,84 606,336 354,336"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.11"
                                strokeWidth="1"
                            />
                        </g>
                    </svg>

                    {/* Soft elliptical floor shadow beneath the levitating cards */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 bottom-1 sm:bottom-2 h-8 w-[82%] max-w-[780px] -translate-x-1/2 rounded-full"
                        style={{
                            background:
                                'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(16, 8, 6, 0.55) 0%, rgba(16, 8, 6, 0) 76%)',
                        }}
                    />

                    {/* Stable keyed cards positioned in 3D space so left/center/right glide smoothly */}
                    <div
                        className="landing-card-stage relative z-10 w-full h-[350px] sm:h-[370px] md:h-[435px] overflow-visible"
                        style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
                    >
                        {cards.map((card, index) => {
                            const offset = getCircularOffset(index);
                            if (Math.abs(offset) > 2) return null;
                            const isCenter = offset === 0;
                            const isAdjacent = Math.abs(offset) <= 1;
                            const isCardRevealed = Boolean(revealedMap[card.id]);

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
                                        lang={lang}
                                        isCenter={isCenter}
                                        isVisible={active}
                                        revealed={Boolean(card.locked) || isCardRevealed}
                                        flipped={Boolean(card.locked) || (isCenter ? Boolean(flippedMap[card.id]) : false)}
                                        isRevealing={revealingId === card.id}
                                        onRevealComplete={handleRevealComplete}
                                        onClick={() => {
                                            if (isCenter) {
                                                triggerGachaReveal(card.id);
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

                {mode === 'normal' ? (
                    <div className="folio-card-controls">
                        <div>
                            <button type="button" aria-label={pickText(landingContent.classes.prev, mode, lang)}
                                onClick={() => goTo(activeIndex - 1)}><ArrowLeft size={19} /><span>{pickText(landingContent.classes.prev, mode, lang)}</span></button>
                            <button type="button" disabled={isCenterLocked || isCenterRevealing} aria-busy={isCenterRevealing} onClick={() => triggerGachaReveal(centerCard.id)}>
                                {isCenterLocked ? pickText(centerCard.tier, mode, lang)
                                    : isCenterRevealing ? pickText(landingContent.classes.revealingCta, mode, lang)
                                    : flippedMap[centerCard.id] ? (lang === 'en' ? 'Flip back' : 'Balik kartu')
                                    : pickText(landingContent.classes.revealCta, mode, lang)}
                            </button>
                            <button type="button" aria-label={pickText(landingContent.classes.next, mode, lang)}
                                onClick={() => goTo(activeIndex + 1)}><span>{pickText(landingContent.classes.next, mode, lang)}</span><ArrowRight size={19} /></button>
                        </div>
                        <div aria-live="polite">
                            <strong>{activeIndex + 1} / {cards.length}</strong>
                            {(isCenterLocked || isCenterRevealed) && (
                                <>
                                    <span>{pickText(centerCard.tier, mode, lang)}</span>
                                    <p>{pickText(centerCard.summary, mode, lang)}</p>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Mobile swipe & tap hint */}
                        <p className="sm:hidden mt-1 text-center font-cinzel text-[10px] font-medium uppercase tracking-[0.16em] text-[#F0B569]/75">
                            {lang === 'en' ? '← Swipe card · Tap to inspect →' : '← Geser kartu · Ketuk untuk buka →'}
                        </p>

                        {/* Gacha Summon Trigger (before reveal), Locked Notice (higher-tier), or Class Details (after reveal) */}
                        <div
                            aria-live="polite"
                            className={`mt-5 min-h-[60px] flex flex-col items-center justify-center text-center px-2 transition-[transform,opacity] duration-700 delay-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                        >
                            {isCenterLocked ? (
                                <div className="max-w-xl space-y-2 scene-fade-in">
                                    <p className="inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--l-amber)]">
                                        <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
                                            <path
                                                d="M4.5 7V5.2C4.5 3.4 6 2 8 2s3.5 1.4 3.5 3.2V7H13v7H3V7h1.5Zm1.5 0h4V5.2C10 4.2 9.1 3.5 8 3.5S6 4.2 6 5.2V7Z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                        <span>{pickText(centerCard.tier, mode, lang)}</span>
                                    </p>
                                    <p className="text-xs sm:text-sm text-[#FFF8F1] leading-relaxed">
                                        {pickText(centerCard.summary, mode, lang)}
                                    </p>
                                </div>
                            ) : isCenterRevealed ? (
                                <div className="max-w-xl space-y-1.5 scene-fade-in">
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--l-amber)]">
                                        {pickText(centerCard.tier, mode, lang)}
                                    </p>
                                    <p className="text-xs sm:text-sm text-[#FFF8F1] leading-relaxed">
                                        {pickText(centerCard.summary, mode, lang)}
                                    </p>
                                </div>
                            ) : (
                                <WoodButton
                                    variant="primary"
                                    animateEntrance
                                    aria-busy={isCenterRevealing || undefined}
                                    onClick={() => triggerGachaReveal(centerCard.id)}
                                >
                                    {isCenterRevealing
                                        ? pickText(landingContent.classes.revealingCta, mode, lang)
                                        : pickText(landingContent.classes.revealCta, mode, lang)}
                                </WoodButton>
                            )}
                        </div>

                        {/* Bottom Carousel Controls */}
                        <div
                            className={`mt-5 flex items-center justify-between gap-2 sm:gap-4 max-w-3xl mx-auto transition-[transform,opacity] duration-700 delay-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                            }`}
                        >
                            <div className="flex items-center gap-3 shrink-0">
                                <WoodButton
                                    variant="icon"
                                    icon="prev"
                                    bumpDirection="prev"
                                    aria-disabled={activeIndex === 0 || undefined}
                                    aria-label={pickText(landingContent.classes.prev, mode, lang)}
                                    onClick={() => goTo(activeIndex - 1)}
                                />
                                <span aria-hidden="true" className={CAROUSEL_TEXT_LABEL_CLASS}>
                                    {pickText(landingContent.classes.prev, mode, lang)}
                                </span>
                            </div>

                            {/* Mobile compact counter + gold progress bar */}
                            <div className="sm:hidden flex flex-col items-center gap-1.5 min-w-[110px]">
                                <span className="font-cinzel text-[11px] font-semibold tracking-[0.18em] text-[#F6E3B0]">
                                    {activeIndex + 1} <span className="text-[#D9A85A]/55">/</span> {cards.length}
                                </span>
                                <div className="h-[3px] w-24 overflow-hidden rounded-full bg-[#F0B569]/20">
                                    <div
                                        className="h-full rounded-full bg-[var(--l-gold)] shadow-[0_0_8px_rgba(247,212,117,0.55)] transition-[width] duration-300"
                                        style={{ width: `${((activeIndex + 1) / cards.length) * 100}%` }}
                                    />
                                </div>
                            </div>

                            {/* Tablet & Desktop indicator tabs with full 44px touch target */}
                            <div
                                className="hidden sm:flex flex-wrap items-center justify-center gap-1"
                                role="tablist"
                                aria-label={pickText(landingContent.classes.tabListLabel, mode, lang)}
                            >
                                {cards.map((card, idx) => {
                                    const isCurrent = idx === activeIndex;
                                    const tabLabel = card.locked
                                        ? `${pickText(card.name, mode, lang)}, ${pickText(landingContent.classes.lockedSuffix, mode, lang)}`
                                        : revealedMap[card.id]
                                          ? pickText(card.name, mode, lang)
                                          : `${pickText(landingContent.classes.sealedTabPrefix, mode, lang)} ${idx + 1}, ${pickText(landingContent.classes.sealedTabSuffix, mode, lang)}`;
                                    return (
                                        <button
                                            key={card.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={isCurrent}
                                            aria-label={tabLabel}
                                            onClick={() => goTo(idx)}
                                            className="inline-flex min-h-[44px] items-center justify-center px-0.5 cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--l-gold)] focus-visible:outline-offset-[2px] rounded-sm"
                                        >
                                            <span
                                                className="block h-[2px] w-2 sm:w-4 md:w-5 transition-[background-color,width,box-shadow] duration-[250ms]"
                                                style={{
                                                    backgroundColor: isCurrent
                                                        ? 'var(--l-gold)'
                                                        : 'rgba(240, 181, 105, 0.30)',
                                                    boxShadow: isCurrent
                                                        ? '0 0 8px rgba(247, 212, 117, 0.45)'
                                                        : 'none',
                                                }}
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                                <span aria-hidden="true" className={CAROUSEL_TEXT_LABEL_CLASS}>
                                    {pickText(landingContent.classes.next, mode, lang)}
                                </span>
                                <WoodButton
                                    variant="icon"
                                    icon="next"
                                    bumpDirection="next"
                                    aria-disabled={activeIndex === cards.length - 1 || undefined}
                                    aria-label={pickText(landingContent.classes.next, mode, lang)}
                                    onClick={() => goTo(activeIndex + 1)}
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
