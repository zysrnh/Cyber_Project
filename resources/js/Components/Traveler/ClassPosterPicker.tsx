import { Fragment, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { OnboardingClassLineItem } from '@/Pages/Traveler/Onboarding';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

interface ClassPosterPickerProps {
    classes: OnboardingClassLineItem[];
    selectedClassId: number | null;
    divisionBadge: string;
    mode: LandingMode;
    lang: LandingLang;
    disabled?: boolean;
    readOnly?: boolean;
    gachaHighlightId?: number | null;
    gachaHighlightKey?: number;
    onSelect: (item: OnboardingClassLineItem) => void;
    onActiveClassChange?: (item: OnboardingClassLineItem) => void;
    resolveSummary: (item: OnboardingClassLineItem) => string;
}

/**
 * Single-column vertical class scroll directly printed onto the tavern parchment:
 * one class visible per viewport height, transparent cutout character bust with
 * soft ink-wash smudge, no-wrap Cinzel title between double rules, and inline
 * unrolling details accordion.
 */
export function ClassPosterPicker({
    classes,
    selectedClassId,
    divisionBadge,
    mode,
    lang,
    disabled = false,
    readOnly = false,
    gachaHighlightId = null,
    gachaHighlightKey = 0,
    onSelect,
    onActiveClassChange,
    resolveSummary,
}: ClassPosterPickerProps) {
    const listRef = useRef<HTMLDivElement | null>(null);
    const entryRefs = useRef<Record<number, HTMLElement | null>>({});
    const detailsRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const entrancePlayedRef = useRef(false);
    const [shouldAnimateEntrance] = useState(() => !entrancePlayedRef.current);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [focusedId, setFocusedId] = useState<number | null>(() => selectedClassId ?? classes[0]?.id ?? null);
    const [activePulseId, setActivePulseId] = useState<number | null>(null);

    const detailsLabel = pickText(landingContent.features.questBoard.detailLabel, mode, lang);
    const selectedLabel = pickText(landingContent.features.questBoard.selectedLabel, mode, lang);

    useEffect(() => {
        entrancePlayedRef.current = true;
    }, []);

    // Track class entry closest to the vertical center of the scroll container
    useEffect(() => {
        const rootEl = listRef.current;
        if (!rootEl || classes.length === 0 || typeof IntersectionObserver === 'undefined') return;

        const pickNearestCenter = () => {
            const rootRect = rootEl.getBoundingClientRect();
            const rootCenter = rootRect.top + rootRect.height / 2;
            let bestId: number | null = null;
            let bestDist = Number.POSITIVE_INFINITY;

            classes.forEach((cls) => {
                const node = entryRefs.current[cls.id];
                if (!node) return;
                const rect = node.getBoundingClientRect();
                if (rect.bottom < rootRect.top || rect.top > rootRect.bottom) return;
                const dist = Math.abs(rect.top + rect.height / 2 - rootCenter);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestId = cls.id;
                }
            });

            if (bestId !== null) {
                setFocusedId(bestId);
            }
        };

        const observer = new IntersectionObserver(
            () => {
                pickNearestCenter();
            },
            {
                root: rootEl,
                threshold: [0, 0.2, 0.4, 0.6, 0.8, 1],
            },
        );

        classes.forEach((cls) => {
            const node = entryRefs.current[cls.id];
            if (node) observer.observe(node);
        });

        pickNearestCenter();
        rootEl.addEventListener('scroll', pickNearestCenter, { passive: true });

        return () => {
            observer.disconnect();
            rootEl.removeEventListener('scroll', pickNearestCenter);
        };
    }, [classes, expandedId]);

    useEffect(() => {
        if (!onActiveClassChange || focusedId === null) return;
        const activeCls = classes.find((c) => c.id === focusedId);
        if (activeCls) {
            onActiveClassChange(activeCls);
        }
    }, [classes, focusedId, onActiveClassChange]);

    // Smoothly scroll opened details area so the whole details content is visible
    useEffect(() => {
        if (expandedId === null) return;
        const target = detailsRefs.current[expandedId] ?? entryRefs.current[expandedId];
        if (!target) return;

        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const delay = reduced ? 20 : 540;

        const timer = window.setTimeout(() => {
            target.scrollIntoView({
                behavior: reduced ? 'auto' : 'smooth',
                block: 'nearest',
            });
        }, delay);

        return () => window.clearTimeout(timer);
    }, [expandedId]);

    // When Fate Gacha picks a class, smoothly scroll it to top of list & pulse stamp/name once
    useEffect(() => {
        if (!gachaHighlightId || gachaHighlightKey === 0) return;
        const target = entryRefs.current[gachaHighlightId];
        if (!target) return;

        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        target.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
        });

        setFocusedId(gachaHighlightId);
        if (reduced) return;

        setActivePulseId(gachaHighlightId);
        const timer = window.setTimeout(() => {
            setActivePulseId((prev) => (prev === gachaHighlightId ? null : prev));
        }, 1450);

        return () => window.clearTimeout(timer);
    }, [gachaHighlightId, gachaHighlightKey]);

    const toggleDetails = (id: number) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    return (
        <div
            ref={listRef}
            className={`class-scroll-list ${expandedId !== null ? 'class-scroll-list--expanded' : ''}`}
        >
            {classes.map((cls, index) => {
                const isSelected = !readOnly && selectedClassId === cls.id;
                const isExpanded = expandedId === cls.id;
                const isFocused = focusedId === cls.id;
                const isPulsing = activePulseId === cls.id;
                const detailsPanelId = `class-details-${cls.id}`;
                const tiers = [
                    { rank: 'C', name: cls.rankCName },
                    { rank: 'B', name: cls.rankBName },
                    { rank: 'A', name: cls.rankAName },
                    { rank: 'S', name: cls.rankSName },
                ];

                return (
                    <Fragment key={cls.id}>
                        <article
                            ref={(el) => {
                                entryRefs.current[cls.id] = el;
                            }}
                            tabIndex={readOnly ? -1 : 0}
                            aria-label={cls.rankCName}
                            aria-current={isSelected ? 'true' : undefined}
                            onClick={() => {
                                if (!disabled && !readOnly) onSelect(cls);
                            }}
                            onKeyDown={(e) => {
                                if (readOnly || e.target !== e.currentTarget) return;
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    if (!disabled) onSelect(cls);
                                }
                            }}
                            style={
                                shouldAnimateEntrance
                                    ? { animationDelay: `${index * 60}ms` }
                                    : undefined
                            }
                            className={`class-entry ${readOnly ? '!cursor-default' : ''} ${isFocused ? 'class-entry--focused' : ''} ${
                                isSelected ? 'class-entry--selected' : ''
                            } ${shouldAnimateEntrance ? 'class-entry--entering' : ''} ${
                                isPulsing ? 'class-entry--gacha-hit' : ''
                            }`}
                        >
                            <div className="class-entry__header">
                                <h3 className="class-entry__name">{cls.rankCName}</h3>
                            </div>

                            <div className="class-entry__character">
                                <div aria-hidden="true" className="class-entry__smudge" />
                                <img
                                    src={`/landing/cards/character-${cls.slug}.webp`}
                                    alt=""
                                    aria-hidden="true"
                                    loading={index < 2 ? 'eager' : 'lazy'}
                                    draggable={false}
                                    className="class-entry__img"
                                />
                                {isSelected && (
                                    <span className="class-entry__stamp">{selectedLabel}</span>
                                )}
                            </div>

                            <p className="class-entry__subtitle">{cls.domainFocus}</p>

                            <div className="class-entry__actions">
                                <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    aria-controls={detailsPanelId}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleDetails(cls.id);
                                    }}
                                    className="class-entry__details-btn"
                                >
                                    <span>{detailsLabel}</span>
                                    <ChevronDown
                                        aria-hidden="true"
                                        className="class-entry__chevron"
                                    />
                                </button>
                            </div>

                            <div
                                id={detailsPanelId}
                                ref={(el) => {
                                    detailsRefs.current[cls.id] = el;
                                }}
                                inert={!isExpanded ? true : undefined}
                                aria-hidden={!isExpanded}
                                className={`class-entry__details-grid ${
                                    isExpanded ? 'class-entry__details-grid--open' : ''
                                }`}
                            >
                                <div className="class-entry__details-clip">
                                    <div className="ink-diamond-divider" aria-hidden="true">
                                        <span className="ink-diamond-divider__line" />
                                        <span className="ink-diamond-divider__gem" />
                                    </div>

                                    <div className="class-entry__details-inner">
                                        <ol className="poster-trail">
                                            {tiers.map((tier) => (
                                                <li key={tier.rank} className="poster-trail__step">
                                                    <span className="poster-trail__rank">{tier.rank}</span>
                                                    <span className="poster-trail__name">{tier.name}</span>
                                                </li>
                                            ))}
                                        </ol>

                                        <p className="poster-details-desc">{resolveSummary(cls)}</p>

                                        <p className="poster-details-meta">
                                            #{cls.lineNumber} · {divisionBadge} · {cls.slug}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </article>

                        {index < classes.length - 1 && (
                            <div className="ink-diamond-divider" aria-hidden="true">
                                <span className="ink-diamond-divider__line" />
                                <span className="ink-diamond-divider__gem" />
                            </div>
                        )}
                    </Fragment>
                );
            })}
        </div>
    );
}
