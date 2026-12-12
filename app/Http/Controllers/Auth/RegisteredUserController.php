<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\InviteToken;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/Register', [
            'prefillCode' => strtoupper(trim((string) $request->query('code', ''))),
        ]);
    }

    public function checkToken(Request $request): JsonResponse
    {
        $code = strtoupper(trim((string) $request->query('code', '')));
        if ($code === '') {
            return response()->json([
                'valid' => false,
                'message' => 'Masukkan kode segel undangan terlebih dahulu.',
            ], 422);
        }

        $token = InviteToken::query()
            ->with(['guild:id,name,code', 'period:id,name'])
            ->where('code', $code)
            ->first();

        if (! $token) {
            return response()->json([
                'valid' => false,
                'message' => 'Kode segel tidak ditemukan di kitab Tavern.',
            ], 404);
        }

        if (! $token->is_active) {
            return response()->json([
                'valid' => false,
                'message' => 'Segel undangan ini telah dicabut oleh Game Master.',
            ], 422);
        }

        if ($token->isExpired()) {
            return response()->json([
                'valid' => false,
                'message' => 'Masa berlaku segel undangan ini telah habis.',
            ], 422);
        }

        if ($token->isExhausted()) {
            return response()->json([
                'valid' => false,
                'message' => 'Kuota pemakaian segel undangan ini sudah penuh.',
            ], 422);
        }

        return response()->json([
            'valid' => true,
            'token' => [
                'code' => $token->code,
                'label' => $token->label,
                'roleRpg' => $token->target_role->rpgLabel(),
                'roleNormal' => $token->target_role->normalLabel(),
                'guildName' => $token->guild?->name,
                'periodName' => $token->period?->name,
                'remainingUses' => max(0, $token->max_uses - $token->used_count),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'invite_code' => ['required', 'string', 'max:32'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'max:64', 'confirmed'],
        ]);

        $normalizedCode = strtoupper(trim($validated['invite_code']));

        $user = DB::transaction(function () use ($normalizedCode, $validated): User {
            $token = InviteToken::query()
                ->where('code', $normalizedCode)
                ->lockForUpdate()
                ->first();

            if (! $token) {
                throw ValidationException::withMessages([
                    'invite_code' => 'Kode segel undangan tidak ditemukan.',
                ]);
            }

            if (! $token->is_active) {
                throw ValidationException::withMessages([
                    'invite_code' => 'Segel undangan ini telah dicabut.',
                ]);
            }

            if ($token->isExpired()) {
                throw ValidationException::withMessages([
                    'invite_code' => 'Masa berlaku segel undangan ini telah berakhir.',
                ]);
            }

            if ($token->isExhausted()) {
                throw ValidationException::withMessages([
                    'invite_code' => 'Kuota pemakaian segel undangan ini sudah penuh.',
                ]);
            }

            $created = User::query()->create([
                'name' => trim($validated['name']),
                'email' => strtolower(trim($validated['email'])),
                'password' => $validated['password'],
                'role' => $token->target_role,
                'guild_id' => $token->guild_id,
                'pkl_period_id' => $token->pkl_period_id,
                'is_active' => true,
            ]);

            $token->increment('used_count');

            return $created;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()
            ->route('dashboard')
            ->with('success', "Selamat datang di CyberTavern, {$user->name}!");
    }
}
