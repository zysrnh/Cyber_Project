<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\InviteToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QuestMasterDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_quest_master_is_redirected_from_dashboard_to_quest_master_dashboard(): void
    {
        $questMaster = User::factory()->create([
            'role' => UserRole::QUEST_MASTER,
        ]);

        $this->actingAs($questMaster)
            ->get('/dashboard')
            ->assertRedirect(route('quest-master.dashboard'));
    }

    public function test_quest_master_can_create_invite_token_for_a_school(): void
    {
        $guild = Guild::create([
            'name' => 'SMK Negeri 2 Bandung',
            'code' => 'SMKN2-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $questMaster = User::factory()->create([
            'role' => UserRole::QUEST_MASTER,
        ]);

        $this->actingAs($questMaster)
            ->post(route('quest-master.tokens.store'), [
                'label' => 'Undangan SMKN 2 Batch 1',
                'target_role' => UserRole::TRAVELER->value,
                'guild_id' => $guild->id,
                'max_uses' => 30,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('invite_tokens', [
            'label' => 'Undangan SMKN 2 Batch 1',
            'guild_id' => $guild->id,
            'target_role' => UserRole::TRAVELER->value,
            'max_uses' => 30,
            'created_by' => $questMaster->id,
        ]);

        $token = InviteToken::where('label', 'Undangan SMKN 2 Batch 1')->firstOrFail();
        $this->assertNotEmpty($token->code);
    }

    public function test_traveler_cannot_access_quest_master_dashboard(): void
    {
        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
        ]);

        $this->actingAs($traveler)
            ->get(route('quest-master.dashboard'))
            ->assertForbidden();
    }
}
