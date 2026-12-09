export interface CardStats {
    top: number | string;
    right: number | string;
    bottom: number | string;
    left: number | string;
}

export type CornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type StatSide = 'top' | 'right' | 'bottom' | 'left';

const CORNER_TRANSFORM: Record<CornerPosition, string> = {
    'top-left': 'top-[4.2%] left-[5.4%]',
    'top-right': 'top-[4.2%] right-[5.4%] scale-x-[-1]',
    'bottom-left': 'bottom-[4.2%] left-[5.4%] scale-y-[-1]',
    'bottom-right': 'bottom-[4.2%] right-[5.4%] scale-[-1]',
};

/**
 * Reusable geometric-scrollwork corner ornament mirrored/rotated for all four corners.
 */
export function CornerOrnament({ position }: { position: CornerPosition }) {
    return (
        <svg
            viewBox="0 0 48 48"
            aria-hidden="true"
            className={`pointer-events-none absolute z-20 w-[13cqw] h-[13cqw] text-tavern-cream ${CORNER_TRANSFORM[position]}`}
        >
            {/* Outer stepped bracket & curled finial */}
            <path
                d="M4 40 V13 C4 7.5 7.5 4 13 4 H40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
            />
            {/* Diagonal scrollwork strut */}
            <path
                d="M6 34 L34 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
            {/* Inner curled spiral loop */}
            <path
                d="M11 21 C9 15 15 9 21 11 C23 12 23 15 20 16 C18 16.5 16.5 15 17 13.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
            {/* Corner eyelet ring */}
            <circle
                cx="10.5"
                cy="10.5"
                r="2.6"
                className="fill-tavern-night stroke-tavern-cream"
                strokeWidth="1.6"
            />
            {/* Decorative mauve accent dots */}
            <circle cx="29" cy="11" r="1.6" className="fill-tavern-mauve" />
            <circle cx="11" cy="29" r="1.6" className="fill-tavern-mauve" />
        </svg>
    );
}

/**
 * Double concentric frame (outer cream, inner muted mauve ~8px inset) with 4 corner ornaments.
 */
export function KronosDoubleFrame() {
    return (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[7.5%] inset-y-[6%] z-10 rounded-[3px] border border-tavern-cream/85"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[calc(7.5%+8px)] inset-y-[calc(6%+8px)] z-10 rounded-[2px] border border-tavern-mauve/70"
            />
            <CornerOrnament position="top-left" />
            <CornerOrnament position="top-right" />
            <CornerOrnament position="bottom-left" />
            <CornerOrnament position="bottom-right" />
        </>
    );
}

const ORB_POSITION: Record<StatSide, string> = {
    top: 'top-[6%] left-1/2 -translate-x-1/2 -translate-y-1/2',
    right: 'right-[7.5%] top-1/2 translate-x-1/2 -translate-y-1/2',
    bottom: 'bottom-[6%] left-1/2 -translate-x-1/2 translate-y-1/2',
    left: 'left-[7.5%] top-1/2 -translate-x-1/2 -translate-y-1/2',
};

const ORB_LABEL: Record<StatSide, string> = {
    top: 'Stat atas',
    right: 'Stat kanan',
    bottom: 'Stat bawah',
    left: 'Stat kiri',
};

/**
 * Dark cream-bordered stat orb centered on one frame side and overlapping the double frame lines.
 */
export function StatOrb({ side, value }: { side: StatSide; value: number | string }) {
    return (
        <span
            aria-label={`${ORB_LABEL[side]}: ${value}`}
            className={`absolute z-30 inline-flex items-center justify-center w-[12.6cqw] h-[12.6cqw] rounded-full bg-tavern-night border border-tavern-cream ring-[2px] ring-tavern-dusk font-sans font-semibold tabular-nums text-tavern-cream leading-none select-none ${ORB_POSITION[side]}`}
            style={{ fontSize: 'clamp(9px, 6cqw, 19px)' }}
        >
            {value}
        </span>
    );
}

function FlankBastionIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-[6.4cqw] h-[6.4cqw] text-tavern-mauve shrink-0">
            <path
                d="M4 5 H7 V8 H10.5 V5 H13.5 V8 H17 V5 H20 V11 L17 14 V16 L12 20 L7 16 V14 L4 11 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="14" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
    );
}

function CenterCrestEmblem() {
    return (
        <div
            aria-hidden="true"
            className="mx-auto -mb-[8cqw] relative z-20 flex items-center justify-center w-[17cqw] h-[17cqw] rounded-full bg-tavern-night border-[1.5px] border-tavern-cream ring-[2px] ring-tavern-mauve/65"
        >
            <svg viewBox="0 0 36 36" className="w-[10.8cqw] h-[10.8cqw] text-tavern-cream">
                <circle cx="18" cy="5.5" r="1.8" fill="currentColor" />
                <polygon
                    points="18,9.5 27,15.5 18,26 9,15.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
                <path
                    d="M11 13 L18 19 L25 13 M14 23 L10 27 L13 30 L18 26 L23 30 L26 27 L22 23"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
}

function RarityStar({ filled }: { filled: boolean }) {
    return (
        <span
            aria-hidden="true"
            className={`inline-flex items-center justify-center w-[5.4cqw] h-[5.4cqw] rounded-full border ${
                filled
                    ? 'bg-tavern-dusk border-tavern-blush/85 text-tavern-cream'
                    : 'bg-tavern-night/95 border-tavern-mauve/45 text-tavern-mauve'
            }`}
        >
            <svg viewBox="0 0 16 16" className="w-[3.2cqw] h-[3.2cqw]">
                <polygon
                    points="8,1.5 9.9,5.5 14.3,6.1 11.1,9.2 11.9,13.6 8,11.5 4.1,13.6 4.9,9.2 1.7,6.1 6.1,5.5"
                    fill={filled ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
    );
}

export interface KronosBottomMetaProps {
    name: string;
    rarity: number;
}

/**
 * Center emblem, flanked wide-tracked name panel, and 4-star rarity strip split around the bottom orb.
 */
export function KronosBottomMeta({ name, rarity }: KronosBottomMetaProps) {
    const clampedRarity = Math.min(4, Math.max(1, Math.round(rarity)));
    const stars = [0, 1, 2, 3].map((idx) => idx < clampedRarity);

    return (
        <div className="relative z-20 mt-auto px-[calc(7.5%+10px)] pb-[3.4%]">
            <CenterCrestEmblem />

            {/* Name panel flanked by two small icons */}
            <div className="relative flex items-center justify-between gap-1 rounded-t-[3px] border-t border-x border-tavern-mauve/65 bg-tavern-night/95 px-[4cqw] pt-[9cqw] pb-[3.2cqw]">
                <FlankBastionIcon />
                <h3
                    className="font-sans font-medium uppercase tracking-[0.2em] text-tavern-cream text-center leading-tight truncate"
                    style={{ fontSize: 'clamp(7.5px, 4.4cqw, 14px)' }}
                >
                    {name}
                </h3>
                <FlankBastionIcon />
            </div>

            {/* 4-star rarity bar (2 left, 2 right of the bottom stat orb) */}
            <div
                aria-label={`Tingkat kelangkaan ${clampedRarity} dari 4`}
                className="flex items-center justify-center gap-[16cqw] pt-[1.8cqw]"
            >
                <div className="flex items-center gap-[1.6cqw]">
                    <RarityStar filled={stars[0]} />
                    <RarityStar filled={stars[1]} />
                </div>
                <div className="flex items-center gap-[1.6cqw]">
                    <RarityStar filled={stars[2]} />
                    <RarityStar filled={stars[3]} />
                </div>
            </div>
        </div>
    );
}
