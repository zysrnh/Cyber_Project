<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\BossEvaluation;
use App\Models\Guild;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MainBossDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_main_boss_is_redirected_from_dashboard_to_main_boss_dashboard(): void
    {
        $boss = User::factory()->create([
            'role' => UserRole::MAIN_BOSS,
        ]);

        $this->actingAs($boss)
            ->get('/dashboard')
            ->assertRedirect(route('main-boss.dashboard'));
    }

    public function test_main_boss_can_submit_final_evaluation_and_locks_against_revision(): void
    {
        $guild = Guild::create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $boss = User::factory()->create([
            'role' => UserRole::MAIN_BOSS,
        ]);

        $student = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
            'division' => DivisionType::PROGRAMMER,
            'main_quest_title' => 'Portal Manajemen Cyberlabs',
        ]);

        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 92,
                'score_uiux' => 88,
                'score_presentation' => 90,
                'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
                'notes' => 'Arsitektur bersih, siap lanjut tim inti.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('boss_evaluations', [
            'student_id' => $student->id,
            'evaluator_id' => $boss->id,
            'score_project' => 92,
            'score_uiux' => 88,
            'score_presentation' => 90,
            'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
        ]);

        $this->actingAs($boss)
            ->get(route('main-boss.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('MainBoss/Dashboard')
                ->where('summary.evaluatedCount', 1)
                ->where('summary.goldenTicketCount', 1)
            );

        // Evaluasi kedua ditolak (sekali putusan final, tanpa revisi)
        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 60,
                'score_uiux' => 60,
                'score_presentation' => 60,
                'decision' => BossEvaluation::DECISION_REGULAR_PASS,
            ])
            ->assertSessionHas('error');

        $this->assertDatabaseHas('boss_evaluations', [
            'student_id' => $student->id,
            'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
        ]);
    }

    public function test_non_main_boss_cannot_access_main_boss_dashboard(): void
    {
        $trainer = User::factory()->create([
            'role' => UserRole::TRAINER,
        ]);

        $this->actingAs($trainer)
            ->get(route('main-boss.dashboard'))
            ->assertForbidden();
    }
}
