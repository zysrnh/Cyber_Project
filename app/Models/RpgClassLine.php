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

    protected function casts(): array
    {
        return [
            'line_number' => 'integer',
            'division' => DivisionType::class,
            'is_active' => 'boolean',
        ];
    }
}
