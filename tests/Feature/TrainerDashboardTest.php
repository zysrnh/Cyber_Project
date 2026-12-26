<?php

namespace Tests\Feature;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Models\Guild;
use App\Models\MentorAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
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

    public function test_trainer_can_send_feedback_to_assigned_traveler(): void
    {
        $guild = Guild::create([
            'name' => 'SMK Negeri 1 Bandung',
            'code' => 'SMKN1-BDG',
            'city' => 'Bandung',
            'is_active' => true,
        ]);

        $trainer = User::factory()->create([
            'role' => UserRole::TRAINER,
        ]);

        MentorAssignment::syncFromInput($trainer, [
            'all_guilds' => false,
            'guild_ids' => [$guild->id],
            'all_divisions' => false,
            'divisions' => [DivisionType::PROGRAMMER->value],
        ]);

        $student = User::factory()->create([
            'role' => UserRole::TRAVELER,
            'guild_id' => $guild->id,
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

    public function test_trainer_only_sees_and_can_feedback_students_matching_school_and_division_scope(): void
    {
        $guildA = Guild::create(['name' => 'SMKN 1', 'code' => 'G-1', 'city' => 'Bandung', 'is_active' => true]);
        $guildB = Guild::create(['name' => 'SMKN 2', 'code' => 'G-2', 'city' => 'Cimahi', 'is_active' => true]);

        $trainer = User::factory()->create(['role' => UserRole::TRAINER]);
        MentorAssignment::syncFromInput($trainer, [
            'all_guilds' => false,
            'guild_ids' => [$guildA->id],
            'all_divisions' => false,
            'divisions' => [DivisionType::PROGRAMMER->value],
        ]);

        $inScopeStudent = User::factory()->create([
            'name' => 'Siswa In Scope',
            'role' => UserRole::TRAVELER,
            'guild_id' => $guildA->id,
            'division' => DivisionType::PROGRAMMER,
        ]);
        $otherDivisionStudent = User::factory()->create([
            'name' => 'Siswa Beda Jurusan',
            'role' => UserRole::TRAVELER,
            'guild_id' => $guildA->id,
            'division' => DivisionType::DKV,
        ]);
        $otherSchoolStudent = User::factory()->create([
            'name' => 'Siswa Beda Sekolah',
            'role' => UserRole::TRAVELER,
            'guild_id' => $guildB->id,
            'division' => DivisionType::PROGRAMMER,
        ]);

        $this->actingAs($trainer)
            ->get(route('trainer.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Trainer/Dashboard')
                ->has('students', 1)
                ->where('students.0.id', $inScopeStudent->id)
            );

        $this->actingAs($trainer)
            ->post(route('trainer.feedback.store', $otherDivisionStudent), ['message' => 'Test'])
            ->assertForbidden();

        $this->actingAs($trainer)
            ->post(route('trainer.feedback.store', $otherSchoolStudent), ['message' => 'Test'])
            ->assertForbidden();
    }

    public function test_admin_and_quest_master_can_update_mentor_assignments(): void
    {
        $guildA = Guild::create(['name' => 'SMKN 1', 'code' => 'G-A', 'city' => 'Bandung', 'is_active' => true]);
        $guildB = Guild::create(['name' => 'SMKN 2', 'code' => 'G-B', 'city' => 'Garut', 'is_active' => true]);

        $admin = User::factory()->create(['role' => UserRole::SUPER_ADMIN]);
        $questMaster = User::factory()->create(['role' => UserRole::QUEST_MASTER]);
        $trainer = User::factory()->create(['role' => UserRole::TRAINER]);

        $this->actingAs($admin)
            ->put(route('admin.accounts.assignments', $trainer), [
                'all_guilds' => false,
                'guild_ids' => [$guildA->id],
                'all_divisions' => false,
                'divisions' => [DivisionType::DKV->value],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('mentor_assignments', [
            'trainer_id' => $trainer->id,
            'guild_id' => $guildA->id,
            'division' => DivisionType::DKV->value,
        ]);

        $this->actingAs($questMaster)
            ->put(route('quest-master.mentors.assignments', $trainer), [
                'all_guilds' => false,
                'guild_ids' => [$guildB->id],
                'all_divisions' => true,
                'divisions' => [],
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('mentor_assignments', [
            'trainer_id' => $trainer->id,
            'guild_id' => $guildA->id,
        ]);
        $this->assertDatabaseHas('mentor_assignments', [
            'trainer_id' => $trainer->id,
            'guild_id' => $guildB->id,
            'division' => null,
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
