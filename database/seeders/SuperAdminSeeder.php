<?php

namespace Database\Seeders;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\MentorAssignment;
use App\Models\RpgClassLine;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    /**
     * Membuat akun awal Super Admin (Game Master) dan akun contoh per role.
     */
    public function run(): void
    {
        $swordsmanId = RpgClassLine::query()->where('slug', 'swordsman')->value('id');
        $smkn1Id = Guild::query()->where('code', 'SMKN1-BDG')->value('id');

        $accounts = [
            [
                'name' => 'Game Master CyberTavern',
                'email' => 'su@cybertavern.test',
                'role' => UserRole::SUPER_ADMIN,
                'is_active' => true,
            ],
            [
                'name' => 'Pembina SMK Negeri 1',
                'email' => 'leader@cybertavern.test',
                'role' => UserRole::GUILD_LEADER,
                'is_active' => true,
            ],
            [
                'name' => 'Pembina Cyberlabs',
                'email' => 'questmaster@cybertavern.test',
                'role' => UserRole::QUEST_MASTER,
                'is_active' => true,
            ],
            [
                'name' => 'Mentor Teknis',
                'email' => 'trainer@cybertavern.test',
                'role' => UserRole::TRAINER,
                'is_active' => true,
            ],
            [
                'name' => 'Mentor Kreatif DKV',
                'email' => 'mentor.kreatif@cybertavern.test',
                'role' => UserRole::TRAINER,
                'is_active' => true,
            ],
            [
                'name' => 'Penilai Utama Cyberlabs',
                'email' => 'boss@cybertavern.test',
                'role' => UserRole::MAIN_BOSS,
                'is_active' => true,
            ],
            [
                'name' => 'Traveler Demo',
                'email' => 'traveler@cybertavern.test',
                'role' => UserRole::TRAVELER,
                'is_active' => true,
            ],
            [
                'name' => 'Traveler Demo 2',
                'email' => 'traveler2@cybertavern.test',
                'role' => UserRole::TRAVELER,
                'is_active' => true,
            ],
            [
                'name' => 'Traveler Demo 3',
                'email' => 'traveler3@cybertavern.test',
                'role' => UserRole::TRAVELER,
                'is_active' => true,
            ],
            [
                'name' => 'Traveler Baru',
                'email' => 'traveler.baru@cybertavern.test',
                'role' => UserRole::TRAVELER,
                'is_active' => true,
                'division' => null,
                'rpg_class_line_id' => null,
                'class_rank' => 'C',
            ],
            [
                'name' => 'Traveler Demo 4',
                'email' => 'traveler4@cybertavern.test',
                'role' => UserRole::TRAVELER,
                'is_active' => true,
                'guild_id' => $smkn1Id,
                'division' => DivisionType::PROGRAMMER,
                'rpg_class_line_id' => $swordsmanId,
                'class_rank' => 'C',
            ],
        ];

        foreach ($accounts as $account) {
            $existing = User::query()->where('email', $account['email'])->first();

            $attributes = [
                'name' => $account['name'],
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => $account['role'],
                'is_active' => $account['is_active'],
            ];

            if (! $existing) {
                if (array_key_exists('division', $account)) {
                    $attributes['division'] = $account['division'];
                }
                if (array_key_exists('rpg_class_line_id', $account)) {
                    $attributes['rpg_class_line_id'] = $account['rpg_class_line_id'];
                }
                if (array_key_exists('class_rank', $account)) {
                    $attributes['class_rank'] = $account['class_rank'];
                }
                if (array_key_exists('guild_id', $account) && $account['guild_id'] !== null) {
                    $attributes['guild_id'] = $account['guild_id'];
                }
            }

            User::query()->updateOrCreate(
                ['email' => $account['email']],
                $attributes,
            );
        }

        $smkn1 = Guild::query()->where('code', 'SMKN1-BDG')->first();
        $techMentor = User::query()->where('email', 'trainer@cybertavern.test')->first();
        $creativeMentor = User::query()->where('email', 'mentor.kreatif@cybertavern.test')->first();

        if ($techMentor && $techMentor->mentorAssignments()->count() === 0) {
            MentorAssignment::syncFromInput($techMentor, [
                'all_guilds' => $smkn1 === null,
                'guild_ids' => $smkn1 ? [$smkn1->id] : [],
                'all_divisions' => false,
                'divisions' => [DivisionType::PROGRAMMER->value],
            ]);
        }

        if ($creativeMentor && $creativeMentor->mentorAssignments()->count() === 0) {
            MentorAssignment::syncFromInput($creativeMentor, [
                'all_guilds' => true,
                'guild_ids' => [],
                'all_divisions' => false,
                'divisions' => [DivisionType::DKV->value, DivisionType::DIGITAL_MARKETER->value],
            ]);
        }
    }
}
