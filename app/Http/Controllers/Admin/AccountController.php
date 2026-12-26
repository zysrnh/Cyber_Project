<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\MentorAssignment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AccountController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $roleValues = array_map(fn (UserRole $r): string => $r->value, UserRole::cases());

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:6', 'max:64'],
            'role' => ['required', Rule::in($roleValues)],
        ]);

        $user = User::query()->create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'role' => $validated['role'],
            'is_active' => true,
        ]);

        if ($user->role === UserRole::TRAINER) {
            $scopeInput = MentorAssignment::validateInput($request);
            MentorAssignment::syncFromInput($user, $scopeInput);
        }

        return back()->with('success', "Akun {$user->name} ({$user->role->rpgLabel()}) berhasil didaftarkan.");
    }

    public function updateAssignments(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->role === UserRole::TRAINER, 404);

        $scopeInput = MentorAssignment::validateInput($request);
        MentorAssignment::syncFromInput($user, $scopeInput);

        return back()->with('success', "Cakupan sekolah & jurusan untuk {$user->name} berhasil diperbarui.");
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return back()->with('error', 'Game Master tidak dapat mengubah perannya sendiri.');
        }

        $roleValues = array_map(fn (UserRole $r): string => $r->value, UserRole::cases());

        $validated = $request->validate([
            'role' => ['required', Rule::in($roleValues)],
        ]);

        $user->update(['role' => $validated['role']]);

        return back()->with('success', "Peran {$user->name} diubah menjadi {$user->role->rpgLabel()}.");
    }

    public function toggle(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return back()->with('error', 'Game Master tidak dapat menonaktifkan akunnya sendiri.');
        }

        $user->update(['is_active' => ! $user->is_active]);
        $status = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Akun {$user->name} berhasil {$status}.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return back()->with('error', 'Game Master tidak dapat menghapus akunnya sendiri.');
        }

        $name = $user->name;
        $user->delete();

        return back()->with('success', "Akun {$name} telah dihapus dari Tavern.");
    }
}
