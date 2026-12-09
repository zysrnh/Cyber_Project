import type { ClassRank } from '../../data/classLines.js';
import { RankLayer } from './RankLayer';

export interface BaseFigureProps {
    rank: ClassRank;
    showPlaceholderWeapon?: boolean;
}

/**
 * Symmetrical frontal warrior silhouette cropped from waist up:
 * geometric pauldrons with circular shoulder emblems and gauntleted hands
 * gripping a downward-pointing weapon hilt. Serves as base layer and
 * fallback placeholder for lines 1-2 and 4-14.
 */
export function BaseFigure({ rank, showPlaceholderWeapon = true }: BaseFigureProps) {
    const isAOrHigher = rank === 'A' || rank === 'S';
    const isS = rank === 'S';

    return (
        <g>
            {/* Rank aura & shoulder engraving behind/around torso */}
            <RankLayer rank={rank} />

            {/* Lower waist/tabard base cropped cleanly at bottom edge */}
            <polygon
                points="70,192 170,192 184,270 56,270"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="1.8"
                strokeLinejoin="miter"
            />
            <polygon
                points="94,192 146,192 152,270 88,270"
                className="fill-tavern-night stroke-tavern-mauve"
                strokeWidth="1.4"
            />

            {/* Upper torso & chestplate */}
            <polygon
                points="68,108 172,108 158,194 82,194"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="2"
                strokeLinejoin="miter"
            />
            <polygon
                points="88,116 152,116 142,166 98,166"
                className={isAOrHigher ? 'fill-tavern-mauve/40 stroke-tavern-blush' : 'fill-tavern-night stroke-tavern-cream'}
                strokeWidth="1.6"
            />

            {/* Symmetric geometric pauldrons + circular shoulder emblems */}
            <polygon
                points="32,126 52,92 92,98 84,138 42,146"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="2"
            />
            <polygon
                points="44,104 82,104 78,120 40,122"
                className={isAOrHigher ? 'fill-tavern-blush' : 'fill-tavern-cream'}
            />
            <circle
                cx="62"
                cy="132"
                r="8"
                className="fill-tavern-night stroke-tavern-cream"
                strokeWidth="1.8"
            />
            <circle
                cx="62"
                cy="132"
                r="3"
                className={isS ? 'fill-tavern-vermilion' : 'fill-tavern-mauve'}
            />

            <polygon
                points="208,126 188,92 148,98 156,138 198,146"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="2"
            />
            <polygon
                points="196,104 158,104 162,120 200,122"
                className={isAOrHigher ? 'fill-tavern-blush' : 'fill-tavern-cream'}
            />
            <circle
                cx="178"
                cy="132"
                r="8"
                className="fill-tavern-night stroke-tavern-cream"
                strokeWidth="1.8"
            />
            <circle
                cx="178"
                cy="132"
                r="3"
                className={isS ? 'fill-tavern-vermilion' : 'fill-tavern-mauve'}
            />

            {/* Default glowing placeholder helm when line-specific art is not yet implemented */}
            {showPlaceholderWeapon && (
                <g>
                    <polygon
                        points="98,52 120,38 142,52 138,96 120,106 102,96"
                        className="fill-tavern-cream stroke-tavern-cream"
                        strokeWidth="1.8"
                    />
                    <polygon points="106,66 117,70 107,74" className="fill-tavern-night" />
                    <polygon points="134,66 123,70 133,74" className="fill-tavern-night" />
                    <polygon points="118,74 122,74 120,98" className="fill-tavern-night" />
                </g>
            )}

            {/* Angled forearms & vambraces */}
            <polygon
                points="38,150 66,144 96,162 84,186 42,174"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="2"
            />
            <polygon
                points="202,150 174,144 144,162 156,186 198,174"
                className="fill-tavern-dusk stroke-tavern-cream"
                strokeWidth="2"
            />
            {/* Forearm contour chevrons */}
            <polyline points="48,160 72,164 62,176" fill="none" className="stroke-tavern-cream" strokeWidth="1.6" />
            <polyline points="192,160 168,164 178,176" fill="none" className="stroke-tavern-cream" strokeWidth="1.6" />

            {/* Placeholder downward blade for lines without custom weapon */}
            {showPlaceholderWeapon && (
                <g>
                    <rect x="115" y="122" width="10" height="72" className="fill-tavern-dusk stroke-tavern-cream" strokeWidth="1.6" />
                    <polygon points="94,192 146,192 138,202 102,202" className="fill-tavern-cream" />
                    <polygon points="112,202 128,202 125,270 115,270" className="fill-tavern-mauve stroke-tavern-cream" strokeWidth="1.6" />
                </g>
            )}

            {/* Two gauntleted hands gripping center weapon hilt */}
            <g>
                {/* Upper gauntlet */}
                <rect
                    x="104"
                    y="142"
                    width="32"
                    height="20"
                    rx="3"
                    className="fill-tavern-night stroke-tavern-cream"
                    strokeWidth="2"
                />
                <line x1="112" y1="142" x2="112" y2="162" className="stroke-tavern-cream" strokeWidth="1.4" />
                <line x1="120" y1="142" x2="120" y2="162" className="stroke-tavern-cream" strokeWidth="1.4" />
                <line x1="128" y1="142" x2="128" y2="162" className="stroke-tavern-cream" strokeWidth="1.4" />

                {/* Lower gauntlet */}
                <rect
                    x="104"
                    y="165"
                    width="32"
                    height="20"
                    rx="3"
                    className="fill-tavern-night stroke-tavern-cream"
                    strokeWidth="2"
                />
                <line x1="112" y1="165" x2="112" y2="185" className="stroke-tavern-cream" strokeWidth="1.4" />
                <line x1="120" y1="165" x2="120" y2="185" className="stroke-tavern-cream" strokeWidth="1.4" />
                <line x1="128" y1="165" x2="128" y2="185" className="stroke-tavern-cream" strokeWidth="1.4" />
            </g>
        </g>
    );
}
