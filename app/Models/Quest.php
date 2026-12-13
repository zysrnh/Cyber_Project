<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quest extends Model
{
    protected $fillable = [
        'code',
        'frequency',
        'division',
        'title',
        'category',
        'description',
        'xp_reward',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'xp_reward' => 'integer',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return HasMany<QuestLog, $this>
     */
    public function logs(): HasMany
    {
        return $this->hasMany(QuestLog::class);
    }

    public static function currentPeriodKey(string $frequency): string
    {
        if ($frequency === 'weekly') {
            return now()->format('o-\WW');
        }

        return now()->format('Y-m-d');
    }
}
