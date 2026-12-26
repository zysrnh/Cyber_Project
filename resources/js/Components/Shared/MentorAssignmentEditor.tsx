export interface MentorScopeDraft {
    all_guilds: boolean;
    guild_ids: number[];
    all_divisions: boolean;
    divisions: string[];
}

export interface MentorScopeGuildOption {
    id: number;
    name: string;
}

export const DIVISION_OPTIONS = [
    { value: 'programmer', labelId: 'Programmer', labelEn: 'Programmer' },
    { value: 'dkv', labelId: 'DKV', labelEn: 'Visual Design (DKV)' },
    { value: 'digital_marketer', labelId: 'Digital Marketer', labelEn: 'Digital Marketer' },
] as const;

interface MentorAssignmentEditorProps {
    guilds: MentorScopeGuildOption[];
    value: MentorScopeDraft;
    onChange: (next: MentorScopeDraft) => void;
    onSave?: () => void;
    saving?: boolean;
    variant?: 'parchment' | 'flat';
    lang?: 'id' | 'en';
}

export function MentorAssignmentEditor({
    guilds,
    value,
    onChange,
    onSave,
    saving = false,
    variant = 'parchment',
    lang = 'id',
}: MentorAssignmentEditorProps) {
    const isEn = lang === 'en';
    const isParchment = variant === 'parchment';

    const labelClass = isParchment
        ? 'block font-cinzel text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#6E4A2E] mb-1'
        : 'block text-[11px] font-semibold uppercase tracking-wider text-[#19151b]/65 mb-1';

    const chipClass = (active: boolean) =>
        isParchment
            ? `px-2 py-1 text-[10.5px] font-semibold border transition-colors cursor-pointer rounded-[2px] ${
                  active
                      ? 'border-[#6E2511] bg-[#6E2511] text-[#FFF3DC]'
                      : 'border-[#6E4A2E]/45 bg-[#5A3218]/[0.05] text-[#24130A] hover:border-[#6E2511]'
              }`
            : `px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer rounded-[4px] ${
                  active
                      ? 'border-[#19151b] bg-[#19151b] text-white'
                      : 'border-[#19151b]/20 bg-white text-[#19151b] hover:bg-[#19151b]/5'
              }`;

    const toggleGuild = (guildId: number) => {
        const current = value.guild_ids;
        const exists = current.includes(guildId);
        const nextIds = exists ? current.filter((id) => id !== guildId) : [...current, guildId];
        onChange({
            ...value,
            all_guilds: false,
            guild_ids: nextIds,
        });
    };

    const toggleDivision = (division: string) => {
        const current = value.divisions;
        const exists = current.includes(division);
        const nextDivs = exists ? current.filter((d) => d !== division) : [...current, division];
        onChange({
            ...value,
            all_divisions: false,
            divisions: nextDivs,
        });
    };

    return (
        <div
            className={
                isParchment
                    ? 'rounded-[3px] border border-[#6E4A2E]/35 bg-[#5A3218]/[0.045] p-2.5 space-y-2.5'
                    : 'rounded-[4px] border border-[#19151b]/15 bg-[#FAF9FB] p-3 space-y-3'
            }
        >
            <div>
                <p className={labelClass}>{isEn ? 'Supervised Schools' : 'Sekolah yang Diawasi'}</p>
                <div className="flex flex-wrap gap-1.5">
                    <button
                        type="button"
                        onClick={() =>
                            onChange({
                                ...value,
                                all_guilds: !value.all_guilds,
                                guild_ids: !value.all_guilds ? [] : value.guild_ids,
                            })
                        }
                        className={chipClass(value.all_guilds)}
                    >
                        {isEn ? 'All Schools' : 'Semua Sekolah'}
                    </button>
                    {guilds.map((g) => {
                        const active = !value.all_guilds && value.guild_ids.includes(g.id);
                        return (
                            <button
                                key={g.id}
                                type="button"
                                onClick={() => toggleGuild(g.id)}
                                className={chipClass(active)}
                            >
                                {g.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div>
                <p className={labelClass}>{isEn ? 'Supervised Divisions' : 'Jurusan / Divisi yang Diawasi'}</p>
                <div className="flex flex-wrap gap-1.5">
                    <button
                        type="button"
                        onClick={() =>
                            onChange({
                                ...value,
                                all_divisions: !value.all_divisions,
                                divisions: !value.all_divisions ? [] : value.divisions,
                            })
                        }
                        className={chipClass(value.all_divisions)}
                    >
                        {isEn ? 'All Divisions' : 'Semua Jurusan'}
                    </button>
                    {DIVISION_OPTIONS.map((opt) => {
                        const active = !value.all_divisions && value.divisions.includes(opt.value);
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => toggleDivision(opt.value)}
                                className={chipClass(active)}
                            >
                                {isEn ? opt.labelEn : opt.labelId}
                            </button>
                        );
                    })}
                </div>
            </div>

            {onSave && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-black/10">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                            onChange({
                                all_guilds: false,
                                guild_ids: [],
                                all_divisions: false,
                                divisions: [],
                            })
                        }
                        className={
                            isParchment
                                ? 'font-cinzel text-[9.5px] font-bold uppercase tracking-wider text-[#7A1E1E] hover:underline cursor-pointer disabled:opacity-50'
                                : 'text-[11px] font-semibold text-red-700 hover:underline cursor-pointer disabled:opacity-50'
                        }
                    >
                        {isEn ? 'Clear Scope' : 'Kosongkan Tugas'}
                    </button>
                    <button
                        type="button"
                        disabled={saving}
                        onClick={onSave}
                        className={
                            isParchment
                                ? 'rounded-[2px] border border-[#6E2511] bg-[#6E2511] px-3 py-1 font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#FFF3DC] hover:bg-[#561B0A] cursor-pointer disabled:opacity-50'
                                : 'rounded-[4px] bg-[#19151b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19151b]/85 cursor-pointer disabled:opacity-50'
                        }
                    >
                        {saving
                            ? isEn
                                ? 'Saving...'
                                : 'Menyimpan...'
                            : isEn
                              ? 'Save Assignment'
                              : 'Simpan Penugasan'}
                    </button>
                </div>
            )}
        </div>
    );
}
