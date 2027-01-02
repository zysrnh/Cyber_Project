<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\DivisionType;
use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;

#[Fillable(['name', 'email', 'avatar_path', 'password', 'role', 'division', 'rpg_class_line_id', 'class_rank', 'project_theme_id', 'main_quest_title', 'guild_id', 'pkl_period_id', 'is_active'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Memeriksa apakah user memiliki salah satu role yang diberikan.
     */
    public function hasRole(UserRole ...$roles): bool
    {
        return in_array($this->role, $roles, true);
    }

    /**
     * Memeriksa apakah user adalah Super Admin (Game Master).
     */
    public function isSuperAdmin(): bool
    {
        return $this->role === UserRole::SUPER_ADMIN;
    }

    public function avatarUrl(): ?string
    {
        return $this->avatar_path ? '/storage/' . ltrim($this->avatar_path, '/') : null;
    }

    /**
     * Memeriksa apakah Traveler masih wajib memilih Divisi dan Class.
     */
    public function needsTravelerOnboarding(): bool
    {
        return $this->role === UserRole::TRAVELER && (! $this->division || ! $this->rpg_class_line_id);
    }

    public function guild(): BelongsTo
    {
        return $this->belongsTo(Guild::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(PklPeriod::class, 'pkl_period_id');
    }

    public function classLine(): BelongsTo
    {
        return $this->belongsTo(RpgClassLine::class, 'rpg_class_line_id');
    }

    public function projectTheme(): BelongsTo
    {
        return $this->belongsTo(ProjectTheme::class, 'project_theme_id');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(TravelerReport::class);
    }

    public function mentorAssignments(): HasMany
    {
        return $this->hasMany(MentorAssignment::class, 'trainer_id');
    }

    public function bossEvaluation(): HasOne
    {
        return $this->hasOne(BossEvaluation::class, 'student_id')->latestOfMany();
    }

    public function bossEvaluations(): HasMany
    {
        return $this->hasMany(BossEvaluation::class, 'student_id')->orderBy('id');
    }

    public function effectiveClassRank(): string
    {
        $rank = strtoupper((string) ($this->class_rank ?? 'C'));

        return in_array($rank, ['C', 'B', 'A', 'S'], true) ? $rank : 'C';
    }

    public static function levelCapForRank(string $rank): int
    {
        return match (strtoupper($rank)) {
            'B' => 10,
            'A' => 15,
            'S' => 25,
            default => 5,
        };
    }

    public function currentClassName(): ?string
    {
        return $this->classLine?->nameForRank($this->effectiveClassRank());
    }

    public function nextClassRank(): ?string
    {
        return RpgClassLine::nextRankFor($this->effectiveClassRank());
    }

    public function nextClassName(): ?string
    {
        $nextRank = $this->nextClassRank();

        return $nextRank ? $this->classLine?->nameForRank($nextRank) : null;
    }

    public function currentEvaluationStage(): string
    {
        return match ($this->effectiveClassRank()) {
            'B' => BossEvaluation::STAGE_ADVANCE,
            'A', 'S' => BossEvaluation::STAGE_EXPERT,
            default => BossEvaluation::STAGE_BASIC,
        };
    }

    public function hasFinalGraduation(): bool
    {
        $evals = $this->relationLoaded('bossEvaluations')
            ? $this->bossEvaluations
            : $this->bossEvaluations()->get(['decision']);

        return $evals->contains(
            fn (BossEvaluation $eval): bool => in_array($eval->decision, [
                BossEvaluation::DECISION_REGULAR_PASS,
                BossEvaluation::DECISION_GOLDEN_TICKET,
            ], true)
        );
    }

    /**
     * Scope siswa PKL yang berada di bawah pengawasan Mentor (berdasarkan sekolah & jurusan).
     */
    public function scopeSupervisedByTrainer(Builder $query, self $trainer): Builder
    {
        $assignments = $trainer->mentorAssignments()->get(['guild_id', 'division']);

        if ($assignments->isEmpty()) {
            return $query->whereRaw('1 = 0');
        }

        return $query->where(function (Builder $outer) use ($assignments): void {
            foreach ($assignments as $assignment) {
                $outer->orWhere(function (Builder $rule) use ($assignment): void {
                    if ($assignment->guild_id !== null) {
                        $rule->where('guild_id', $assignment->guild_id);
                    }
                    if ($assignment->division !== null) {
                        $rule->where('division', $assignment->division);
                    }
                });
            }
        });
    }

    /**
     * Memeriksa apakah Mentor memiliki hak pengawasan atas siswa tertentu.
     */
    public function supervisesStudent(self $student): bool
    {
        if ($this->role !== UserRole::TRAINER || $student->role !== UserRole::TRAVELER) {
            return false;
        }

        $assignments = $this->mentorAssignments()->get(['guild_id', 'division']);
        if ($assignments->isEmpty()) {
            return false;
        }

        $studentDivision = $student->division?->value;

        return $assignments->contains(function (MentorAssignment $assignment) use ($student, $studentDivision): bool {
            $guildMatch = $assignment->guild_id === null || (int) $assignment->guild_id === (int) $student->guild_id;
            $divisionMatch = $assignment->division === null || $assignment->division === $studentDivision;

            return $guildMatch && $divisionMatch;
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'division' => DivisionType::class,
            'is_active' => 'boolean',
        ];
    }
}
