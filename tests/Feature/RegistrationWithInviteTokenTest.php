<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\InviteToken;
use App\Models\PklPeriod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationWithInviteTokenTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_visit_enter_gateway_and_register_page(): void
    {
        $this->get('/enter')->assertOk();
        $this->get('/register')->assertOk();
    }

    public function test_check_token_endpoint_validates_active_and_invalid_tokens(): void
    {
        $guild = Guild::query()->create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $token = InviteToken::query()->create([
            'code' => 'CTV-TEST-0001',
            'label' => 'Gelombang 1',
            'target_role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
            'max_uses' => 5,
            'used_count' => 1,
            'is_active' => true,
        ]);

        $this->getJson("/register/check-token?code={$token->code}")
            ->assertOk()
            ->assertJson([
                'valid' => true,
                'token' => [
                    'code' => 'CTV-TEST-0001',
                    'roleRpg' => 'Traveler',
                    'guildName' => 'SMK Negeri 1 Bandung',
                    'remainingUses' => 4,
                ],
            ]);

        $this->getJson('/register/check-token?code=CTV-NONE-9999')
            ->assertNotFound()
            ->assertJson(['valid' => false]);
    }

    public function test_user_can_register_with_valid_invite_token_and_inherits_role_guild_and_period(): void
    {
        $guild = Guild::query()->create([
            'name' => 'SMK Negeri 2 Bandung',
            'code' => 'SMKN2-BDG',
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
            'code' => 'CTV-JOIN-2026',
            'label' => 'Traveler SMKN 2',
            'target_role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
            'pkl_period_id' => $period->id,
            'max_uses' => 2,
            'used_count' => 0,
            'is_active' => true,
        ]);

        $this->post('/register', [
            'invite_code' => 'ctv-join-2026',
            'name' => 'Raka Pratama',
            'email' => 'raka@student.test',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticated();

        $user = User::query()->where('email', 'raka@student.test')->firstOrFail();
        $this->assertSame(UserRole::TRAVELER, $user->role);
        $this->assertSame($guild->id, $user->guild_id);
        $this->assertSame($period->id, $user->pkl_period_id);
        $this->assertSame(1, $token->fresh()->used_count);
    }

    public function test_registration_rejects_exhausted_revoked_or_expired_tokens(): void
    {
        InviteToken::query()->create([
            'code' => 'CTV-FULL-0001',
            'label' => 'Kuota Penuh',
            'target_role' => UserRole::TRAVELER,
            'max_uses' => 1,
            'used_count' => 1,
            'is_active' => true,
        ]);

        InviteToken::query()->create([
            'code' => 'CTV-REV-0001',
            'label' => 'Dicabut',
            'target_role' => UserRole::TRAVELER,
            'max_uses' => 10,
            'used_count' => 0,
            'is_active' => false,
        ]);

        InviteToken::query()->create([
            'code' => 'CTV-EXP-0001',
            'label' => 'Kadaluarsa',
            'target_role' => UserRole::TRAVELER,
            'max_uses' => 10,
            'used_count' => 0,
            'expires_at' => now()->subDay(),
            'is_active' => true,
        ]);

        foreach (['CTV-FULL-0001', 'CTV-REV-0001', 'CTV-EXP-0001'] as $idx => $code) {
            $this->post('/register', [
                'invite_code' => $code,
                'name' => "Blocked {$idx}",
                'email' => "blocked{$idx}@student.test",
                'password' => 'secret123',
                'password_confirmation' => 'secret123',
            ])->assertSessionHasErrors('invite_code');
        }

        $this->assertGuest();
    }
}
