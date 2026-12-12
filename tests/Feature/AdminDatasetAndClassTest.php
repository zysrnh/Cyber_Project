<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use App\Models\User;
use Database\Seeders\DatasetAndClassSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDatasetAndClassTest extends TestCase
{
    use RefreshDatabase;

    private function createSuperAdmin(): User
    {
        return User::factory()->create([
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
        ]);
    }

    public function test_seeder_populates_14_class_lines_and_themes(): void
    {
        $this->seed(DatasetAndClassSeeder::class);

        $this->assertDatabaseCount('rpg_class_lines', 14);
        $this->assertDatabaseHas('rpg_class_lines', [
            'line_number' => 1,
            'rank_c_name' => 'Warrior',
            'rank_s_name' => 'Conqueror',
        ]);
        $this->assertGreaterThanOrEqual(6, ProjectTheme::query()->count());
    }

    public function test_super_admin_can_crud_class_lines(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->post('/admin/classes', [
                'line_number' => 15,
                'rank_c_name' => 'Novice',
                'rank_b_name' => 'Adept',
                'rank_a_name' => 'Master',
                'rank_s_name' => 'Grandmaster',
                'domain_focus' => 'Cloud Architecture',
                'description_rpg' => 'Penjaga awan server.',
                'description_normal' => 'Arsitektur komputasi awan.',
            ])
            ->assertRedirect();

        $line = RpgClassLine::query()->where('line_number', 15)->firstOrFail();
        $this->assertTrue($line->is_active);

        $this->actingAs($admin)
            ->put("/admin/classes/{$line->id}", [
                'line_number' => 15,
                'rank_c_name' => 'Novice',
                'rank_b_name' => 'Adept',
                'rank_a_name' => 'Master',
                'rank_s_name' => 'Archon',
                'domain_focus' => 'Cloud & Edge',
                'description_rpg' => 'Update RPG.',
                'description_normal' => 'Update Normal.',
            ])
            ->assertRedirect();

        $this->assertSame('Archon', $line->fresh()->rank_s_name);

        $this->actingAs($admin)
            ->patch("/admin/classes/{$line->id}/toggle")
            ->assertRedirect();
        $this->assertFalse($line->fresh()->is_active);

        $this->actingAs($admin)
            ->delete("/admin/classes/{$line->id}")
            ->assertRedirect();
        $this->assertDatabaseMissing('rpg_class_lines', ['id' => $line->id]);
    }

    public function test_super_admin_can_crud_project_themes(): void
    {
        $admin = $this->createSuperAdmin();

        $this->actingAs($admin)
            ->post('/admin/themes', [
                'title' => 'Sistem Peminjaman Lab Komputer',
                'category' => 'Pendidikan',
                'difficulty' => 'advance',
                'weight' => 20,
                'description' => 'Jadwal lab, persetujuan, dan rekap perangkat.',
            ])
            ->assertRedirect();

        $theme = ProjectTheme::query()->where('title', 'Sistem Peminjaman Lab Komputer')->firstOrFail();

        $this->actingAs($admin)
            ->patch("/admin/themes/{$theme->id}/toggle")
            ->assertRedirect();
        $this->assertFalse($theme->fresh()->is_active);

        $this->actingAs($admin)
            ->delete("/admin/themes/{$theme->id}")
            ->assertRedirect();
        $this->assertDatabaseMissing('project_themes', ['id' => $theme->id]);
    }

    public function test_non_super_admin_cannot_modify_dataset_or_classes(): void
    {
        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'is_active' => true,
        ]);

        $this->actingAs($traveler)
            ->post('/admin/themes', [
                'title' => 'Unauthorized',
                'category' => 'Test',
                'difficulty' => 'basic',
                'weight' => 10,
            ])
            ->assertForbidden();
    }
}
