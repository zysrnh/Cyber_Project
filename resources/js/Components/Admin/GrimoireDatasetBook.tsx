import { useMemo, useState } from 'react';
import { BookOpen, Layers, Lock, Sparkles, Star } from 'lucide-react';
import {
    FantasyGrimoireBook,
    type GrimoireBookmarkTab,
} from '@/Components/Admin/FantasyGrimoireBook';
import type { UiMode } from '@/types/auth';

export interface RpgClassLineItem {
    id: number;
    lineNumber: number;
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
    isActive: boolean;
}

export type ThemeDifficulty = 'basic' | 'advance' | 'expert';

export interface ProjectThemeItem {
    id: number;
    title: string;
    category: string;
    difficulty: ThemeDifficulty;
    weight: number;
    description: string;
    isActive: boolean;
}

interface GrimoireDatasetBookProps {
    mode: UiMode;
    classLines: RpgClassLineItem[];
    projectThemes: ProjectThemeItem[];
}

type BookChapter = 'classes' | 'themes';
type ClassRankKey = 'C' | 'B' | 'A' | 'S';

const ROMAN_NUMERALS = [
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
    'XIII',
    'XIV',
    'XV',
];

const RANK_META: Record<
    ClassRankKey,
    { stars: number; titleRpg: string; titleNormal: string; subtitle: string }
> = {
    C: {
        stars: 1,
        titleRpg: 'Inisiasi Awal',
        titleNormal: 'Tingkat Dasar',
        subtitle: 'Wujud pemula yang terbuka saat Traveler menerima kartu pertama.',
    },
    B: {
        stars: 2,
        titleRpg: 'Kebangkitan Pertama',
        titleNormal: 'Tingkat Menengah',
        subtitle: 'Terbuka setelah menyelesaikan rangkaian Quest & ujian fondasi pertama.',
    },
    A: {
        stars: 3,
        titleRpg: 'Penguasaan Lanjut',
        titleNormal: 'Tingkat Lanjut',
        subtitle: 'Terbuka setelah menaklukkan tantangan proyek kompleks & evaluasi Mentor.',
    },
    S: {
        stars: 4,
        titleRpg: 'Puncak Legenda',
        titleNormal: 'Tingkat Mahir',
        subtitle: 'Wujud tertinggi yang ditempa melalui Boss Battle di hadapan Penilai Utama.',
    },
};

const DIFFICULTY_INK: Record<ThemeDifficulty, { label: string; accent: string }> = {
    basic: { label: 'Basic', accent: 'text-[#1E5631] border-[#1E5631]/50' },
    advance: { label: 'Advance', accent: 'text-[#7A440B] border-[#7A440B]/50' },
    expert: { label: 'Expert', accent: 'text-[#7A1E1E] border-[#7A1E1E]/50' },
};

function toRoman(num: number): string {
    return ROMAN_NUMERALS[num - 1] ?? String(num);
}

function getRankName(line: RpgClassLineItem, rank: ClassRankKey): string {
    switch (rank) {
        case 'C':
            return line.rankCName;
        case 'B':
            return line.rankBName;
        case 'A':
            return line.rankAName;
        case 'S':
            return line.rankSName;
    }
}

