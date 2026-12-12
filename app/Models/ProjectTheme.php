<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectTheme extends Model
{
    protected $fillable = [
        'title',
        'category',
        'difficulty',
        'weight',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'weight' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
