import type { ClassRank } from '../../../data/classLines.js';
import { BaseFigure } from '../BaseFigure';

export interface Line3KnightArtProps {
    rank: ClassRank;
}

/**
 * Line 3 Proof-of-Concept: Squire (C) -> Knight (B) -> Paladin (A) -> Templar (S).
 * Features: closed crested helm, faceted shield on left side, central downward greatsword,
 * and emblematic tabard — all strictly flat vector in tavern-* tokens.
 */
export function Line3KnightArt({ rank }: Line3KnightArtProps) {
    const isBOrHigher = rank === 'B' || rank === 'A' || rank === 'S';
    const isAOrHigher = rank === 'A' || rank === 'S';
    const isS = rank === 'S';

    return (
        <g>
            {/* Base symmetrical figure + RankLayer aura/shoulder trims (placeholder head/sword disabled) */}
            <BaseFigure rank={rank} showPlaceholderWeapon={false} />

            {/* 1. Emblematic Tabard (chest-to-waist surcoat heraldry) */}
            <g>
                <polygon
                    points="92,190 148,190 156,270 84,270"
                    className={
                        isS
                            ? 'fill-tavern-dusk stroke-tavern-cream'
                            : isAOrHigher
                              ? 'fill-tavern-dusk stroke-tavern-blush'
                              : 'fill-tavern-night stroke-tavern-cream'
                    }
                    strokeWidth="1.8"
                />
                {/* Heraldic shield-cross emblem on tabard */}
                <polygon
                    points="120,214 140,232 120,260 100,232"
                    className={
                        isS
                            ? 'fill-tavern-blush stroke-tavern-cream'
                            : isAOrHigher
                              ? 'fill-tavern-mauve stroke-tavern-cream'
                              : isBOrHigher
                                ? 'fill-tavern-dusk stroke-tavern-mauve'
                                : 'fill-tavern-night stroke-tavern-cream'
                    }
                    strokeWidth="1.6"
                />
                {isBOrHigher && (
                    <polygon
                        points="120,223 130,234 120,249 110,234"
                        className={isS ? 'fill-tavern-vermilion' : 'fill-tavern-cream'}
                    />
                )}
            </g>

            {/* 2. Faceted Shield mounted/held on the left side */}
            <g>
                <polygon
                    points={
                        isAOrHigher
                            ? '14,132 54,122 68,144 60,214 34,242 14,208'
                            : '18,140 52,132 62,150 56,208 36,232 18,204'
                    }
                    className="fill-tavern-night stroke-tavern-cream"
                    strokeWidth="2"
                    strokeLinejoin="miter"
                />
                {/* Faceted left/right planes */}
                <polygon
                    points={
                        isAOrHigher
                            ? '14,132 37,128 34,242 14,208'
                            : '18,140 36,136 36,232 18,204'
                    }
                    className={
                        isS
                            ? 'fill-tavern-mauve'
                            : isAOrHigher
                              ? 'fill-tavern-dusk'
                              : 'fill-tavern-dusk'
                    }
                />
                <polygon
                    points={
                        isAOrHigher
                            ? '37,128 54,122 68,144 60,214 34,242'
                            : '36,136 52,132 62,150 56,208 36,232'
                    }
                    className={isBOrHigher ? 'fill-tavern-mauve/55' : 'fill-tavern-night'}
                />
                {/* Shield inner ridge & emblem */}
                <line
                    x1="36"
                    y1={isAOrHigher ? '128' : '136'}
                    x2="35"
                    y2={isAOrHigher ? '238' : '228'}
                    className="stroke-tavern-cream"
                    strokeWidth="1.8"
                />
                {isBOrHigher && (
                    <polygon
                        points="36,158 49,174 36,194 24,174"
                        className={
                            isS
                                ? 'fill-tavern-vermilion stroke-tavern-cream'
                                : isAOrHigher
                                  ? 'fill-tavern-blush stroke-tavern-cream'
                                  : 'fill-tavern-cream'
                        }
                        strokeWidth="1.4"
                    />
                )}
            </g>

            {/* 3. Central Downward Greatsword (pommel above upper gauntlet, blade down through bottom) */}
            <g>
                {/* Pommel & grip */}
                <polygon
                    points="120,114 128,124 120,134 112,124"
                    className={isS ? 'fill-tavern-vermilion stroke-tavern-cream' : 'fill-tavern-cream stroke-tavern-night'}
                    strokeWidth="1.6"
                />
                <rect
                    x="116"
                    y="133"
                    width="8"
                    height="56"
                    className="fill-tavern-dusk stroke-tavern-cream"
                    strokeWidth="1.6"
                />

                {/* Crossguard — escalates from straight bar (C) -> notched (B) -> winged (A/S) */}
                {rank === 'C' && (
                    <polygon
                        points="88,188 152,188 146,198 94,198"
                        className="fill-tavern-cream stroke-tavern-night"
                        strokeWidth="1.4"
                    />
                )}
                {rank === 'B' && (
                    <polygon
                        points="78,184 102,190 138,190 162,184 152,202 88,202"
                        className="fill-tavern-mauve stroke-tavern-cream"
                        strokeWidth="1.8"
                    />
                )}
                {rank === 'A' && (
                    <polygon
                        points="68,180 98,190 142,190 172,180 156,206 120,212 84,206"
                        className="fill-tavern-blush stroke-tavern-cream"
                        strokeWidth="2"
                    />
                )}
                {rank === 'S' && (
                    <g>
                        <polygon
                            points="60,176 96,190 144,190 180,176 162,210 120,218 78,210"
                            className="fill-tavern-cream stroke-tavern-night"
                            strokeWidth="1.8"
                        />
                        <polygon points="120,191 127,201 120,211 113,201" className="fill-tavern-vermilion" />
                    </g>
                )}

                {/* Broad blade facets pointing straight down */}
                <polygon
                    points="108,200 120,200 120,270 111,270"
                    className={isAOrHigher ? 'fill-tavern-cream' : 'fill-tavern-blush'}
                />
                <polygon
                    points="120,200 132,200 129,270 120,270"
                    className={isBOrHigher ? 'fill-tavern-mauve' : 'fill-tavern-dusk'}
                />
                <line x1="120" y1="202" x2="120" y2="270" className="stroke-tavern-night" strokeWidth="1.8" />
                <polygon
                    points="108,200 132,200 129,270 111,270"
                    fill="none"
                    className="stroke-tavern-cream"
                    strokeWidth="1.8"
                />
            </g>

            {/* Re-draw gauntleted fists over sword grip so fingers wrap cleanly around hilt */}
            <g>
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

            {/* 4. Closed Crested Helm (glowing cream plates + faceted shadow + rank-evolving crest) */}
            <g>
                {/* Rank B: twin curved plume side-fins */}
                {rank === 'B' && (
                    <g>
                        <polygon points="82,42 100,52 96,68 78,60" className="fill-tavern-mauve stroke-tavern-cream" strokeWidth="1.4" />
                        <polygon points="158,42 140,52 144,68 162,60" className="fill-tavern-mauve stroke-tavern-cream" strokeWidth="1.4" />
                    </g>
                )}

                {/* Rank A & S: tall winged helm plumes */}
                {isAOrHigher && (
                    <g>
                        <polygon
                            points="64,22 98,46 94,74 72,56"
                            className={isS ? 'fill-tavern-cream stroke-tavern-night' : 'fill-tavern-blush stroke-tavern-cream'}
                            strokeWidth="1.6"
                        />
                        <polygon
                            points="176,22 142,46 146,74 168,56"
                            className={isS ? 'fill-tavern-cream stroke-tavern-night' : 'fill-tavern-blush stroke-tavern-cream'}
                            strokeWidth="1.6"
                        />
                    </g>
                )}

                {/* Central helm crest fin */}
                <polygon
                    points={
                        isS
                            ? '120,12 128,46 112,46'
                            : isAOrHigher
                              ? '120,20 126,46 114,46'
                              : isBOrHigher
                                ? '120,26 125,46 115,46'
                                : '120,34 124,48 116,48'
                    }
                    className={isS ? 'fill-tavern-vermilion stroke-tavern-cream' : 'fill-tavern-blush stroke-tavern-cream'}
                    strokeWidth="1.5"
                />

                {/* Closed helm shell (left lit half cream, right shaded half blush/mauve) */}
                <polygon
                    points="94,54 120,40 120,108 100,98 92,76"
                    className="fill-tavern-cream stroke-tavern-cream"
                    strokeWidth="1.6"
                />
                <polygon
                    points="120,40 146,54 148,76 140,98 120,108"
                    className={rank === 'C' ? 'fill-tavern-mauve stroke-tavern-cream' : 'fill-tavern-blush stroke-tavern-cream'}
                    strokeWidth="1.6"
                />

                {/* Cheek guards & brow ridge */}
                <polygon
                    points="96,56 120,64 144,56 138,48 120,54 102,48"
                    className={isS ? 'fill-tavern-night stroke-tavern-cream' : 'fill-tavern-dusk stroke-tavern-cream'}
                    strokeWidth="1.4"
                />

                {/* Closed visor slits + vertical breather */}
                <polygon points="101,67 116,71 103,75" className="fill-tavern-night" />
                <polygon points="139,67 124,71 137,75" className="fill-tavern-night" />
                <polygon points="118,72 122,72 120,102" className="fill-tavern-night" />

                {/* Rank S small glowing crest jewel on brow */}
                {isS && <polygon points="120,48 124,54 120,60 116,54" className="fill-tavern-vermilion" />}
            </g>
        </g>
    );
}
