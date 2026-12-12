<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\PklPeriod;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminGuildAndAccountTest extends TestCase
{
    use RefreshDatabase;

    private function createSuperAdmin(): User
    {
        return User::factory()->create([
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
        ]);
    }

    public function test_super_admin_can_crud_guilds_and_periods(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->post('/admin/guilds', [
                'name' => 'SMK Negeri 4 Bandung',
                'code' => 'SMKN4-BDG',
                'city' => 'Bandung',
            ])
            ->assertRedirect();

        $guild = Guild::query()->where('code', 'SMKN4-BDG')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/periods', [
                'guild_id' => $guild->id,
                'name' => 'Gelombang 2 — 2026',
                'duration_type' => '3_months',
                'start_date' => '2026-08-01',
                'end_date' => '2026-11-01',
            ])
            ->assertRedirect();

        $period = PklPeriod::query()->where('guild_id', $guild->id)->firstOrFail();

        $this->actingAs($admin)->patch("/admin/periods/{$period->id}/toggle")->assertRedirect();
        $this->assertFalse($period->fresh()->is_active);

        $this->actingAs($admin)->patch("/admin/guilds/{$guild->id}/toggle")->assertRedirect();
        $this->assertFalse($guild->fresh()->is_active);

        $this->actingAs($admin)->delete("/admin/periods/{$period->id}")->assertRedirect();
        $this->assertDatabaseMissing('pkl_periods', ['id' => $period->id]);

        $this->actingAs($admin)->delete("/admin/guilds/{$guild->id}")->assertRedirect();
        $this->assertDatabaseMissing('guilds', ['id' => $guild->id]);
    }

    public function test_super_admin_can_manage_accounts_but_cannot_self_disable_or_delete(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->post('/admin/accounts', [
                'name' => 'Mentor Baru',
                'email' => 'mentor.baru@cybertavern.test',
                'password' => 'secret123',
                'role' => UserRole::TRAINER->value,
            ])
            ->assertRedirect();

        $target = User::query()->where('email', 'mentor.baru@cybertavern.test')->firstOrFail();
        $this->assertSame(UserRole::TRAINER, $target->role);

        $this->actingAs($admin)
            ->patch("/admin/accounts/{$target->id}/role", ['role' => UserRole::MAIN_BOSS->value])
            ->assertRedirect();
        $this->assertSame(UserRole::MAIN_BOSS, $target->fresh()->role);

        $this->actingAs($admin)->patch("/admin/accounts/{$target->id}/toggle")->assertRedirect();
        $this->assertFalse($target->fresh()->is_active);

        // Self-protection check
        $this->actingAs($admin)->patch("/admin/accounts/{$admin->id}/toggle")->assertSessionHas('error');
        $this->assertTrue($admin->fresh()->is_active);

        $this->actingAs($admin)->delete("/admin/accounts/{$admin->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        $this->actingAs($admin)->delete("/admin/accounts/{$target->id}")->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $target->id]);
    }
}
