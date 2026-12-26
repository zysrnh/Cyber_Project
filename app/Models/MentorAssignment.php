<?php

namespace App\Models;

use App\Enums\DivisionType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MentorAssignment extends Model
{
    protected $table = 'mentor_assignments';

    protected $fillable = [
        'trainer_id',
        'guild_id',
        'division',
    ];

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function guild(): BelongsTo
    {
        return $this->belongsTo(Guild::class);
    }

    /**
     * Validasi payload pengaturan sekolah & jurusan mentor.
     *
     * @return array<string, mixed>
     */
    public static function validateInput(Request $request): array
    {
        $divisionValues = array_map(fn (DivisionType $d): string => $d->value, DivisionType::cases());

        return $request->validate([
            'all_guilds' => ['nullable', 'boolean'],
            'guild_ids' => ['nullable', 'array'],
            'guild_ids.*' => ['integer', 'exists:guilds,id'],
            'all_divisions' => ['nullable', 'boolean'],
            'divisions' => ['nullable', 'array'],
            'divisions.*' => ['string', Rule::in($divisionValues)],
        ]);
    }

    /**
     * Sinkronisasi penugasan sekolah & divisi untuk satu akun Mentor.
     *
     * @param  array{all_guilds?: bool, guild_ids?: array<int, int|string>, all_divisions?: bool, divisions?: array<int, string>}  $input
     */
    public static function syncFromInput(User $trainer, array $input): void
    {
        $allGuilds = (bool) ($input['all_guilds'] ?? false);
        $allDivisions = (bool) ($input['all_divisions'] ?? false);

        $guildIds = $allGuilds
            ? [null]
            : collect($input['guild_ids'] ?? [])
                ->filter(fn ($id) => $id !== null && $id !== '')
                ->map(fn ($id): int => (int) $id)
                ->unique()
                ->values()
                ->all();

        $divisions = $allDivisions
            ? [null]
            : collect($input['divisions'] ?? [])
                ->filter(fn ($div) => is_string($div) && $div !== '')
                ->unique()
                ->values()
                ->all();

        DB::transaction(function () use ($trainer, $guildIds, $divisions): void {
            self::query()->where('trainer_id', $trainer->id)->delete();

            if ($guildIds === [] && $divisions === []) {
                return;
            }

            $effectiveGuilds = $guildIds !== [] ? $guildIds : [null];
            $effectiveDivisions = $divisions !== [] ? $divisions : [null];
            $now = now();
            $rows = [];

            foreach ($effectiveGuilds as $gid) {
                foreach ($effectiveDivisions as $div) {
                    $rows[] = [
                        'trainer_id' => $trainer->id,
                        'guild_id' => $gid,
                        'division' => $div,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            self::query()->insert($rows);
        });
    }

    /**
     * Ringkasan data penugasan Mentor untuk Inertia props (Admin, QuestMaster, Trainer).
     *
     * @return array{
     *     all_guilds: bool,
     *     guild_ids: array<int, int>,
     *     all_divisions: bool,
     *     divisions: array<int, string>,
     *     school_labels: array<int, string>,
     *     division_labels: array<int, string>,
     *     summary_label: string
     * }
     */
    public static function summarizeForTrainer(User $trainer): array
    {
        $assignments = $trainer->relationLoaded('mentorAssignments')
            ? $trainer->mentorAssignments
            : $trainer->mentorAssignments()->with('guild:id,name')->get();

        if ($assignments->isEmpty()) {
            return [
                'all_guilds' => false,
                'guild_ids' => [],
                'all_divisions' => false,
                'divisions' => [],
                'school_labels' => [],
                'division_labels' => [],
                'summary_label' => 'Belum ditugaskan',
            ];
        }

        $allGuilds = $assignments->contains(fn (self $a) => $a->guild_id === null);
        $guildIds = $allGuilds
            ? []
            : $assignments->pluck('guild_id')->filter()->map(fn ($id) => (int) $id)->unique()->values()->all();
        $schoolLabels = $allGuilds
            ? ['Semua Sekolah']
            : $assignments
                ->map(fn (self $a) => $a->guild?->name)
                ->filter()
                ->unique()
                ->values()
                ->all();

        $allDivisions = $assignments->contains(fn (self $a) => $a->division === null);
        $divisions = $allDivisions
            ? []
            : $assignments->pluck('division')->filter()->unique()->values()->all();

        $divisionLabels = $allDivisions
            ? ['Semua Jurusan']
            : collect($divisions)
                ->map(fn (string $div) => DivisionType::tryFrom($div)?->label() ?? $div)
                ->values()
                ->all();

        return [
            'all_guilds' => $allGuilds,
            'guild_ids' => $guildIds,
            'all_divisions' => $allDivisions,
            'divisions' => $divisions,
            'school_labels' => $schoolLabels,
            'division_labels' => $divisionLabels,
            'summary_label' => implode(', ', $schoolLabels).' · '.implode(', ', $divisionLabels),
        ];
    }
}
