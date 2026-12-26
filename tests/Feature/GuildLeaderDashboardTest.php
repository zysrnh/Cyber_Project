<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\BossEvaluation;
use App\Models\Guild;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuildLeaderDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guild_leader_is_redirected_from_dashboard_to_guild_leader_dashboard(): void
    {
        $guild = Guild::create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $supervisor = User::factory()->create([
            'role' => UserRole::GUILD_LEADER,
            'guild_id' => $guild->id,
        ]);

        $this->actingAs($supervisor)
            ->get('/dashboard')
            ->assertRedirect(route('guild-leader.dashboard'));
    }

    public function test_guild_leader_dashboard_only_shows_students_from_own_guild(): void
    {
        $guildA = Guild::create([
            'name' => 'SMK Alpha',
            'code' => 'SMK-A',
            'city' => 'Bandung',
            'is_active' => true,
        ]);
        $guildB = Guild::create([
            'name' => 'SMK Beta',
            'code' => 'SMK-B',
            'city' => 'Jakarta',
            'is_active' => true,
        ]);

        $supervisor = User::factory()->create([
            'role' => UserRole::GUILD_LEADER,
            'guild_id' => $guildA->id,
        ]);

        $studentA = User::factory()->create([
            'name' => 'Siswa Alpha',
            'role' => UserRole::TRAVELER,
            'guild_id' => $guildA->id,
            'division' => DivisionType::PROGRAMMER,
            'class_rank' => 'S',
        ]);

        BossEvaluation::create([
            'student_id' => $studentA->id,
            'evaluator_id' => $supervisor->id,
            'stage' => BossEvaluation::STAGE_EXPERT,
            'score_project' => 94,
            'score_uiux' => 92,
            'score_presentation' => 93,
            'total_score' => 93.0,
            'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
            'evaluated_at' => now(),
        ]);

        User::factory()->create([
            'name' => 'Siswa Beta',
            'role' => UserRole::TRAVELER,
            'guild_id' => $guildB->id,
            'division' => DivisionType::DKV,
        ]);

        $response = $this->actingAs($supervisor)
            ->get(route('guild-leader.dashboard'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('GuildLeader/Dashboard')
            ->has('students', 1)
            ->where('students.0.id', $studentA->id)
            ->where('students.0.name', 'Siswa Alpha')
            ->where('students.0.class_rank', 'S')
            ->where('summary.goldenTicketCount', 1)
            ->where('summary.evaluatedCount', 1)
        );
    }

    public function test_traveler_cannot_access_guild_leader_dashboard(): void
    {
        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
        ]);

        $this->actingAs($traveler)
            ->get(route('guild-leader.dashboard'))
            ->assertForbidden();
    }
}