export function GrimoireDatasetBook({
    mode,
    classLines,
    projectThemes,
}: GrimoireDatasetBookProps) {
    const [chapter, setChapter] = useState<BookChapter>('classes');
    const [classIndex, setClassIndex] = useState(0);
    const [selectedRank, setSelectedRank] = useState<ClassRankKey>('C');
    const [difficultyFilter, setDifficultyFilter] = useState<'all' | ThemeDifficulty>('all');
    const [selectedThemeId, setSelectedThemeId] = useState<number | null>(
        projectThemes[0]?.id ?? null,
    );

    const activeLine = classLines[classIndex] ?? classLines[0] ?? null;

    const filteredThemes = useMemo(() => {
        if (difficultyFilter === 'all') return projectThemes;
        return projectThemes.filter((t) => t.difficulty === difficultyFilter);
    }, [projectThemes, difficultyFilter]);

    const activeTheme =
        filteredThemes.find((t) => t.id === selectedThemeId) ?? filteredThemes[0] ?? null;

    const bookmarks: GrimoireBookmarkTab[] = [
        {
            id: 'classes',
            label: mode === 'rpg' ? 'Bab I · 14 Jalur Class' : 'Bab I · Master Jalur',
            shortLabel: 'Class',
            icon: <Sparkles className="h-3.5 w-3.5" />,
        },
        {
            id: 'themes',
            label: mode === 'rpg' ? 'Bab II · Dataset Tema' : 'Bab II · Tema Proyek',
            shortLabel: 'Tema',
            icon: <Layers className="h-3.5 w-3.5" />,
        },
    ];

    const handlePrevClass = () => {
        if (classIndex <= 0) return;
        setClassIndex((prev) => prev - 1);
        setSelectedRank('C');
    };

    const handleNextClass = () => {
        if (classIndex >= classLines.length - 1) return;
        setClassIndex((prev) => prev + 1);
        setSelectedRank('C');
    };

    // ==================== CHAPTER 1: 14 CLASS LINES ENCYCLOPEDIA ====================
    const classLeftPage = activeLine ? (
        <div className="flex h-full flex-col justify-between py-0.5">
            {/* Top Roman Header */}
            <p className="text-center font-cinzel text-[10px] font-bold uppercase tracking-[0.22em] text-[#7A351E] shrink-0">
                {mode === 'rpg'
                    ? `Arkanum Jalur ${toRoman(activeLine.lineNumber)}`
                    : `Master Jalur #${activeLine.lineNumber}`}
            </p>

            {/* FULL-PAGE CHARACTER SHOWCASE (filling the entire middle page area with arcane effects) */}
            <div className="relative my-1.5 flex-1 min-h-[290px] w-full flex flex-col items-center justify-end overflow-hidden">
                {/* Pulsing golden-sepia arcane aura behind character */}
                <div
                    aria-hidden="true"
                    className="grimoire-aura-pulse pointer-events-none absolute inset-x-[4%] inset-y-[6%] rounded-full"
                    style={{
                        background:
                            'radial-gradient(circle at 50% 48%, rgba(212, 152, 68, 0.38) 0%, rgba(164, 108, 44, 0.16) 44%, transparent 72%)',
                    }}
                />

                {/* Slow-rotating antique compass / magic circle SVG */}
                <svg
                    viewBox="0 0 240 240"
                    aria-hidden="true"
                    className="grimoire-rune-spin pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] max-w-[270px] aspect-square text-[#7A4E24]/30"
                >
                    <circle cx="120" cy="120" r="108" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    <circle
                        cx="120"
                        cy="120"
                        r="96"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeDasharray="4 6"
                    />
                    <polygon
                        points="120,14 134,106 226,120 134,134 120,226 106,134 14,120 106,106"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.9"
                    />
                    <rect
                        x="48"
                        y="48"
                        width="144"
                        height="144"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.8"
                        transform="rotate(45 120 120)"
                    />
                </svg>

                {/* Subtle floating golden ink sparks around character */}
                {[
                    { left: '14%', top: '20%', delay: '0s', size: 6 },
                    { left: '84%', top: '24%', delay: '0.9s', size: 5 },
                    { left: '18%', top: '58%', delay: '1.7s', size: 4 },
                    { left: '82%', top: '54%', delay: '2.3s', size: 6 },
                ].map((spark, i) => (
                    <span
                        key={i}
                        aria-hidden="true"
                        className="grimoire-spark-float pointer-events-none absolute rotate-45 bg-[#9E6524]/70"
                        style={{
                            left: spark.left,
                            top: spark.top,
                            width: `${spark.size}px`,
                            height: `${spark.size}px`,
                            animationDelay: spark.delay,
                        }}
                    />
                ))}

                {/* LARGE FULL-WIDTH CHARACTER PORTRAIT filling the page height */}
                <div
                    className="relative z-10 w-full h-[90%] flex items-end justify-center overflow-hidden"
                    style={{
                        WebkitMaskImage:
                            'linear-gradient(to bottom, black 0%, black 76%, transparent 95%)',
                        maskImage:
                            'linear-gradient(to bottom, black 0%, black 76%, transparent 95%)',
                    }}
                >
                    <img
                        src={`/landing/cards/layers/${activeLine.slug}-char.webp`}
                        alt={getRankName(activeLine, selectedRank)}
                        draggable={false}
                        className={`h-[138%] w-auto max-w-none translate-y-[12%] object-contain object-bottom transition-all duration-300 ${
                            selectedRank === 'C'
                                ? 'drop-shadow-[0_12px_20px_rgba(32,16,6,0.38)]'
                                : 'brightness-[0.14] sepia-[0.45] opacity-78'
                        }`}
                    />
                </div>

                {/* Sealed rank ink crest for Rank B / A / S */}
                {selectedRank !== 'C' && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-20">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4A15A]/85 bg-[#1F120A]/88 text-[#F6E3B0] shadow-[0_8px_20px_rgba(0,0,0,0.7)]">
                            <Lock className="h-5 w-5" />
                        </span>
                        <span className="mt-2 rounded-[2px] border border-[#D4A15A]/70 bg-[#1F120A]/88 px-3 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0]">
                            Segel Rank {selectedRank}
                        </span>
                    </div>
                )}

                {/* Separated Nameplate & Stars floating gently at the feathered bottom of the portrait */}
                <div className="relative z-20 -mt-5 pb-1 flex flex-col items-center text-center">
                    <div className="flex items-center gap-2.5">
                        <span className="h-[1px] w-7 bg-[#6E4A2E]/60" />
                        <p className="font-cinzel text-base xl:text-lg font-bold uppercase tracking-[0.18em] text-[#1E0F08] drop-shadow-[0_1px_4px_rgba(243,229,200,0.95)]">
                            {getRankName(activeLine, selectedRank)}
                        </p>
                        <span className="h-[1px] w-7 bg-[#6E4A2E]/60" />
                    </div>
                    <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[#8A541C]">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                    i < RANK_META[selectedRank].stars
                                        ? 'fill-[#8A541C] text-[#8A541C]'
                                        : 'text-[#8A541C]/28'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Ink Rank Selector (C / B / A / S) */}
            <div className="shrink-0 border-t border-[#6E4A2E]/30 pt-2">
                <div className="grid grid-cols-4 gap-1">
                    {(['C', 'B', 'A', 'S'] as const).map((rank) => {
                        const isSelected = selectedRank === rank;
                        return (
                            <button
                                key={rank}
                                type="button"
                                onClick={() => setSelectedRank(rank)}
                                className={`py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] border-b-2 transition-colors cursor-pointer ${
                                    isSelected
                                        ? 'border-[#7A2A16] text-[#5B1A0B]'
                                        : 'border-transparent text-[#6E4A2E]/80 hover:text-[#2B170D] hover:border-[#6E4A2E]/40'
                                }`}
                            >
                                Rank {rank}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    ) : (
        <p className="my-auto text-center italic text-sm text-[#5C3A24]">
            Belum ada catatan jalur class pada kitab ini.
        </p>
    );

    const classRightPage = activeLine ? (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    {mode === 'rpg' ? 'Risalah Evolusi & Lore' : 'Spesifikasi Jalur Kompetensi'}
                </p>
                <h2 className="mt-1 font-cinzel text-xl xl:text-2xl font-bold uppercase tracking-[0.08em] text-[#1E0F08] leading-tight">
                    {getRankName(activeLine, selectedRank)}
                </h2>
                <p className="mt-0.5 text-sm italic text-[#5C3A24]">
                    {activeLine.domainFocus} —{' '}
                    {mode === 'rpg'
                        ? RANK_META[selectedRank].titleRpg
                        : RANK_META[selectedRank].titleNormal}
                </p>

                <div className="my-3 h-[1px] w-full bg-gradient-to-r from-[#6E4A2E]/65 via-[#6E4A2E]/35 to-transparent" />

                {/* Drop-cap fantasy manuscript description */}
                <p className="manuscript-dropcap text-[15px] xl:text-[16px] leading-relaxed text-[#2B170D]">
                    {mode === 'rpg'
                        ? activeLine.descriptionRpg ||
                          'Jalur tempur pilihan bagi pengelana CyberTavern untuk menempa keahlian inti mereka.'
                        : activeLine.descriptionNormal ||
                          'Jalur pengembangan proyek terarah sesuai minat dan tingkat kompetensi siswa.'}
                </p>

                <p className="mt-3 text-[13px] italic leading-relaxed text-[#5C3A24]">
                    “{RANK_META[selectedRank].subtitle}”
                </p>

                {/* Evolution Ladder in Manuscript Ink */}
                <div className="mt-4 border-t border-[#6E4A2E]/30 pt-3">
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#6E4A2E]">
                        {mode === 'rpg' ? 'Jenjang Evolusi Kartu' : 'Tahapan Peningkatan'}
                    </p>
                    <ol className="mt-2 space-y-1.5">
                        {(['C', 'B', 'A', 'S'] as const).map((rank) => {
                            const name = getRankName(activeLine, rank);
                            const isCurrent = selectedRank === rank;
                            return (
                                <li key={rank}>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedRank(rank)}
                                        className={`w-full flex items-baseline gap-2 text-left cursor-pointer transition-colors ${
                                            isCurrent
                                                ? 'text-[#6B1F0E] font-bold'
                                                : 'text-[#3D2415]/85 hover:text-[#1E0F08]'
                                        }`}
                                    >
                                        <span className="font-cinzel text-[10px] uppercase tracking-[0.12em] w-14 shrink-0">
                                            Rank {rank}
                                        </span>
                                        <span className="flex-1 border-b border-dotted border-[#6E4A2E]/40" />
                                        <span className="font-cinzel text-xs uppercase tracking-[0.1em]">
                                            {name}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </div>

            {/* Subtle Roman Index Strip to see position across the 14 paths */}
            <div className="mt-4 border-t border-[#6E4A2E]/25 pt-2 flex items-center justify-between text-[11px] italic text-[#6E4A2E]">
                <span>
                    Status Segel:{' '}
                    <strong className="not-italic font-cinzel text-[10px] uppercase text-[#1E5631]">
                        {activeLine.isActive ? 'Aktif' : 'Tersegel'}
                    </strong>
                </span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em]">
                    Jalur {classIndex + 1} / {classLines.length}
                </span>
            </div>
        </div>
    ) : null;

    // ==================== CHAPTER 2: PROJECT THEMES CATALOG ====================
    const themesLeftPage = (
        <div className="flex h-full flex-col py-1">
            <div className="border-b border-[#6E4A2E]/40 pb-2">
                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A351E]">
                    Bab II · Bank Topik Kuesioner
                </p>
                <h2 className="mt-0.5 font-cinzel text-lg font-bold uppercase tracking-[0.08em] text-[#1E0F08]">
                    {mode === 'rpg' ? 'Dataset Tema Quest' : 'Dataset Tema Proyek'}
                </h2>

                <div className="mt-2 flex flex-wrap gap-3">
                    {(['all', 'basic', 'advance', 'expert'] as const).map((lvl) => (
                        <button
                            key={lvl}
                            type="button"
                            onClick={() => setDifficultyFilter(lvl)}
                            className={`font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] pb-0.5 border-b-2 cursor-pointer transition-colors ${
                                difficultyFilter === lvl
                                    ? 'border-[#7A2A16] text-[#5B1A0B]'
                                    : 'border-transparent text-[#6E4A2E]/80 hover:text-[#2B170D]'
                            }`}
                        >
                            {lvl === 'all' ? `Semua (${projectThemes.length})` : lvl}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-2.5 flex-1 divide-y divide-[#6E4A2E]/25">
                {filteredThemes.length === 0 ? (
                    <p className="py-8 text-center italic text-sm text-[#6E4A2E]">
                        Belum ada catatan tema pada tingkat ini.
                    </p>
                ) : (
                    filteredThemes.map((item, idx) => {
                        const isSelected = activeTheme?.id === item.id;
                        const diff = DIFFICULTY_INK[item.difficulty];
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedThemeId(item.id)}
                                className={`w-full py-2.5 text-left transition-colors cursor-pointer ${
                                    isSelected
                                        ? 'pl-2.5 border-l-2 border-[#7A2A16] text-[#1E0F08]'
                                        : 'pl-1 text-[#3D2415] hover:pl-2 hover:text-[#1E0F08]'
                                }`}
                            >
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="font-cinzel text-xs font-bold leading-snug">
                                        {idx + 1}. {item.title}
                                    </span>
                                    <span
                                        className={`shrink-0 border-b font-cinzel text-[9px] font-bold uppercase tracking-[0.12em] ${diff.accent}`}
                                    >
                                        {diff.label}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-xs italic text-[#6E4A2E]">
                                    {item.category} · Bobot {item.weight}
                                </p>
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );

    const themesRightPage = activeTheme ? (
        <div className="flex h-full flex-col justify-between py-1">
            <div>
                <div className="flex items-center gap-2 text-[#7A351E]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.2em]">
                        {activeTheme.category}
                    </p>
                </div>

                <h3 className="mt-1.5 font-cinzel text-xl font-bold leading-snug text-[#1E0F08]">
                    {activeTheme.title}
                </h3>

                <div className="mt-2.5 flex items-center gap-4 text-xs border-y border-[#6E4A2E]/30 py-2">
                    <span>
                        Tingkat:{' '}
                        <strong
                            className={`font-cinzel text-[11px] uppercase ${DIFFICULTY_INK[activeTheme.difficulty].accent}`}
                        >
                            {DIFFICULTY_INK[activeTheme.difficulty].label}
                        </strong>
                    </span>
                    <span className="text-[#6E4A2E]/40">|</span>
                    <span>
                        Bobot Kuesioner:{' '}
                        <strong className="font-cinzel text-xs text-[#2B170D]">
                            {activeTheme.weight} Poin
                        </strong>
                    </span>
                </div>

                <p className="mt-4 manuscript-dropcap text-[15px] xl:text-[16px] leading-relaxed text-[#2B170D]">
                    {activeTheme.description ||
                        'Topik proyek rekomendasi kuesioner untuk mencocokkan minat Traveler dengan tantangan nyata.'}
                </p>
            </div>

            <div className="border-t border-[#6E4A2E]/25 pt-2.5 flex items-center justify-between text-xs italic text-[#6E4A2E]">
                <span>Katalog Raw · Mode Baca</span>
                <span className="font-cinzel not-italic text-[10px] uppercase tracking-[0.14em] text-[#1E5631]">
                    {activeTheme.isActive ? 'Tersedia di Kuesioner' : 'Diarsipkan'}
                </span>
            </div>
        </div>
    ) : (
        <p className="my-auto text-center italic text-sm text-[#6E4A2E]">
            Pilih salah satu tema di halaman kiri untuk membaca rinciannya.
        </p>
    );

    return (
        <div className="desk-paper-enter relative w-full lg:pl-16 xl:pl-24">
            {/* Chapter Switcher Pills (visible across desktop & mobile so switching Class <-> Tema is crystal clear) */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-5">
                {bookmarks.map((tab) => {
                    const active = chapter === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setChapter(tab.id as BookChapter)}
                            className={`relative font-cinzel text-[11px] font-bold uppercase tracking-[0.16em] pb-1 transition-colors cursor-pointer drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
                                active
                                    ? 'text-[#F6E3B0]'
                                    : 'text-[#F5EFE6]/65 hover:text-[#F6E3B0]'
                            }`}
                        >
                            {tab.label}
                            {active && (
                                <img
                                    src="/landing/ui/nav-active-star.webp"
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="pointer-events-none select-none absolute -bottom-2.5 left-1/2 h-3 w-3 -translate-x-1/2"
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            <FantasyGrimoireBook
                leftPage={chapter === 'classes' ? classLeftPage : themesLeftPage}
                rightPage={chapter === 'classes' ? classRightPage : themesRightPage}
                bookmarks={bookmarks}
                activeBookmarkId={chapter}
                onSelectBookmark={(id) => setChapter(id as BookChapter)}
                canPrev={chapter === 'classes' && classIndex > 0}
                canNext={chapter === 'classes' && classIndex < classLines.length - 1}
                onPrevPage={handlePrevClass}
                onNextPage={handleNextClass}
                pageLabel={
                    chapter === 'classes' && classLines.length > 0
                        ? `${toRoman(classIndex + 1)} / ${toRoman(classLines.length)}`
                        : `${filteredThemes.length} Tema`
                }
                spreadKey={`${chapter}-${classIndex}`}
            />
        </div>
    );
}
