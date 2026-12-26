<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\BossEvaluation;
use App\Models\Guild;
use App\Models\RpgClassLine;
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

    public function test_main_boss_class_upgrade_promotes_rank_and_golden_ticket_locks_at_rank_s(): void
    {
        $guild = Guild::create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $classLine = RpgClassLine::create([
            'line_number' => 1,
            'slug' => 'warrior',
            'division' => DivisionType::PROGRAMMER,
            'rank_c_name' => 'Warrior',
            'rank_b_name' => 'Knight',
            'rank_a_name' => 'Paladin',
            'rank_s_name' => 'Grand Champion',
            'domain_focus' => 'Backend Architecture',
            'is_active' => true,
        ]);

        $boss = User::factory()->create([
            'role' => UserRole::MAIN_BOSS,
        ]);

        $student = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
            'division' => DivisionType::PROGRAMMER,
            'rpg_class_line_id' => $classLine->id,
            'class_rank' => 'C',
            'main_quest_title' => 'Portal Manajemen Cyberlabs',
        ]);

        // Stage 1 (Basic, Rank C) -> Class Upgrade -> becomes Rank B (Knight)
        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 86,
                'score_uiux' => 84,
                'score_presentation' => 85,
                'decision' => BossEvaluation::DECISION_CLASS_UPGRADE,
                'notes' => 'Lulus Basic, layak lanjut ke Advance.',
            ])
            ->assertRedirect();

        $this->assertSame('B', $student->fresh()->class_rank);
        $this->assertDatabaseHas('boss_evaluations', [
            'student_id' => $student->id,
            'stage' => BossEvaluation::STAGE_BASIC,
            'decision' => BossEvaluation::DECISION_CLASS_UPGRADE,
        ]);

        // Stage 2 (Advance, Rank B) -> Class Upgrade -> becomes Rank A (Paladin)
        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 89,
                'score_uiux' => 87,
                'score_presentation' => 88,
                'decision' => BossEvaluation::DECISION_CLASS_UPGRADE,
            ])
            ->assertRedirect();

        $this->assertSame('A', $student->fresh()->class_rank);
        $this->assertDatabaseHas('boss_evaluations', [
            'student_id' => $student->id,
            'stage' => BossEvaluation::STAGE_ADVANCE,
            'decision' => BossEvaluation::DECISION_CLASS_UPGRADE,
        ]);

        // Stage 3 (Expert / Final Boss, Rank A) -> Golden Ticket -> becomes Rank S & locks
        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 95,
                'score_uiux' => 93,
                'score_presentation' => 94,
                'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
                'notes' => 'Layak Golden Ticket tim inti.',
            ])
            ->assertRedirect();

        $this->assertSame('S', $student->fresh()->class_rank);

        $this->actingAs($boss)
            ->get(route('main-boss.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('MainBoss/Dashboard')
                ->where('summary.goldenTicketCount', 1)
                ->where('students.0.class_rank', 'S')
                ->where('students.0.class_name', 'Grand Champion')
                ->where('students.0.can_evaluate', false)
            );

        $this->actingAs($student->fresh())
            ->get(route('traveler.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Traveler/Dashboard')
                ->where('progression.currentRank', 'S')
                ->has('bossEvaluations', 3)
                ->where('bossEvaluations.2.decision', BossEvaluation::DECISION_GOLDEN_TICKET)
            );

        // Evaluasi lagi setelah lulus final ditolak
        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 50,
                'score_uiux' => 50,
                'score_presentation' => 50,
                'decision' => BossEvaluation::DECISION_REGULAR_PASS,
            ])
            ->assertSessionHas('error');
    }

    public function test_regular_pass_completes_pkl_and_prevents_further_evaluation(): void
    {
        $boss = User::factory()->create(['role' => UserRole::MAIN_BOSS]);
        $student = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'division' => DivisionType::DKV,
            'class_rank' => 'C',
        ]);

        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 80,
                'score_uiux' => 82,
                'score_presentation' => 78,
                'decision' => BossEvaluation::DECISION_REGULAR_PASS,
            ])
            ->assertRedirect();

        $this->assertSame('C', $student->fresh()->class_rank);

        $this->actingAs($boss)
            ->post(route('main-boss.students.evaluate', $student), [
                'score_project' => 99,
                'score_uiux' => 99,
                'score_presentation' => 99,
                'decision' => BossEvaluation::DECISION_GOLDEN_TICKET,
            ])
            ->assertSessionHas('error');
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
