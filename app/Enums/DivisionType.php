<?php

namespace App\Enums;

enum DivisionType: string
{
    case DKV = 'dkv';
    case DIGITAL_MARKETER = 'digital_marketer';
    case PROGRAMMER = 'programmer';

    /**
     * Label nama divisi pada Mode Normal.
     */
    public function label(string $lang = 'id'): string
    {
        return match ($this) {
            self::DKV => $lang === 'en' ? 'Visual Communication Design (DKV)' : 'Desain Komunikasi Visual (DKV)',
            self::DIGITAL_MARKETER => 'Digital Marketer',
            self::PROGRAMMER => 'Programmer',
        };
    }

    /**
     * Julukan peran partai pada Mode RPG.
     */
    public function rpgTitle(): string
    {
        return match ($this) {
            self::DKV => 'Mage / Illusionist',
            self::DIGITAL_MARKETER => 'Bard / Strategist',
            self::PROGRAMMER => 'Artificer / Architect',
        };
    }

    /**
     * Daftar slug class default per divisi (sesuai konsep CyberLabs 2014).
     *
     * @return array<int, string>
     */
    public static function slugsFor(self $division): array
    {
        return match ($division) {
            self::DKV => ['apprentice', 'scholar', 'acolyte', 'conjurer'],
            self::DIGITAL_MARKETER => ['scout', 'archer', 'rogue', 'brawler'],
            self::PROGRAMMER => ['warrior', 'swordsman', 'squire', 'guard', 'thief', 'lancer'],
        };
    }
}
