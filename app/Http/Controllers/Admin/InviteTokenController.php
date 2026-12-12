<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\InviteToken;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class InviteTokenController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $allowedRoles = [
            UserRole::TRAVELER->value,
            UserRole::GUILD_LEADER->value,
            UserRole::QUEST_MASTER->value,
            UserRole::TRAINER->value,
            UserRole::MAIN_BOSS->value,
        ];

        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'target_role' => ['required', Rule::in($allowedRoles)],
            'guild_id' => ['nullable', 'exists:guilds,id'],
            'pkl_period_id' => ['nullable', 'exists:pkl_periods,id'],
            'max_uses' => ['required', 'integer', 'min:1', 'max:500'],
            'expires_at' => ['nullable', 'date', 'after:today'],
        ]);

        $token = InviteToken::query()->create([
            'code' => InviteToken::generateUniqueCode(),
            'label' => $validated['label'],
            'target_role' => $validated['target_role'],
            'guild_id' => $validated['guild_id'] ?? null,
            'pkl_period_id' => $validated['pkl_period_id'] ?? null,
            'max_uses' => $validated['max_uses'],
            'used_count' => 0,
            'expires_at' => $validated['expires_at'] ?? null,
            'is_active' => true,
            'created_by' => $request->user()?->id,
        ]);

        return back()->with('success', "Segel Invite Token {$token->code} berhasil diterbitkan.");
    }

    public function toggle(InviteToken $inviteToken): RedirectResponse
    {
        $inviteToken->update([
            'is_active' => ! $inviteToken->is_active,
        ]);

        $status = $inviteToken->is_active ? 'diaktifkan kembali' : 'dicabut';

        return back()->with('success', "Invite Token {$inviteToken->code} berhasil {$status}.");
    }

    public function destroy(InviteToken $inviteToken): RedirectResponse
    {
        $code = $inviteToken->code;
        $inviteToken->delete();

        return back()->with('success', "Invite Token {$code} telah dihapus dari kitab.");
    }
}
