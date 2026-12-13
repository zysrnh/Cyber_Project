<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DivisionType;
use App\Http\Controllers\Controller;
use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class DatasetController extends Controller
{
    public function storeClassLine(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'line_number' => ['required', 'integer', 'min:1', 'max:99', Rule::unique('rpg_class_lines', 'line_number')],
            'division' => ['sometimes', 'nullable', Rule::in(array_column(DivisionType::cases(), 'value'))],
            'rank_c_name' => ['required', 'string', 'max:64'],
            'rank_b_name' => ['required', 'string', 'max:64'],
            'rank_a_name' => ['required', 'string', 'max:64'],
            'rank_s_name' => ['required', 'string', 'max:64'],
            'domain_focus' => ['required', 'string', 'max:120'],
            'description_rpg' => ['nullable', 'string', 'max:1000'],
            'description_normal' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $baseSlug = Str::slug($validated['rank_c_name']);
        $slug = $baseSlug !== '' ? $baseSlug : 'class-line-'.$validated['line_number'];
        if (RpgClassLine::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.$validated['line_number'];
        }

        RpgClassLine::query()->create([
            ...$validated,
            'division' => $validated['division'] ?? DivisionType::PROGRAMMER->value,
            'slug' => $slug,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Jalur Class #{$validated['line_number']} ({$validated['rank_c_name']}) berhasil ditambahkan ke Grimoire.");
    }

    public function updateClassLine(Request $request, RpgClassLine $classLine): RedirectResponse
    {
        $validated = $request->validate([
            'line_number' => ['required', 'integer', 'min:1', 'max:99', Rule::unique('rpg_class_lines', 'line_number')->ignore($classLine->id)],
            'division' => ['sometimes', 'nullable', Rule::in(array_column(DivisionType::cases(), 'value'))],
            'rank_c_name' => ['required', 'string', 'max:64'],
            'rank_b_name' => ['required', 'string', 'max:64'],
            'rank_a_name' => ['required', 'string', 'max:64'],
            'rank_s_name' => ['required', 'string', 'max:64'],
            'domain_focus' => ['required', 'string', 'max:120'],
            'description_rpg' => ['nullable', 'string', 'max:1000'],
            'description_normal' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $classLine->update([
            ...$validated,
            'division' => $validated['division'] ?? ($classLine->division?->value ?? DivisionType::PROGRAMMER->value),
        ]);

        return back()->with('success', "Jalur Class #{$classLine->line_number} ({$classLine->rank_c_name}) berhasil diperbarui.");
    }

    public function toggleClassLine(RpgClassLine $classLine): RedirectResponse
    {
        $classLine->update(['is_active' => ! $classLine->is_active]);
        $status = $classLine->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Jalur Class {$classLine->rank_c_name} berhasil {$status}.");
    }

    public function destroyClassLine(RpgClassLine $classLine): RedirectResponse
    {
        $name = $classLine->rank_c_name;
        $classLine->delete();

        return back()->with('success', "Jalur Class {$name} telah dihapus dari Grimoire.");
    }

    public function storeTheme(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:80'],
            'difficulty' => ['required', Rule::in(['basic', 'advance', 'expert'])],
            'weight' => ['required', 'integer', 'min:1', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        ProjectTheme::query()->create([
            ...$validated,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('success', "Tema proyek \"{$validated['title']}\" berhasil ditambahkan.");
    }

    public function updateTheme(Request $request, ProjectTheme $theme): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:80'],
            'difficulty' => ['required', Rule::in(['basic', 'advance', 'expert'])],
            'weight' => ['required', 'integer', 'min:1', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $theme->update($validated);

        return back()->with('success', "Tema proyek \"{$theme->title}\" berhasil diperbarui.");
    }

    public function toggleTheme(ProjectTheme $theme): RedirectResponse
    {
        $theme->update(['is_active' => ! $theme->is_active]);
        $status = $theme->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Tema proyek \"{$theme->title}\" berhasil {$status}.");
    }

    public function destroyTheme(ProjectTheme $theme): RedirectResponse
    {
        $title = $theme->title;
        $theme->delete();

        return back()->with('success', "Tema proyek \"{$title}\" telah dihapus.");
    }
}
