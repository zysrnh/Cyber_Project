<?php

namespace App\Http\Controllers\Traveler;

use App\Enums\DivisionType;
use App\Http\Controllers\Controller;
use App\Models\ProjectTheme;
use App\Models\Quest;
use App\Models\QuestLog;
use App\Models\RpgClassLine;
use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
            'projectTheme:id,title,category,difficulty,weight,description',
        ]);

        $classLine = $user->classLine;
        $division = $user->division ?? DivisionType::PROGRAMMER;

        $projectThemes = ProjectTheme::query()
            ->where('is_active', true)
            ->orderByRaw("CASE difficulty WHEN 'basic' THEN 1 WHEN 'advance' THEN 2 ELSE 3 END")
            ->orderBy('title')
            ->get(['id', 'title', 'category', 'difficulty', 'weight', 'description'])
            ->values();

        $dailyPeriodKey = Quest::currentPeriodKey('daily');
        $weeklyPeriodKey = Quest::currentPeriodKey('weekly');

        $completedMap = QuestLog::query()
            ->where('user_id', $user->id)
            ->whereIn('period_key', [$dailyPeriodKey, $weeklyPeriodKey])
            ->get()
            ->keyBy(fn (QuestLog $log): string => "{$log->quest_id}:{$log->period_key}");

        $quests = Quest::query()
            ->where('is_active', true)
            ->where(function ($query) use ($division): void {
                $query->whereNull('division')
                    ->orWhere('division', $division->value);
            })
            ->orderBy('frequency')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (Quest $quest) use ($completedMap, $dailyPeriodKey, $weeklyPeriodKey): array {
                $periodKey = $quest->frequency === 'weekly' ? $weeklyPeriodKey : $dailyPeriodKey;
                $log = $completedMap->get("{$quest->id}:{$periodKey}");

                return [
                    'id' => $quest->id,
                    'code' => $quest->code,
                    'frequency' => $quest->frequency,
                    'division' => $quest->division,
                    'title' => $quest->title,
                    'category' => $quest->category,
                    'description' => $quest->description,
                    'xpReward' => $quest->xp_reward,
                    'completed' => $log !== null,
                    'completedAt' => $log?->completed_at?->format('H:i'),
                ];
            })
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
            'mainQuestId' => $user->project_theme_id,
            'mainQuestTitle' => $user->main_quest_title,
            'reports' => TravelerReport::query()
                ->where('user_id', $user->id)
                ->orderByDesc('report_date')
                ->orderByDesc('id')
                ->limit(30)
                ->get()
                ->map(fn (TravelerReport $report): array => [
                    'id' => $report->id,
                    'reportDate' => $report->report_date?->format('Y-m-d') ?? '',
                    'reportDateLabel' => $report->report_date?->translatedFormat('d M Y') ?? '',
                    'type' => $report->type,
                    'title' => $report->title,
                    'content' => $report->content,
                    'imageUrl' => $report->image_path ? Storage::disk('public')->url($report->image_path) : null,
                    'status' => $report->status,
                ])
                ->values(),
            'quests' => $quests,
            'questPeriods' => [
                'dailyLabel' => now()->translatedFormat('d M Y'),
                'weeklyLabel' => 'Minggu ' . now()->format('W · o'),
            ],
        ]);
    }

    public function toggleQuest(Request $request, Quest $quest): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if (! $quest->is_active) {
            return back()->with('error', 'Quest ini sedang tidak aktif.');
        }

        if ($quest->division !== null && $quest->division !== $user->division?->value) {
            return back()->with('error', 'Quest ini bukan untuk divisimu.');
        }

        $periodKey = Quest::currentPeriodKey($quest->frequency);

        $existing = QuestLog::query()
            ->where('quest_id', $quest->id)
            ->where('user_id', $user->id)
            ->where('period_key', $periodKey)
            ->first();

        if ($existing) {
            $existing->delete();

            return back()->with('success', "Status quest \"{$quest->title}\" dikembalikan ke belum selesai.");
        }

        QuestLog::query()->create([
            'quest_id' => $quest->id,
            'user_id' => $user->id,
            'period_key' => $periodKey,
            'status' => 'completed',
            'completed_at' => now(),
        ]);

        return back()->with('success', "Quest \"{$quest->title}\" selesai! (+{$quest->xp_reward} XP)");
    }

    public function selectMainQuest(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'project_theme_id' => ['required', 'integer', 'exists:project_themes,id'],
        ]);

        $theme = ProjectTheme::query()
            ->where('id', $validated['project_theme_id'])
            ->where('is_active', true)
            ->first();

        if (! $theme) {
            return back()->with('error', 'Tema Main Quest tidak aktif atau tidak ditemukan.');
        }

        $user->update([
            'project_theme_id' => $theme->id,
        ]);

        return back()->with('success', "Main Quest \"{$theme->title}\" berhasil dipilih!");
    }

    public function submitMainQuestSurvey(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->project_theme_id !== null) {
            return back()->with('error', 'Main Quest kamu sudah ditentukan melalui survey.');
        }

        $validated = $request->validate([
            'focus' => ['required', Rule::in(['company_profile', 'landing_page', 'operations', 'education'])],
            'skillGoal' => ['required', Rule::in(['ui_clarity', 'crud_flow', 'reporting'])],
            'projectName' => ['required', 'string', 'min:3', 'max:160'],
        ]);

        // All Travelers ALWAYS start their first Main Quest at 'basic' difficulty
        $themes = ProjectTheme::query()
            ->where('is_active', true)
            ->where('difficulty', 'basic')
            ->orderBy('id')
            ->get();

        if ($themes->isEmpty()) {
            $themes = ProjectTheme::query()
                ->where('is_active', true)
                ->orderByRaw("CASE difficulty WHEN 'basic' THEN 1 WHEN 'advance' THEN 2 ELSE 3 END")
                ->orderBy('id')
                ->get();
        }

        if ($themes->isEmpty()) {
            return back()->with('error', 'Belum ada tema Main Quest aktif di sistem.');
        }

        $focusTitleMap = [
            'company_profile' => 'Company Profile',
            'landing_page' => 'Landing Page',
            'operations' => 'Inventaris',
            'education' => 'Absensi',
        ];
        $focusKeyword = strtolower($focusTitleMap[$validated['focus']] ?? '');

        // Score active Basic themes against survey preferences and assign the top 1 match
        $assignedTheme = $themes->sortByDesc(function (ProjectTheme $theme) use ($validated, $focusKeyword): int {
            $score = 0;

            if ($focusKeyword !== '' && str_contains(strtolower($theme->title), $focusKeyword)) {
                $score += 80;
            }

            if ($validated['skillGoal'] === 'reporting' && str_contains(strtolower($theme->title . ' ' . $theme->description), 'jurnal')) {
                $score += 15;
            } elseif ($validated['skillGoal'] === 'crud_flow' && str_contains(strtolower($theme->title . ' ' . $theme->description), 'inventaris')) {
                $score += 15;
            } elseif ($validated['skillGoal'] === 'ui_clarity' && str_contains(strtolower($theme->title . ' ' . $theme->description), 'profil')) {
                $score += 15;
            }

            return $score;
        })->first();

        $projectName = trim($validated['projectName']);

        $user->update([
            'project_theme_id' => $assignedTheme->id,
            'main_quest_title' => $projectName,
        ]);

        return back()->with('success', "Survey selesai! Project \"{$projectName}\" ({$assignedTheme->title}) resmi disegel.");
    }

    public function storeReport(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'report_date' => ['required', 'date'],
            'type' => ['required', Rule::in(['daily', 'weekly', 'milestone'])],
            'title' => ['required', 'string', 'min:3', 'max:160'],
            'content' => ['required', 'string', 'min:5', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $imagePath = $request->hasFile('image')
            ? $request->file('image')->store('traveler-reports', 'public')
            : null;

        TravelerReport::query()->create([
            'user_id' => $user->id,
            'report_date' => $validated['report_date'],
            'type' => $validated['type'],
            'title' => $validated['title'],
            'content' => $validated['content'],
            'image_path' => $imagePath,
            'status' => 'submitted',
        ]);

        return back()->with('success', "Laporan \"{$validated['title']}\" berhasil dicatat ke jurnal!");
    }

    public function destroyReport(Request $request, TravelerReport $report): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($report->user_id !== $user->id) {
            abort(403);
        }

        if ($report->image_path) {
            Storage::disk('public')->delete($report->image_path);
        }

        $title = $report->title;
        $report->delete();

        return back()->with('success', "Laporan \"{$title}\" berhasil dihapus.");
    }
}
