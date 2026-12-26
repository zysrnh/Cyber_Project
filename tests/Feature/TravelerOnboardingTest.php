<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\InviteToken;
use App\Models\PklPeriod;
use App\Models\RpgClassLine;
use App\Models\User;
use Database\Seeders\DatasetAndClassSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TravelerOnboardingTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_assigns_14_classes_into_three_divisions(): void
    {
        $this->seed(DatasetAndClassSeeder::class);

        $this->assertSame(4, RpgClassLine::query()->where('division', DivisionType::DKV->value)->count());
        $this->assertSame(4, RpgClassLine::query()->where('division', DivisionType::DIGITAL_MARKETER->value)->count());
        $this->assertSame(6, RpgClassLine::query()->where('division', DivisionType::PROGRAMMER->value)->count());

        $this->assertDatabaseHas('rpg_class_lines', [
            'slug' => 'swordsman',
            'division' => DivisionType::PROGRAMMER->value,
        ]);
        $this->assertDatabaseHas('rpg_class_lines', [
            'slug' => 'conjurer',
            'division' => DivisionType::DKV->value,
        ]);
        $this->assertDatabaseHas('rpg_class_lines', [
            'slug' => 'rogue',
            'division' => DivisionType::DIGITAL_MARKETER->value,
        ]);
    }

    public function test_new_traveler_is_redirected_from_dashboard_to_tavern_hall_onboarding(): void
    {
        $this->seed(DatasetAndClassSeeder::class);

        $guild = Guild::query()->create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-TEST',
            'city' => 'Bandung',
            'is_active' => true,
        ]);
        $period = PklPeriod::query()->create([
            'guild_id' => $guild->id,
            'name' => 'Gelombang 1 — 2026',
            'duration_type' => '3_months',
            'start_date' => '2026-07-01',
            'end_date' => '2026-10-01',
            'is_active' => true,
        ]);
        $token = InviteToken::query()->create([
            'code' => 'CTV-TRV-2026',
            'label' => 'Batch Traveler',
            'target_role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
            'pkl_period_id' => $period->id,
            'max_uses' => 10,
            'used_count' => 0,
            'is_active' => true,
        ]);

        $this->post('/register', [
            'invite_code' => $token->code,
            'name' => 'Nadia Putri',
            'email' => 'nadia@student.test',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertRedirect(route('dashboard'));

        $this->get('/dashboard')->assertRedirect(route('traveler.onboarding'));
        $this->get('/traveler/onboarding')->assertOk();
        $this->get('/traveler/dashboard')->assertRedirect(route('traveler.onboarding'));
    }

    public function test_traveler_cannot_pick_class_line_outside_chosen_division(): void
    {
        $this->seed(DatasetAndClassSeeder::class);

        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'is_active' => true,
        ]);

        $swordsman = RpgClassLine::query()->where('slug', 'swordsman')->firstOrFail();

        $this->actingAs($traveler)
            ->post('/traveler/onboarding', [
                'division' => DivisionType::DKV->value,
                'rpg_class_line_id' => $swordsman->id,
            ])
            ->assertSessionHasErrors('rpg_class_line_id');

        $this->assertNull($traveler->fresh()->rpg_class_line_id);
    }

    public function test_traveler_can_lock_division_and_class_and_enter_quarters(): void
    {
        $this->seed(DatasetAndClassSeeder::class);

        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'is_active' => true,
        ]);

        $apprentice = RpgClassLine::query()->where('slug', 'apprentice')->firstOrFail();

        $this->actingAs($traveler)
            ->post('/traveler/onboarding', [
                'division' => DivisionType::DKV->value,
                'rpg_class_line_id' => $apprentice->id,
            ])
            ->assertRedirect(route('traveler.dashboard'));

        $fresh = $traveler->fresh();
        $this->assertSame(DivisionType::DKV, $fresh->division);
        $this->assertSame($apprentice->id, $fresh->rpg_class_line_id);

        $this->actingAs($fresh)->get('/dashboard')->assertRedirect(route('traveler.dashboard'));
        $this->actingAs($fresh)->get('/traveler/onboarding')->assertRedirect(route('traveler.dashboard'));
        $this->actingAs($fresh)->get('/traveler/dashboard')->assertOk();
    }

    public function test_non_traveler_cannot_access_traveler_routes_and_redirects_to_own_dashboard(): void
    {
        $boss = User::factory()->create([
            'role' => UserRole::MAIN_BOSS,
            'is_active' => true,
        ]);

        $this->actingAs($boss)->get('/traveler/onboarding')->assertForbidden();
        $this->actingAs($boss)->get('/traveler/dashboard')->assertForbidden();
        $this->actingAs($boss)->get('/dashboard')->assertRedirect(route('main-boss.dashboard'));
    }
}
