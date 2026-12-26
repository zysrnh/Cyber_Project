<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BossEvaluation extends Model
{
    public const DECISION_CLASS_UPGRADE = 'class_upgrade';

    public const DECISION_REGULAR_PASS = 'regular_pass';

    public const DECISION_GOLDEN_TICKET = 'golden_ticket';

    public const STAGE_BASIC = 'basic';

    public const STAGE_ADVANCE = 'advance';

    public const STAGE_EXPERT = 'expert';

    protected $table = 'boss_evaluations';

    protected $fillable = [
        'student_id',
        'evaluator_id',
        'stage',
        'score_project',
        'score_uiux',
        'score_presentation',
        'total_score',
        'decision',
        'notes',
        'evaluated_at',
    ];

    protected function casts(): array
    {
        return [
            'score_project' => 'integer',
            'score_uiux' => 'integer',
            'score_presentation' => 'integer',
            'total_score' => 'float',
            'evaluated_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function evaluator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evaluator_id');
    }

    public function decisionLabel(string $lang = 'id'): string
    {
        return match ($this->decision) {
            self::DECISION_GOLDEN_TICKET => $lang === 'en' ? 'Golden Ticket Winner' : 'Golden Ticket Cyberlabs',
            self::DECISION_CLASS_UPGRADE => 'Class Upgrade',
            self::DECISION_REGULAR_PASS => $lang === 'en' ? 'Regular Pass (Certificate)' : 'Lulus PKL Reguler',
            default => $this->decision,
        };
    }

    public static function stageLabel(string $stage, string $lang = 'id'): string
    {
        return match ($stage) {
            self::STAGE_ADVANCE => $lang === 'en' ? 'Advance (Rank B)' : 'Advance (Rank B)',
            self::STAGE_EXPERT => $lang === 'en' ? 'Expert / Final Boss (Rank A/S)' : 'Expert / Final Boss (Rank A/S)',
            default => $lang === 'en' ? 'Basic (Rank C)' : 'Basic (Rank C)',
        };
    }
}
