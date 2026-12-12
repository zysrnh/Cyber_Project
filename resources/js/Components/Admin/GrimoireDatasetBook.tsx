import React, { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { BookOpen, Layers, Plus, Power, Search, Sparkles, Trash2 } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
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

interface ClassFormState {
    id: number | null;
    line_number: string;
    rank_c_name: string;
    rank_b_name: string;
    rank_a_name: string;
    rank_s_name: string;
    domain_focus: string;
    description_rpg: string;
    description_normal: string;
}

interface ThemeFormState {
    id: number | null;
    title: string;
    category: string;
    difficulty: ThemeDifficulty;
    weight: string;
    description: string;
}

const DIFFICULTY_META: Record<ThemeDifficulty, { label: string; badgeClass: string }> = {
    basic: {
        label: 'Basic',
        badgeClass: 'border-[#2E6B47]/60 bg-[#D7ECD9] text-[#1A4D2F]',
    },
    advance: {
        label: 'Advance',
        badgeClass: 'border-[#8C5B1A]/60 bg-[#F3E2BA] text-[#5C3908]',
    },
    expert: {
        label: 'Expert',
        badgeClass: 'border-[#8A2C2C]/60 bg-[#F2D2CE] text-[#661919]',
    },
};

function classLineToForm(item: RpgClassLineItem): ClassFormState {
    return {
        id: item.id,
        line_number: String(item.lineNumber),
        rank_c_name: item.rankCName,
        rank_b_name: item.rankBName,
        rank_a_name: item.rankAName,
        rank_s_name: item.rankSName,
        domain_focus: item.domainFocus,
        description_rpg: item.descriptionRpg,
        description_normal: item.descriptionNormal,
    };
}

function themeToForm(item: ProjectThemeItem): ThemeFormState {
    return {
        id: item.id,
        title: item.title,
        category: item.category,
        difficulty: item.difficulty,
        weight: String(item.weight),
        description: item.description,
    };
}

export function GrimoireDatasetBook({
    mode,
    classLines,
    projectThemes,
}: GrimoireDatasetBookProps) {
    const [chapter, setChapter] = useState<BookChapter>('classes');
    const [searchQuery, setSearchQuery] = useState('');
    const [difficultyFilter, setDifficultyFilter] = useState<'all' | ThemeDifficulty>('all');
    const [submitting, setSubmitting] = useState(false);

    const [classForm, setClassForm] = useState<ClassFormState>(() =>
        classLines[0]
            ? classLineToForm(classLines[0])
            : {
                  id: null,
                  line_number: '1',
                  rank_c_name: '',
                  rank_b_name: '',
                  rank_a_name: '',
                  rank_s_name: '',
                  domain_focus: '',
                  description_rpg: '',
                  description_normal: '',
              },
    );

    const [themeForm, setThemeForm] = useState<ThemeFormState>(() =>
        projectThemes[0]
            ? themeToForm(projectThemes[0])
            : {
                  id: null,
                  title: '',
                  category: '',
                  difficulty: 'basic',
                  weight: '10',
                  description: '',
              },
    );

    const filteredClasses = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return classLines;
        return classLines.filter((item) =>
            [
                String(item.lineNumber),
                item.rankCName,
                item.rankBName,
                item.rankAName,
                item.rankSName,
                item.domainFocus,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [classLines, searchQuery]);

    const filteredThemes = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return projectThemes.filter((item) => {
            if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) {
                return false;
            }
            if (!q) return true;
            return `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(q);
        });
    }, [projectThemes, searchQuery, difficultyFilter]);

    const startNewClass = () => {
        const nextNum =
            classLines.length > 0 ? Math.max(...classLines.map((c) => c.lineNumber)) + 1 : 1;
        setClassForm({
            id: null,
            line_number: String(nextNum),
            rank_c_name: '',
            rank_b_name: '',
            rank_a_name: '',
            rank_s_name: '',
            domain_focus: '',
            description_rpg: '',
            description_normal: '',
        });
    };

    const startNewTheme = () => {
        setThemeForm({
            id: null,
            title: '',
            category: '',
            difficulty: 'basic',
            weight: '10',
            description: '',
        });
    };

    const submitClassForm = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const payload = {
            line_number: Number(classForm.line_number),
            rank_c_name: classForm.rank_c_name,
            rank_b_name: classForm.rank_b_name,
            rank_a_name: classForm.rank_a_name,
            rank_s_name: classForm.rank_s_name,
            domain_focus: classForm.domain_focus,
            description_rpg: classForm.description_rpg,
            description_normal: classForm.description_normal,
        };

        const options = {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setSubmitting(false),
        };

        if (classForm.id) {
            router.put(`/admin/classes/${classForm.id}`, payload, options);
        } else {
            router.post('/admin/classes', payload, {
                ...options,
                onSuccess: () => startNewClass(),
            });
        }
    };

    const submitThemeForm = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const payload = {
            title: themeForm.title,
            category: themeForm.category,
            difficulty: themeForm.difficulty,
            weight: Number(themeForm.weight),
            description: themeForm.description,
        };

        const options = {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setSubmitting(false),
        };

        if (themeForm.id) {
            router.put(`/admin/themes/${themeForm.id}`, payload, options);
        } else {
            router.post('/admin/themes', payload, {
                ...options,
                onSuccess: () => startNewTheme(),
            });
        }
    };

    const toggleClass = (item: RpgClassLineItem) => {
        router.patch(
            `/admin/classes/${item.id}/toggle`,
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    const deleteClass = (item: RpgClassLineItem) => {
        if (!window.confirm(`Hapus jalur Class #${item.lineNumber} (${item.rankCName})?`)) return;
        router.delete(`/admin/classes/${item.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                if (classForm.id === item.id) startNewClass();
            },
        });
    };

    const toggleTheme = (item: ProjectThemeItem) => {
        router.patch(
            `/admin/themes/${item.id}/toggle`,
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    const deleteTheme = (item: ProjectThemeItem) => {
        if (!window.confirm(`Hapus tema proyek "${item.title}"?`)) return;
        router.delete(`/admin/themes/${item.id}`, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                if (themeForm.id === item.id) startNewTheme();
            },
        });
    };

    const selectedClassObj = classLines.find((c) => c.id === classForm.id) ?? null;
    const selectedThemeObj = projectThemes.find((t) => t.id === themeForm.id) ?? null;

    const inputClass =
        'w-full rounded-[3px] border border-[#7A5434]/55 bg-[#FAF1DF]/90 px-2.5 py-1.5 text-xs text-[#23130B] placeholder:text-[#7E5D43] focus:border-[#7A351E] focus:outline-none';
    const labelClass = 'block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5C3A24] mb-1';

    return (
        <div className="desk-paper-enter relative mx-auto w-full max-w-[1160px] lg:pl-16 xl:pl-24">
            {/* Chapter Switcher Strip (mobile + clear bookmark legend) */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <WoodButton
                        variant="compact"
                        aria-pressed={chapter === 'classes'}
                        onClick={() => {
                            setChapter('classes');
                            setSearchQuery('');
                        }}
                    >
                        {mode === 'rpg' ? `Jalur Class (${classLines.length})` : `Master Jalur (${classLines.length})`}
                    </WoodButton>
                    <WoodButton
                        variant="compact"
                        aria-pressed={chapter === 'themes'}
                        onClick={() => {
                            setChapter('themes');
                            setSearchQuery('');
                        }}
                    >
                        {mode === 'rpg' ? `Dataset Tema (${projectThemes.length})` : `Tema Proyek (${projectThemes.length})`}
                    </WoodButton>
                </div>

                <p className="hidden sm:block font-cinzel text-[11px] uppercase tracking-[0.14em] text-[#F6E3B0]/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                    {mode === 'rpg' ? 'Grimoire Pustaka Game Master' : 'Katalog Master Class & Tema'}
                </p>
            </div>

            {/* Open Leather Grimoire Spread (grimoire-open.webp) */}
            <div
                className="relative w-full text-[#261710] drop-shadow-[0_18px_32px_rgba(6,3,2,0.88)]"
                style={{
                    backgroundImage: "url('/landing/dashboard/grimoire-open.webp')",
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                }}
            >
                {/* Interactive Right-Edge Book Tabs overlaid on the painted bookmarks */}
                <div className="hidden lg:flex flex-col gap-3 absolute right-[0.6%] top-[16%] w-[5.2%] z-20">
                    <button
                        type="button"
                        onClick={() => {
                            setChapter('classes');
                            setSearchQuery('');
                        }}
                        title="Bab I: Jalur Class"
                        aria-label="Bab I: Jalur Class"
                        className={`h-14 w-full rounded-r-[3px] flex items-center justify-center transition-all cursor-pointer ${
                            chapter === 'classes'
                                ? 'bg-[#7A351E]/25 ring-1 ring-[#7A351E]/70 text-[#2A140B]'
                                : 'hover:bg-[#7A351E]/15 text-[#5A3924]'
                        }`}
                    >
                        <Sparkles className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setChapter('themes');
                            setSearchQuery('');
                        }}
                        title="Bab II: Dataset Tema"
                        aria-label="Bab II: Dataset Tema"
                        className={`h-14 w-full rounded-r-[3px] flex items-center justify-center transition-all cursor-pointer ${
                            chapter === 'themes'
                                ? 'bg-[#7A351E]/25 ring-1 ring-[#7A351E]/70 text-[#2A140B]'
                                : 'hover:bg-[#7A351E]/15 text-[#5A3924]'
                        }`}
                    >
                        <Layers className="h-4 w-4" />
                    </button>
                </div>

                {/* Two-Page Spread Content Grid respecting leather borders, ribbon spine, and right tabs */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 px-6 sm:px-10 lg:pl-[9.5%] lg:pr-[11.5%] pt-8 sm:pt-10 lg:pt-[7%] pb-10 sm:pb-12 lg:pb-[8%] min-h-[580px] xl:min-h-[640px]">
                    {/* ================= LEFT PAGE: INDEX & LIST ================= */}
                    <div className="flex flex-col min-w-0">
                        <div className="flex items-start justify-between gap-2 border-b-2 border-[#6E4A2E]/40 pb-2.5">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A351E]">
                                    {chapter === 'classes' ? 'Bab I · Evolusi Rank C–S' : 'Bab II · Bank Topik PKL'}
                                </p>
                                <h2 className="font-cinzel text-base sm:text-lg font-bold text-[#1F120C]">
                                    {chapter === 'classes'
                                        ? mode === 'rpg'
                                            ? '14 Jalur Evolusi Class'
                                            : 'Daftar Jalur Tingkat'
                                        : mode === 'rpg'
                                          ? 'Dataset Tema Quest'
                                          : 'Dataset Tema Proyek'}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={chapter === 'classes' ? startNewClass : startNewTheme}
                                className="inline-flex items-center gap-1 rounded-[3px] border border-[#6E4A2E]/70 bg-[#2A1911] px-2.5 py-1.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] text-[#F6E3B0] hover:bg-[#3A2217] cursor-pointer shrink-0"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Tambah
                            </button>
                        </div>

                        {/* Search + Difficulty Filter */}
                        <div className="mt-3 space-y-2">
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E4A2E]" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={
                                        chapter === 'classes'
                                            ? 'Cari nama class atau fokus domain...'
                                            : 'Cari judul atau kategori tema...'
                                    }
                                    className={`${inputClass} pl-8`}
                                />
                            </div>

                            {chapter === 'themes' && (
                                <div className="flex flex-wrap gap-1.5">
                                    {(['all', 'basic', 'advance', 'expert'] as const).map((level) => (
                                        <button
                                            key={level}
                                            type="button"
                                            onClick={() => setDifficultyFilter(level)}
                                            className={`rounded-[3px] border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] cursor-pointer transition-colors ${
                                                difficultyFilter === level
                                                    ? 'border-[#5C2B18] bg-[#2A1911] text-[#F6E3B0]'
                                                    : 'border-[#7A5434]/45 bg-[#EAD7B1]/60 text-[#4A2E1B] hover:bg-[#E2C899]'
                                            }`}
                                        >
                                            {level === 'all' ? 'Semua' : level}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Scrollable Index List */}
                        <div className="mt-3 flex-1 max-h-[420px] xl:max-h-[470px] overflow-y-auto pr-1 space-y-2">
                            {chapter === 'classes' ? (
                                filteredClasses.length === 0 ? (
                                    <p className="py-8 text-center text-xs text-[#6B4830]">
                                        Tidak ada jalur class yang cocok.
                                    </p>
                                ) : (
                                    filteredClasses.map((item) => {
                                        const isSelected = classForm.id === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => setClassForm(classLineToForm(item))}
                                                className={`w-full text-left rounded-[3px] border px-3 py-2 transition-colors cursor-pointer ${
                                                    isSelected
                                                        ? 'border-[#7A351E] bg-[#E5C996]/85 shadow-sm'
                                                        : 'border-[#6E4A2E]/35 bg-[#EFE0C2]/55 hover:bg-[#E7D0A5]/75'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-cinzel text-xs font-bold text-[#1F120C]">
                                                        #{item.lineNumber} · {item.rankCName} → {item.rankSName}
                                                    </span>
                                                    <span
                                                        className={`rounded-[2px] border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                                            item.isActive
                                                                ? 'border-[#2E6B47]/55 bg-[#D7ECD9] text-[#1A4D2F]'
                                                                : 'border-[#8A2C2C]/55 bg-[#F2D2CE] text-[#661919]'
                                                        }`}
                                                    >
                                                        {item.isActive ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[11px] text-[#5C3A24]">
                                                    {item.rankCName} · {item.rankBName} · {item.rankAName} · {item.rankSName}
                                                </p>
                                                <p className="mt-0.5 text-[10px] font-semibold text-[#7A351E]">
                                                    {item.domainFocus}
                                                </p>
                                            </button>
                                        );
                                    })
                                )
                            ) : filteredThemes.length === 0 ? (
                                <p className="py-8 text-center text-xs text-[#6B4830]">
                                    Tidak ada tema proyek yang cocok.
                                </p>
                            ) : (
                                filteredThemes.map((item) => {
                                    const isSelected = themeForm.id === item.id;
                                    const diff = DIFFICULTY_META[item.difficulty];
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setThemeForm(themeToForm(item))}
                                            className={`w-full text-left rounded-[3px] border px-3 py-2 transition-colors cursor-pointer ${
                                                isSelected
                                                    ? 'border-[#7A351E] bg-[#E5C996]/85 shadow-sm'
                                                    : 'border-[#6E4A2E]/35 bg-[#EFE0C2]/55 hover:bg-[#E7D0A5]/75'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="text-xs font-bold text-[#1F120C] leading-snug">
                                                    {item.title}
                                                </span>
                                                <span
                                                    className={`shrink-0 rounded-[2px] border px-1.5 py-0.5 text-[9px] font-bold uppercase ${diff.badgeClass}`}
                                                >
                                                    {diff.label}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center justify-between text-[10px] text-[#5C3A24]">
                                                <span>{item.category}</span>
                                                <span className="font-semibold">
                                                    Bobot {item.weight} · {item.isActive ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* ================= RIGHT PAGE: DETAIL & CRUD FORM ================= */}
                    <div className="flex flex-col min-w-0">
                        <div className="flex items-center justify-between gap-2 border-b-2 border-[#6E4A2E]/40 pb-2.5">
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-[#7A351E] shrink-0" />
                                <h3 className="font-cinzel text-sm sm:text-base font-bold text-[#1F120C]">
                                    {chapter === 'classes'
                                        ? classForm.id
                                            ? `Sunting Jalur #${classForm.line_number}`
                                            : 'Tambah Jalur Class Baru'
                                        : themeForm.id
                                          ? 'Sunting Tema Proyek'
                                          : 'Tambah Tema Proyek Baru'}
                                </h3>
                            </div>

                            {chapter === 'classes' && selectedClassObj && (
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => toggleClass(selectedClassObj)}
                                        title={selectedClassObj.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                        className="rounded-[3px] border border-[#6E4A2E]/60 bg-[#EAD7B1] p-1.5 text-[#3B2112] hover:bg-[#DEC18C] cursor-pointer"
                                    >
                                        <Power className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteClass(selectedClassObj)}
                                        title="Hapus Jalur"
                                        className="rounded-[3px] border border-[#8A2C2C]/60 bg-[#F2D2CE] p-1.5 text-[#661919] hover:bg-[#E7B8B2] cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}

                            {chapter === 'themes' && selectedThemeObj && (
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => toggleTheme(selectedThemeObj)}
                                        title={selectedThemeObj.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                        className="rounded-[3px] border border-[#6E4A2E]/60 bg-[#EAD7B1] p-1.5 text-[#3B2112] hover:bg-[#DEC18C] cursor-pointer"
                                    >
                                        <Power className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteTheme(selectedThemeObj)}
                                        title="Hapus Tema"
                                        className="rounded-[3px] border border-[#8A2C2C]/60 bg-[#F2D2CE] p-1.5 text-[#661919] hover:bg-[#E7B8B2] cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {chapter === 'classes' ? (
                            <form onSubmit={submitClassForm} className="mt-3 space-y-2.5 flex-1 flex flex-col">
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className={labelClass}>No. Jalur</label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={99}
                                            required
                                            value={classForm.line_number}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, line_number: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className={labelClass}>Fokus Domain</label>
                                        <input
                                            type="text"
                                            required
                                            value={classForm.domain_focus}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, domain_focus: e.target.value }))
                                            }
                                            placeholder="Misal: Fullstack Web Core"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className={labelClass}>Rank C (★)</label>
                                        <input
                                            type="text"
                                            required
                                            value={classForm.rank_c_name}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, rank_c_name: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Rank B (★★)</label>
                                        <input
                                            type="text"
                                            required
                                            value={classForm.rank_b_name}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, rank_b_name: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Rank A (★★★)</label>
                                        <input
                                            type="text"
                                            required
                                            value={classForm.rank_a_name}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, rank_a_name: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Rank S (★★★★)</label>
                                        <input
                                            type="text"
                                            required
                                            value={classForm.rank_s_name}
                                            onChange={(e) =>
                                                setClassForm((prev) => ({ ...prev, rank_s_name: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Deskripsi Mode RPG</label>
                                    <textarea
                                        rows={2}
                                        value={classForm.description_rpg}
                                        onChange={(e) =>
                                            setClassForm((prev) => ({ ...prev, description_rpg: e.target.value }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Deskripsi Mode Normal</label>
                                    <textarea
                                        rows={2}
                                        value={classForm.description_normal}
                                        onChange={(e) =>
                                            setClassForm((prev) => ({ ...prev, description_normal: e.target.value }))
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div className="pt-2 mt-auto flex items-center justify-end gap-2">
                                    <WoodButton
                                        type="submit"
                                        variant="secondary"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? 'Menyimpan...'
                                            : classForm.id
                                              ? 'Simpan Perubahan'
                                              : 'Catat ke Grimoire'}
                                    </WoodButton>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={submitThemeForm} className="mt-3 space-y-2.5 flex-1 flex flex-col">
                                <div>
                                    <label className={labelClass}>Judul Tema Proyek</label>
                                    <input
                                        type="text"
                                        required
                                        value={themeForm.title}
                                        onChange={(e) =>
                                            setThemeForm((prev) => ({ ...prev, title: e.target.value }))
                                        }
                                        placeholder="Misal: Sistem Inventaris Gudang Sekolah"
                                        className={inputClass}
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="col-span-2">
                                        <label className={labelClass}>Kategori</label>
                                        <input
                                            type="text"
                                            required
                                            value={themeForm.category}
                                            onChange={(e) =>
                                                setThemeForm((prev) => ({ ...prev, category: e.target.value }))
                                            }
                                            placeholder="Pendidikan / E-Commerce"
                                            className={inputClass}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Bobot (1–100)</label>
                                        <input
                                            type="number"
                                            min={1}
                                            max={100}
                                            required
                                            value={themeForm.weight}
                                            onChange={(e) =>
                                                setThemeForm((prev) => ({ ...prev, weight: e.target.value }))
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Tingkat Kesulitan</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {(['basic', 'advance', 'expert'] as const).map((level) => (
                                            <button
                                                key={level}
                                                type="button"
                                                onClick={() =>
                                                    setThemeForm((prev) => ({ ...prev, difficulty: level }))
                                                }
                                                className={`rounded-[3px] border py-1.5 text-xs font-bold uppercase tracking-[0.08em] cursor-pointer transition-colors ${
                                                    themeForm.difficulty === level
                                                        ? 'border-[#5C2B18] bg-[#2A1911] text-[#F6E3B0]'
                                                        : 'border-[#7A5434]/50 bg-[#FAF1DF]/85 text-[#4A2E1B] hover:bg-[#E9D3A7]'
                                                }`}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Deskripsi & Cakupan Fitur</label>
                                    <textarea
                                        rows={4}
                                        value={themeForm.description}
                                        onChange={(e) =>
                                            setThemeForm((prev) => ({ ...prev, description: e.target.value }))
                                        }
                                        placeholder="Jelaskan ruang lingkup fitur proyek untuk rekomendasi kuesioner..."
                                        className={inputClass}
                                    />
                                </div>

                                <div className="pt-2 mt-auto flex items-center justify-end gap-2">
                                    <WoodButton
                                        type="submit"
                                        variant="secondary"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? 'Menyimpan...'
                                            : themeForm.id
                                              ? 'Simpan Tema'
                                              : 'Tambah Tema'}
                                    </WoodButton>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
