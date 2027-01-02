export type ClassRank = 'C' | 'B' | 'A' | 'S';

const promotedSlugs = new Set([
    'warrior', 'swordsman', 'squire', 'guard', 'apprentice', 'scholar',
    'archer', 'scout', 'thief', 'rogue', 'acolyte', 'brawler', 'lancer', 'conjurer',
]);

export function classCardSrc(slug: string, rank: ClassRank): string {
    if ((rank === 'B' || rank === 'A') && promotedSlugs.has(slug)) {
        return `/landing/cards/full/${rank.toLowerCase()}-${slug}.webp`;
    }

    return `/landing/cards/full/${slug}.webp`;
}
