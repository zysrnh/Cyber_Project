<?php

namespace Database\Seeders;

use App\Models\Guild;
use App\Models\PklPeriod;
use Illuminate\Database\Seeder;

class GuildAndPeriodSeeder extends Seeder
{
    public function run(): void
    {
        $guild = Guild::query()->updateOrCreate(
            ['code' => 'SMKN1-BDG'],
            [
                'name' => 'SMK Negeri 1 Bandung',
                'city' => 'Bandung',
                'is_active' => true,
            ],
        );

        PklPeriod::query()->updateOrCreate(
            [
                'guild_id' => $guild->id,
                'name' => 'Gelombang 1 — 2026',
            ],
            [
                'duration_type' => '3_months',
                'start_date' => '2026-07-01',
                'end_date' => '2026-10-01',
                'is_active' => true,
            ],
        );
    }
}
