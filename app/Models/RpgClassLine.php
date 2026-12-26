<?php

namespace App\Models;

use App\Enums\DivisionType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RpgClassLine extends Model
{
    protected $fillable = [
        'line_number',
        'slug',
        'division',
        'rank_c_name',
        'rank_b_name',
        'rank_a_name',
        'rank_s_name',
        'domain_focus',
        'description_rpg',
        'description_normal',
        'is_active',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'rpg_class_line_id');
    }

    public function nameForRank(string $rank): ?string
    {
        return match (strtoupper($rank)) {
            'S' => $this->rank_s_name ?: $this->rank_a_name ?: $this->rank_c_name,
            'A' => $this->rank_a_name ?: $this->rank_b_name ?: $this->rank_c_name,
            'B' => $this->rank_b_name ?: $this->rank_c_name,
            default => $this->rank_c_name,
        };
    }

    public static function nextRankFor(string $rank): ?string
    {
        return match (strtoupper($rank)) {
            'C' => 'B',
            'B' => 'A',
            'A' => 'S',
            default => null,
        };
    }

    protected function casts(): array
    {
        return [
            'line_number' => 'integer',
            'division' => DivisionType::class,
            'is_active' => 'boolean',
        ];
    }
}
