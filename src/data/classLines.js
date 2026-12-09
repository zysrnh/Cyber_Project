/**
 * 14 RPG Class Lines × 4 Ranks (C, B, A, S) = 56 classes.
 * Filled star count maps directly to rank: C=1, B=2, A=3, S=4.
 */
export const RANK_STARS = {
    C: 1,
    B: 2,
    A: 3,
    S: 4,
};

export const CLASS_LINES = [
    { id: 1, ranks: { C: { name: 'Warrior' }, B: { name: 'Berserker' }, A: { name: 'Warlord' }, S: { name: 'Conqueror' } } },
    { id: 2, ranks: { C: { name: 'Swordsman' }, B: { name: 'Myrmidon' }, A: { name: 'Blademaster' }, S: { name: 'Sovereign' } } },
    { id: 3, ranks: { C: { name: 'Squire' }, B: { name: 'Knight' }, A: { name: 'Paladin' }, S: { name: 'Templar' } } },
    { id: 4, ranks: { C: { name: 'Guard' }, B: { name: 'Sentinel' }, A: { name: 'Bulwark' }, S: { name: 'Juggernaut' } } },
    { id: 5, ranks: { C: { name: 'Apprentice' }, B: { name: 'Magus' }, A: { name: 'Arcanist' }, S: { name: 'Oracle' } } },
    { id: 6, ranks: { C: { name: 'Scholar' }, B: { name: 'Wizard' }, A: { name: 'Sage' }, S: { name: 'Luminary' } } },
    { id: 7, ranks: { C: { name: 'Archer' }, B: { name: 'Marksman' }, A: { name: 'Deadeye' }, S: { name: 'Hawkeye' } } },
    { id: 8, ranks: { C: { name: 'Scout' }, B: { name: 'Ranger' }, A: { name: 'Pathfinder' }, S: { name: 'Warden' } } },
    { id: 9, ranks: { C: { name: 'Thief' }, B: { name: 'Assassin' }, A: { name: 'Phantom' }, S: { name: 'Reaper' } } },
    { id: 10, ranks: { C: { name: 'Rogue' }, B: { name: 'Stalker' }, A: { name: 'Nightshade' }, S: { name: 'Wraith' } } },
    { id: 11, ranks: { C: { name: 'Acolyte' }, B: { name: 'Cleric' }, A: { name: 'Hierophant' }, S: { name: 'Seraph' } } },
    { id: 12, ranks: { C: { name: 'Brawler' }, B: { name: 'Pugilist' }, A: { name: 'Champion' }, S: { name: 'Titan' } } },
    { id: 13, ranks: { C: { name: 'Lancer' }, B: { name: 'Dragoon' }, A: { name: 'Valkyrie' }, S: { name: 'Centurion' } } },
    { id: 14, ranks: { C: { name: 'Conjurer' }, B: { name: 'Summoner' }, A: { name: 'Astral' }, S: { name: 'Paragon' } } },
];

export function getClassLine(lineId) {
    return CLASS_LINES.find((line) => line.id === lineId) ?? null;
}

export function getClassEntry(lineId, rank) {
    const line = getClassLine(lineId);
    if (!line || !line.ranks[rank]) return null;
    return {
        lineId: line.id,
        rank,
        name: line.ranks[rank].name,
        stars: RANK_STARS[rank],
    };
}

export function findClassByName(name) {
    const normalized = String(name).trim().toLowerCase();
    for (const line of CLASS_LINES) {
        for (const rank of ['C', 'B', 'A', 'S']) {
            if (line.ranks[rank].name.toLowerCase() === normalized) {
                return {
                    lineId: line.id,
                    rank,
                    name: line.ranks[rank].name,
                    stars: RANK_STARS[rank],
                };
            }
        }
    }
    return null;
}
