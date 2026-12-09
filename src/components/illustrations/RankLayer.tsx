import type { ClassRank } from '../../data/classLines.js';

export interface LayerRankProps {
    rank: ClassRank;
}

/**
 * Rank progression layer (flat vector only, zero blur/gradients):
 * C = plain
 * B = +1 armor engraving trim + tavern-mauve accents
 * A = +bladed sunburst rays behind head + tavern-blush accents
 * S = +full bladed wing/crown aura + small tavern-vermilion focal accents
 */
export function RankLayer({ rank }: LayerRankProps) {
    const isBOrHigher = rank === 'B' || rank === 'A' || rank === 'S';
    const isAOrHigher = rank === 'A' || rank === 'S';
    const isS = rank === 'S';

    return (
        <g>
            {/* Rank A & S: sharp bladed sunburst aura behind head (zero blur) */}
            {isAOrHigher && (
                <g>
                    <polygon points="120,6 125,38 115,38" className="fill-tavern-blush" />
                    <polygon points="84,18 104,45 96,50" className="fill-tavern-blush" />
                    <polygon points="156,18 144,50 136,45" className="fill-tavern-blush" />
                    <polygon points="62,46 92,62 87,70" className="fill-tavern-mauve" />
                    <polygon points="178,46 153,70 148,62" className="fill-tavern-mauve" />
                </g>
            )}

            {/* Rank S: full bladed wing aura + crown spikes + small vermilion focal accents */}
            {isS && (
                <g>
                    {/* Left & right bladed wing silhouettes behind shoulders */}
                    <polygon
                        points="18,40 72,58 84,82 32,74"
                        className="fill-tavern-blush stroke-tavern-cream"
                        strokeWidth="1.4"
                    />
                    <polygon
                        points="26,76 74,84 82,102 38,98"
                        className="fill-tavern-mauve stroke-tavern-cream"
                        strokeWidth="1.2"
                    />
                    <polygon
                        points="222,40 168,58 156,82 208,74"
                        className="fill-tavern-blush stroke-tavern-cream"
                        strokeWidth="1.4"
                    />
                    <polygon
                        points="214,76 166,84 158,102 202,98"
                        className="fill-tavern-mauve stroke-tavern-cream"
                        strokeWidth="1.2"
                    />
                    {/* Crown / crest halo spikes */}
                    <polygon points="120,2 127,26 113,26" className="fill-tavern-cream" />
                    <polygon points="94,10 107,32 97,36" className="fill-tavern-cream" />
                    <polygon points="146,10 143,36 133,32" className="fill-tavern-cream" />
                    {/* Small vermilion core accents (well under 8% area) */}
                    <polygon points="120,28 124,35 120,42 116,35" className="fill-tavern-vermilion" />
                </g>
            )}

            {/* Rank B+: chest & shoulder engraving trims in tavern-mauve */}
            {isBOrHigher && (
                <g>
                    <polygon
                        points="48,106 76,94 86,104 58,118"
                        className="fill-tavern-mauve stroke-tavern-cream"
                        strokeWidth="1.2"
                    />
                    <polygon
                        points="192,106 164,94 154,104 182,118"
                        className="fill-tavern-mauve stroke-tavern-cream"
                        strokeWidth="1.2"
                    />
                    <polyline
                        points="88,128 120,144 152,128"
                        fill="none"
                        className="stroke-tavern-mauve"
                        strokeWidth="2.4"
                    />
                </g>
            )}
        </g>
    );
}
