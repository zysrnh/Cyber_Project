export type ClassRank = 'C' | 'B' | 'A' | 'S';

export interface ClassRankEntry {
    name: string;
}

export interface ClassLine {
    id: number;
    ranks: Record<ClassRank, ClassRankEntry>;
}

export interface ResolvedClassEntry {
    lineId: number;
    rank: ClassRank;
    name: string;
    stars: 1 | 2 | 3 | 4;
}

export declare const RANK_STARS: Record<ClassRank, 1 | 2 | 3 | 4>;
export declare const CLASS_LINES: ClassLine[];
export declare function getClassLine(lineId: number): ClassLine | null;
export declare function getClassEntry(lineId: number, rank: ClassRank): ResolvedClassEntry | null;
export declare function findClassByName(name: string): ResolvedClassEntry | null;
