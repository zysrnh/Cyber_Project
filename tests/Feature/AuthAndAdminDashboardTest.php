<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAndAdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_login_and_access_admin_dashboard(): void
    {
        $admin = User::factory()->superAdmin()->create([
            'email' => 'su@cybertavern.test',
        ]);

        $response = $this->post('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);

        $dashboard = $this->actingAs($admin)->get('/admin/dashboard');
        $dashboard->assertOk();
    }

    public function test_non_super_admin_cannot_access_admin_dashboard(): void
    {
        $traveler = User::factory()->role(UserRole::TRAVELER)->create();

        $loginResponse = $this->post('/login', [
            'email' => $traveler->email,
            'password' => 'password',
        ]);

        $loginResponse->assertRedirect(route('dashboard'));
        $this->actingAs($traveler)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($traveler)->get('/dashboard')->assertRedirect(route('traveler.onboarding'));

        $leader = User::factory()->role(UserRole::GUILD_LEADER)->create();
        $this->actingAs($leader)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($leader)->get('/dashboard')->assertRedirect(route('guild-leader.dashboard'));

        $trainer = User::factory()->role(UserRole::TRAINER)->create();
        $this->actingAs($trainer)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($trainer)->get('/dashboard')->assertRedirect(route('trainer.dashboard'));

        $boss = User::factory()->role(UserRole::MAIN_BOSS)->create();
        $this->actingAs($boss)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($boss)->get('/dashboard')->assertRedirect(route('main-boss.dashboard'));
    }

    public function test_inactive_user_cannot_login(): void
    {
        $inactive = User::factory()->superAdmin()->create([
            'is_active' => false,
        ]);

        $response = $this->post('/login', [
            'email' => $inactive->email,
            'password' => 'password',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_authenticated_user_can_logout(): void
    {
        $admin = User::factory()->superAdmin()->create();

        $response = $this->actingAs($admin)->post('/logout');

        $response->assertRedirect(route('landing'));
        $this->assertGuest();
    }
}
