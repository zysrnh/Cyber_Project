<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\DivisionType;
use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role', 'division', 'rpg_class_line_id', 'project_theme_id', 'main_quest_title', 'guild_id', 'pkl_period_id', 'is_active'])]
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
