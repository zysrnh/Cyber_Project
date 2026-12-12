<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RpgClassLine extends Model
{
    protected $fillable = [
        'line_number',
        'slug',
        'rank_c_name',
        'rank_b_name',
        'rank_a_name',
        'rank_s_name',
        'domain_focus',
        'description_rpg',
        'description_normal',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'line_number' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
