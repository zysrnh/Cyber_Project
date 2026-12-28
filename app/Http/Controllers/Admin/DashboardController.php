<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Guild;
use App\Models\InviteToken;
use App\Models\MentorAssignment;
use App\Models\PklPeriod;
use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Menampilkan dashboard utama Super Admin (Game Master).
     */
    public function index(): Response
    {
        $countsByRole = User::query()
            ->selectRaw('role, count(*) as total')
            ->groupBy('role')
            ->pluck('total', 'role');

        $totalUsers = (int) $countsByRole->sum();
        $activeUsers = User::query()->where('is_active', true)->count();
        $inactiveUsers = $totalUsers - $activeUsers;

        $managerRoleValues = [
            UserRole::GUILD_LEADER->value,
            UserRole::QUEST_MASTER->value,
            UserRole::TRAINER->value,
            UserRole::MAIN_BOSS->value,
        ];

        $managersCount = collect($managerRoleValues)
            ->sum(fn (string $role): int => (int) ($countsByRole[$role] ?? 0));
        $travelersCount = (int) ($countsByRole[UserRole::TRAVELER->value] ?? 0);

        $roleBreakdown = array_map(
            fn (UserRole $role): array => [
                'role' => $role->value,
                'rpgLabel' => $role->rpgLabel(),
                'normalLabel' => $role->normalLabel(),
                'count' => (int) ($countsByRole[$role->value] ?? 0),
            ],
            UserRole::cases(),
        );

        $recentUsers = User::query()
            ->latest('id')
            ->limit(10)
            ->get(['id', 'name', 'email', 'role', 'is_active', 'created_at'])
            ->map(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'rpgLabel' => $user->role->rpgLabel(),
                'normalLabel' => $user->role->normalLabel(),
                'isActive' => $user->is_active,
                'createdAt' => $user->created_at?->format('d M Y') ?? '-',
            ])
            ->values();

        $classLines = RpgClassLine::query()
            ->orderBy('line_number')
            ->get()
            ->map(fn (RpgClassLine $line): array => [
                'id' => $line->id,
                'lineNumber' => $line->line_number,
                'slug' => $line->slug,
                'division' => $line->division?->value ?? 'programmer',
                'rankCName' => $line->rank_c_name,
                'rankBName' => $line->rank_b_name,
                'rankAName' => $line->rank_a_name,
                'rankSName' => $line->rank_s_name,
                'domainFocus' => $line->domain_focus,
                'descriptionRpg' => $line->description_rpg ?? '',
                'descriptionNormal' => $line->description_normal ?? '',
                'isActive' => $line->is_active,
            ])
            ->values();

        $projectThemes = ProjectTheme::query()
            ->orderByRaw("CASE difficulty WHEN 'basic' THEN 1 WHEN 'advance' THEN 2 ELSE 3 END")
            ->orderBy('title')
            ->get()
            ->map(fn (ProjectTheme $theme): array => [
                'id' => $theme->id,
                'title' => $theme->title,
                'category' => $theme->category,
                'difficulty' => $theme->difficulty,
                'weight' => $theme->weight,
                'description' => $theme->description ?? '',
                'isActive' => $theme->is_active,
            ])
            ->values();

        $inviteTokens = InviteToken::query()
            ->with(['guild:id,name,code', 'period:id,name'])
            ->latest('id')
            ->get()
            ->map(fn (InviteToken $token): array => [
                'id' => $token->id,
                'code' => $token->code,
                'label' => $token->label,
                'targetRole' => $token->target_role->value,
                'targetRoleRpg' => $token->target_role->rpgLabel(),
                'targetRoleNormal' => $token->target_role->normalLabel(),
                'guildName' => $token->guild?->name,
                'periodName' => $token->period?->name,
                'maxUses' => $token->max_uses,
                'usedCount' => $token->used_count,
                'expiresAt' => $token->expires_at?->format('d M Y') ?? 'Tanpa Batas',
                'isExpired' => $token->isExpired(),
                'isActive' => $token->is_active,
                'createdAt' => $token->created_at?->format('d M Y') ?? '-',
            ])
            ->values();

        $guilds = Guild::query()
            ->withCount('periods')
            ->orderBy('name')
            ->get()
            ->map(fn (Guild $guild): array => [
                'id' => $guild->id,
                'name' => $guild->name,
                'code' => $guild->code,
                'city' => $guild->city,
                'isActive' => $guild->is_active,
                'periodsCount' => $guild->periods_count,
            ])
            ->values();

        $pklPeriods = PklPeriod::query()
            ->with('guild:id,name,code')
            ->latest('start_date')
            ->get()
            ->map(fn (PklPeriod $period): array => [
                'id' => $period->id,
                'guildId' => $period->guild_id,
                'guildName' => $period->guild?->name ?? '-',
                'guildCode' => $period->guild?->code ?? '-',
                'name' => $period->name,
                'durationType' => $period->duration_type,
                'startDate' => $period->start_date->format('d M Y'),
                'endDate' => $period->end_date->format('d M Y'),
                'isActive' => $period->is_active,
            ])
            ->values();

        $allAccounts = User::query()
            ->with('mentorAssignments.guild:id,name')
            ->latest('id')
            ->get(['id', 'name', 'email', 'role', 'is_active', 'created_at'])
            ->map(fn (User $account): array => [
                'id' => $account->id,
                'name' => $account->name,
                'email' => $account->email,
                'role' => $account->role->value,
                'rpgLabel' => $account->role->rpgLabel(),
                'normalLabel' => $account->role->normalLabel(),
                'isActive' => $account->is_active,
                'createdAt' => $account->created_at?->format('d M Y') ?? '-',
                'mentorScope' => $account->role === UserRole::TRAINER
                    ? MentorAssignment::summarizeForTrainer($account)
                    : null,
            ])
            ->values();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalUsers' => $totalUsers,
                'activeUsers' => $activeUsers,
                'inactiveUsers' => $inactiveUsers,
                'managersCount' => $managersCount,
                'travelersCount' => $travelersCount,
            ],
            'roleBreakdown' => $roleBreakdown,
            'recentUsers' => $recentUsers,
            'classLines' => $classLines,
            'projectThemes' => $projectThemes,
            'inviteTokens' => $inviteTokens,
            'guilds' => $guilds,
            'pklPeriods' => $pklPeriods,
            'accounts' => $allAccounts,
        ]);
    }
}
