<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Guild;
use App\Models\PklPeriod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class GuildController extends Controller
{
    public function storeGuild(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'code' => ['required', 'string', 'max:32', Rule::unique('guilds', 'code')],
            'city' => ['required', 'string', 'max:100'],
        ]);

        $guild = Guild::query()->create([
            'name' => trim($validated['name']),
            'code' => strtoupper(trim($validated['code'])),
            'city' => trim($validated['city']),
            'is_active' => true,
        ]);

        return back()->with('success', "Guild {$guild->name} ({$guild->code}) berhasil didaftarkan.");
    }

    public function toggleGuild(Guild $guild): RedirectResponse
    {
        $guild->update(['is_active' => ! $guild->is_active]);
        $status = $guild->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Guild {$guild->name} berhasil {$status}.");
    }

    public function destroyGuild(Guild $guild): RedirectResponse
    {
        $name = $guild->name;
        $guild->delete();

        return back()->with('success', "Guild {$name} beserta kontrak periodenya telah dihapus.");
    }

    public function storePeriod(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'guild_id' => ['required', 'exists:guilds,id'],
            'name' => ['required', 'string', 'max:120'],
            'duration_type' => ['required', Rule::in(['1_month', '3_months', '6_months', 'custom'])],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
        ]);

        $period = PklPeriod::query()->create([
            ...$validated,
            'name' => trim($validated['name']),
            'is_active' => true,
        ]);

        return back()->with('success', "Periode PKL \"{$period->name}\" berhasil dicatat.");
    }

    public function togglePeriod(PklPeriod $period): RedirectResponse
    {
        $period->update(['is_active' => ! $period->is_active]);
        $status = $period->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Periode \"{$period->name}\" berhasil {$status}.");
    }

    public function destroyPeriod(PklPeriod $period): RedirectResponse
    {
        $name = $period->name;
        $period->delete();

        return back()->with('success', "Periode \"{$name}\" telah dihapus.");
    }
}
