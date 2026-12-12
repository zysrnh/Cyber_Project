<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\InviteToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminInviteTokenTest extends TestCase
{
    use RefreshDatabase;

    private function createSuperAdmin(): User
    {
        return User::factory()->create([
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
        ]);
    }

    public function test_super_admin_can_generate_toggle_and_delete_invite_token(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->post('/admin/tokens', [
                'label' => 'SMK Negeri 1 · Gelombang 1',
                'target_role' => UserRole::TRAVELER->value,
                'max_uses' => 40,
                'expires_at' => now()->addDays(14)->toDateString(),
            ])
            ->assertRedirect();

        $token = InviteToken::query()->firstOrFail();
        $this->assertStringStartsWith('CTV-', $token->code);
        $this->assertSame('SMK Negeri 1 · Gelombang 1', $token->label);
        $this->assertSame(UserRole::TRAVELER, $token->target_role);
        $this->assertTrue($token->is_active);
        $this->assertSame($admin->id, $token->created_by);

        $this->actingAs($admin)
            ->patch("/admin/tokens/{$token->id}/toggle")
            ->assertRedirect();
        $this->assertFalse($token->fresh()->is_active);

        $this->actingAs($admin)
            ->delete("/admin/tokens/{$token->id}")
            ->assertRedirect();
        $this->assertDatabaseMissing('invite_tokens', ['id' => $token->id]);
    }

    public function test_non_super_admin_cannot_manage_invite_tokens(): void
    {
        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'is_active' => true,
        ]);

        $this->actingAs($traveler)
            ->post('/admin/tokens', [
                'label' => 'Unauthorized Token',
                'target_role' => UserRole::TRAVELER->value,
                'max_uses' => 10,
            ])
            ->assertForbidden();
    }
}
