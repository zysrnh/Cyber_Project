<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'super_admin';
    case GUILD_LEADER = 'guild_leader';
    case QUEST_MASTER = 'quest_master';
    case TRAINER = 'trainer';
    case MAIN_BOSS = 'main_boss';
    case TRAVELER = 'traveler';

    /**
     * Label peran pada Mode RPG.
     */
    public function rpgLabel(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'Game Master',
            self::GUILD_LEADER => 'Guild Leader',
            self::QUEST_MASTER => 'Quest Master',
            self::TRAINER => 'Trainer',
            self::MAIN_BOSS => 'Main Boss',
            self::TRAVELER => 'Traveler',
        };
    }

    /**
     * Label peran pada Mode Normal.
     */
    public function normalLabel(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'Super Admin',
            self::GUILD_LEADER => 'Pembina Sekolah',
            self::QUEST_MASTER => 'Pembina Cyberlabs',
            self::TRAINER => 'Mentor',
            self::MAIN_BOSS => 'Penilai Utama',
            self::TRAVELER => 'Siswa PKL',
        };
    }

    /**
     * Nama route dashboard tujuan setelah autentikasi.
     */
    public function dashboardRoute(): string
    {
        return match ($this) {
            self::SUPER_ADMIN => 'admin.dashboard',
            self::GUILD_LEADER => 'guild-leader.dashboard',
            self::QUEST_MASTER => 'quest-master.dashboard',
            self::TRAINER => 'trainer.dashboard',
            self::MAIN_BOSS => 'main-boss.dashboard',
            default => 'dashboard',
        };
    }

    /**
     * Ringkasan peran untuk dikirim ke frontend Inertia.
     *
     * @return array<int, array<string, string>>
     */
    public static function catalog(): array
    {
        return array_map(
            fn (self $role): array => [
                'value' => $role->value,
                'rpgLabel' => $role->rpgLabel(),
                'normalLabel' => $role->normalLabel(),
            ],
            self::cases(),
        );
    }
}
