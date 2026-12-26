<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrainerDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_trainer_is_redirected_from_dashboard_to_trainer_dashboard(): void
    {
        $trainer = User::factory()->create([
            'role' => UserRole::TRAINER,
        ]);

        $this->actingAs($trainer)
            ->get('/dashboard')
            ->assertRedirect(route('trainer.dashboard'));
    }

    public function test_trainer_can_send_feedback_to_traveler(): void
    {
        $trainer = User::factory()->create([
            'role' => UserRole::TRAINER,
        ]);

        $student = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'division' => DivisionType::PROGRAMMER,
            'main_quest_title' => 'Sistem Gudang Sekolah',
        ]);

        $this->actingAs($trainer)
            ->post(route('trainer.feedback.store', $student), [
                'message' => 'Rapikan validasi stok dan tambahkan unit test.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('mentor_feedbacks', [
            'trainer_id' => $trainer->id,
            'student_id' => $student->id,
            'message' => 'Rapikan validasi stok dan tambahkan unit test.',
        ]);
    }

    public function test_traveler_cannot_access_trainer_dashboard(): void
    {
        $traveler = User::factory()->create([
            'role' => UserRole::TRAVELER,
        ]);

        $this->actingAs($traveler)
            ->get(route('trainer.dashboard'))
            ->assertForbidden();
    }
}
