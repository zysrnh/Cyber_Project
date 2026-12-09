import { getClassEntry, type ClassRank } from '../../data/classLines.js';
import { BaseFigure } from './BaseFigure';
import { Line3KnightArt } from './line3/Line3KnightArt';

export interface ClassArtProps {
    line?: number;
    rank?: ClassRank;
    label?: string;
    className?: string;
}

/**
 * Modular pure flat-vector SVG class illustration.
 * Uses only tavern-* Tailwind tokens (zero gradients, blur, textures, or raster images).
 */
export function ClassArt({ line = 0, rank = 'C', label, className = '' }: ClassArtProps) {
    const resolvedEntry = line >= 1 && line <= 14 ? getClassEntry(line, rank) : null;
    const ariaLabel = label ?? resolvedEntry?.name ?? `Ilustrasi Class Rank ${rank}`;

    return (
        <svg
            viewBox="0 0 240 270"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={ariaLabel}
            className={`h-full w-full bg-transparent select-none ${className}`}
        >
            {line === 3 ? <Line3KnightArt rank={rank} /> : <BaseFigure rank={rank} />}
        </svg>
    );
}
