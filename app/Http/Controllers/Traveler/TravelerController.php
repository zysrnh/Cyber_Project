<?php

namespace App\Http\Controllers\Traveler;

use App\Enums\DivisionType;
use App\Http\Controllers\Controller;
use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TravelerController extends Controller
{
    public function onboarding(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! $user->needsTravelerOnboarding()) {
            return redirect()->route('traveler.dashboard');
        }

        $user->load(['guild:id,name,code', 'period:id,name,duration_type']);

        $classLines = RpgClassLine::query()
            ->where('is_active', true)
            ->orderBy('line_number')
            ->get()
            ->map(fn (RpgClassLine $line): array => [
                'id' => $line->id,
                'lineNumber' => $line->line_number,
                'slug' => $line->slug,
                'division' => $line->division?->value ?? DivisionType::PROGRAMMER->value,
                'rankCName' => $line->rank_c_name,
                'rankBName' => $line->rank_b_name,
                'rankAName' => $line->rank_a_name,
                'rankSName' => $line->rank_s_name,
                'domainFocus' => $line->domain_focus,
                'descriptionRpg' => $line->description_rpg ?? '',
                'descriptionNormal' => $line->description_normal ?? '',
            ])
            ->values();

        return Inertia::render('Traveler/Onboarding', [
            'classLines' => $classLines,
            'guildName' => $user->guild?->name,
            'periodName' => $user->period?->name,
        ]);
    }

    public function storeOnboarding(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! $user->needsTravelerOnboarding()) {
            return redirect()->route('traveler.dashboard');
        }

        $validated = $request->validate([
            'division' => ['required', Rule::in(array_column(DivisionType::cases(), 'value'))],
            'rpg_class_line_id' => ['required', 'integer', 'exists:rpg_class_lines,id'],
        ]);

        $classLine = RpgClassLine::query()
            ->where('id', $validated['rpg_class_line_id'])
            ->where('is_active', true)
            ->first();

        if (! $classLine) {
            throw ValidationException::withMessages([
                'rpg_class_line_id' => 'Jalur class yang dipilih tidak aktif atau tidak ditemukan.',
            ]);
        }

        if (($classLine->division?->value ?? DivisionType::PROGRAMMER->value) !== $validated['division']) {
            throw ValidationException::withMessages([
                'rpg_class_line_id' => 'Jalur class tidak termasuk di dalam divisi yang dipilih.',
            ]);
        }

        $user->update([
            'division' => $validated['division'],
            'rpg_class_line_id' => $classLine->id,
        ]);

        return redirect()
            ->route('traveler.dashboard')
            ->with('success', "Selamat datang di kamar barumu, {$user->name}! Jalur {$classLine->rank_c_name} resmi dikunci.");
    }

    public function dashboard(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->needsTravelerOnboarding()) {
            return redirect()->route('traveler.onboarding');
        }

        $user->load([
            'guild:id,name,code,city',
            'period:id,name,duration_type,start_date,end_date',
            'classLine',
        ]);

        $classLine = $user->classLine;
        $division = $user->division ?? DivisionType::PROGRAMMER;

        $projectThemes = ProjectTheme::query()
            ->where('is_active', true)
            ->orderByRaw("CASE difficulty WHEN 'basic' THEN 1 WHEN 'advance' THEN 2 ELSE 3 END")
            ->orderBy('title')
            ->get(['id', 'title', 'category', 'difficulty', 'weight', 'description'])
            ->values();

        return Inertia::render('Traveler/Dashboard', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'division' => $division->value,
                'divisionLabelId' => $division->label('id'),
                'divisionLabelEn' => $division->label('en'),
                'divisionRpgTitle' => $division->rpgTitle(),
                'guildName' => $user->guild?->name,
                'guildCode' => $user->guild?->code,
                'guildCity' => $user->guild?->city,
                'periodName' => $user->period?->name,
                'periodDuration' => $user->period?->duration_type,
                'periodStart' => $user->period?->start_date?->format('d M Y'),
                'periodEnd' => $user->period?->end_date?->format('d M Y'),
            ],
            'classLine' => $classLine ? [
                'id' => $classLine->id,
                'lineNumber' => $classLine->line_number,
                'slug' => $classLine->slug,
                'rankCName' => $classLine->rank_c_name,
                'rankBName' => $classLine->rank_b_name,
                'rankAName' => $classLine->rank_a_name,
                'rankSName' => $classLine->rank_s_name,
                'domainFocus' => $classLine->domain_focus,
                'descriptionRpg' => $classLine->description_rpg ?? '',
                'descriptionNormal' => $classLine->description_normal ?? '',
            ] : null,
            'projectThemes' => $projectThemes,
        ]);
    }
}
