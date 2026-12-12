<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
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

        $totalUsers = User::query()->count();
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
        ]);
    }
}
