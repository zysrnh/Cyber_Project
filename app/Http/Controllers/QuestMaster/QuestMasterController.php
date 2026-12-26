<?php

namespace App\Http\Controllers\QuestMaster;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Guild;
use App\Models\InviteToken;
use App\Models\MentorAssignment;
use App\Models\PklPeriod;
use App\Models\ProjectTheme;
use App\Models\Quest;
use App\Models\QuestLog;
use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class QuestMasterController extends Controller
{
    /**
     * Halaman Dashboard Pembina Cyberlabs (Quest Master).
     */
    public function index(): Response
    {
        $travelers = User::query()
            ->where('role', UserRole::TRAVELER)
            ->with(['guild:id,name,code,city', 'period:id,name,starts_at,ends_at', 'classLine:id,name,division,rank_c_name,rank_b_name,rank_a_name,rank_s_name', 'projectTheme:id,name_rpg,name_normal'])
            ->orderBy('name')
            ->get();

        $travelerIds = $travelers->pluck('id');
        $dailyKey = Quest::currentPeriodKey('daily');
        $weeklyKey = Quest::currentPeriodKey('weekly');

        $quests = Quest::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $activeQuests = $quests->where('is_active', true);

        $completedLogs = QuestLog::query()
            ->whereIn('user_id', $travelerIds)
            ->where(function ($q) use ($dailyKey, $weeklyKey): void {
                $q->where('period_key', $dailyKey)->orWhere('period_key', $weeklyKey);
            })
            ->get(['user_id', 'quest_id']);

        $completedByUser = $completedLogs->groupBy('user_id')->map(
            fn ($rows) => $rows->pluck('quest_id')->unique()->values()->all()
        );

        $reports = TravelerReport::query()
            ->whereIn('user_id', $travelerIds)
            ->orderByDesc('report_date')
            ->orderByDesc('id')
            ->limit(120)
            ->get(['id', 'user_id', 'report_date', 'type', 'title', 'content', 'image_path', 'status']);

        $reportsByUser = $reports->groupBy('user_id');
        $storagePrefix = rtrim((string) parse_url((string) config('app.url'), PHP_URL_PATH), '/').'/storage/';

        $studentRows = $travelers->map(function (User $student) use ($activeQuests, $completedByUser, $reportsByUser, $storagePrefix): array {
            $divisionValue = $student->division?->value;
            $relevantQuests = $activeQuests->filter(
                fn (Quest $q) => $q->division === null || $q->division === $divisionValue
            );
            $doneIds = $completedByUser->get($student->id, []);
            $doneCount = $relevantQuests->whereIn('id', $doneIds)->count();
            $totalQuests = $relevantQuests->count();
            $studentReports = $reportsByUser->get($student->id, collect());

            return [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'is_active' => (bool) $student->is_active,
                'division' => $divisionValue,
                'division_label' => $student->division?->label(),
                'guild_name' => $student->guild?->name,
                'period_id' => $student->pkl_period_id,
                'period_name' => $student->period?->name,
                'class_name' => $student->currentClassName(),
                'project_title' => $student->main_quest_title
                    ?? $student->projectTheme?->name_normal
                    ?? $student->projectTheme?->name_rpg,
                'quests_done' => $doneCount,
                'quests_total' => $totalQuests,
                'reports_count' => $studentReports->count(),
                'latest_report_date' => $studentReports->first()?->report_date?->format('Y-m-d'),
                'recent_reports' => $studentReports->take(12)->map(fn (TravelerReport $r): array => [
                    'id' => $r->id,
                    'report_date' => $r->report_date?->format('Y-m-d'),
                    'type' => $r->type,
                    'title' => $r->title,
                    'content' => $r->content,
                    'image_url' => $r->image_path ? $storagePrefix.ltrim($r->image_path, '/') : null,
                    'status' => $r->status,
                ])->values()->all(),
            ];
        })->values()->all();

        $recentReports = $reports->take(36)->map(function (TravelerReport $r) use ($travelers, $storagePrefix): array {
            $owner = $travelers->firstWhere('id', $r->user_id);

            return [
                'id' => $r->id,
                'user_id' => $r->user_id,
                'student_name' => $owner?->name ?? 'Siswa',
                'guild_name' => $owner?->guild?->name,
                'division' => $owner?->division?->value,
                'report_date' => $r->report_date?->format('Y-m-d'),
                'type' => $r->type,
                'title' => $r->title,
                'content' => $r->content,
                'image_url' => $r->image_path ? $storagePrefix.ltrim($r->image_path, '/') : null,
                'status' => $r->status,
            ];
        })->values()->all();

        $questRows = $quests->map(fn (Quest $q): array => [
            'id' => $q->id,
            'code' => $q->code,
            'frequency' => $q->frequency,
            'division' => $q->division,
            'title' => $q->title,
            'category' => $q->category,
            'description' => $q->description,
            'xp_reward' => $q->xp_reward,
            'is_active' => (bool) $q->is_active,
        ])->values()->all();

        $guilds = Guild::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'city'])
            ->values()
            ->all();

        $periods = PklPeriod::query()
            ->orderByDesc('is_active')
            ->orderByDesc('starts_at')
            ->get(['id', 'guild_id', 'name', 'starts_at', 'ends_at', 'is_active'])
            ->map(fn (PklPeriod $p): array => [
                'id' => $p->id,
                'guild_id' => $p->guild_id,
                'name' => $p->name,
                'starts_at' => $p->starts_at?->format('Y-m-d'),
                'ends_at' => $p->ends_at?->format('Y-m-d'),
                'is_active' => (bool) $p->is_active,
            ])
            ->values()
            ->all();

        $themes = ProjectTheme::query()
            ->orderByDesc('is_active')
            ->orderBy('id')
            ->get(['id', 'name_rpg', 'name_normal', 'description_rpg', 'description_normal', 'is_active'])
            ->values()
            ->all();

        $tokens = InviteToken::query()
            ->with(['guild:id,name,code', 'period:id,name'])
            ->orderByDesc('id')
            ->limit(30)
            ->get()
            ->map(fn (InviteToken $t): array => [
                'id' => $t->id,
                'code' => $t->code,
                'label' => $t->label,
                'target_role' => $t->target_role?->value ?? 'traveler',
                'target_role_label' => $t->target_role?->normalLabel() ?? 'Siswa PKL',
                'guild_id' => $t->guild_id,
                'guild_name' => $t->guild?->name,
                'period_id' => $t->pkl_period_id,
                'period_name' => $t->period?->name,
                'max_uses' => $t->max_uses,
                'used_count' => $t->used_count,
                'is_active' => (bool) $t->is_active,
            ])
            ->values()
            ->all();

        $mentors = User::query()
            ->where('role', UserRole::TRAINER)
            ->with('mentorAssignments.guild:id,name')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'is_active'])
            ->map(fn (User $mentor): array => [
                'id' => $mentor->id,
                'name' => $mentor->name,
                'email' => $mentor->email,
                'is_active' => (bool) $mentor->is_active,
                'scope' => MentorAssignment::summarizeForTrainer($mentor),
            ])
            ->values()
            ->all();

        return Inertia::render('QuestMaster/Dashboard', [
            'students' => $studentRows,
            'recentReports' => $recentReports,
            'quests' => $questRows,
            'guilds' => $guilds,
            'periods' => $periods,
            'themes' => $themes,
            'tokens' => $tokens,
            'mentors' => $mentors,
            'summary' => [
                'totalStudents' => count($studentRows),
                'activeQuests' => $activeQuests->count(),
                'totalReports' => $reports->count(),
                'todayReports' => $reports->filter(fn (TravelerReport $r) => $r->report_date?->isToday())->count(),
                'activeTokens' => collect($tokens)->where('is_active', true)->count(),
                'dkvCount' => $travelers->where('division', DivisionType::DKV)->count(),
                'dmCount' => $travelers->where('division', DivisionType::DIGITAL_MARKETER)->count(),
                'progCount' => $travelers->where('division', DivisionType::PROGRAMMER)->count(),
            ],
        ]);
    }

    /**
     * Membuat kode segel undangan baru untuk sekolah / pembina / siswa PKL.
     */
    public function storeToken(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
            'target_role' => ['required', Rule::in([UserRole::TRAVELER->value, UserRole::GUILD_LEADER->value])],
            'guild_id' => ['nullable', 'exists:guilds,id'],
            'new_guild_name' => ['nullable', 'string', 'max:120'],
            'new_guild_city' => ['nullable', 'string', 'max:80'],
            'pkl_period_id' => ['nullable', 'exists:pkl_periods,id'],
            'max_uses' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        $guildId = $validated['guild_id'] ?? null;
        $newGuildName = trim((string) ($validated['new_guild_name'] ?? ''));

        if ($newGuildName !== '') {
            $existing = Guild::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($newGuildName)])->first();
            if ($existing) {
                $guildId = $existing->id;
            } else {
                $guildCode = strtoupper(Str::slug(Str::limit($newGuildName, 10, ''), '')).'-'.strtoupper(Str::random(3));
                $createdGuild = Guild::create([
                    'name' => $newGuildName,
                    'code' => $guildCode,
                    'city' => trim((string) ($validated['new_guild_city'] ?? '')) ?: null,
                    'is_active' => true,
                ]);
                $guildId = $createdGuild->id;
            }
        }

        $code = InviteToken::generateUniqueCode('CW');

        InviteToken::create([
            'code' => $code,
            'label' => $validated['label'],
            'target_role' => $validated['target_role'],
            'guild_id' => $guildId,
            'pkl_period_id' => $validated['pkl_period_id'] ?? null,
            'max_uses' => $validated['max_uses'],
            'used_count' => 0,
            'is_active' => true,
            'created_by' => $request->user()?->id,
        ]);

        return back()->with('success', "Segel undangan {$code} berhasil diterbitkan!");
    }

    /**
     * Mengaktifkan atau menonaktifkan segel undangan.
     */
    public function toggleToken(InviteToken $inviteToken): RedirectResponse
    {
        $inviteToken->update(['is_active' => ! $inviteToken->is_active]);

        return back()->with(
            'success',
            $inviteToken->is_active
                ? "Segel {$inviteToken->code} diaktifkan kembali."
                : "Segel {$inviteToken->code} dinonaktifkan.",
        );
    }

    /**
     * Menambahkan quest baru untuk peserta PKL.
     */
    public function storeQuest(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'frequency' => ['required', Rule::in(['daily', 'weekly'])],
            'division' => ['nullable', Rule::in(['dkv', 'digital_marketer', 'programmer'])],
            'category' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:500'],
            'xp_reward' => ['required', 'integer', 'min:5', 'max:500'],
        ]);

        $code = strtoupper('Q-'.Str::random(5));

        Quest::create([
            'code' => $code,
            'frequency' => $validated['frequency'],
            'division' => $validated['division'] ?: null,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'description' => $validated['description'] ?? '',
            'xp_reward' => $validated['xp_reward'],
            'is_active' => true,
            'sort_order' => (Quest::max('sort_order') ?? 0) + 1,
        ]);

        return back()->with('success', "Quest \"{$validated['title']}\" berhasil ditambahkan!");
    }

    /**
     * Mengaktifkan atau menonaktifkan quest.
     */
    public function toggleQuest(Quest $quest): RedirectResponse
    {
        $quest->update(['is_active' => ! $quest->is_active]);

        return back()->with(
            'success',
            $quest->is_active
                ? "Quest \"{$quest->title}\" diaktifkan."
                : "Quest \"{$quest->title}\" dinonaktifkan.",
        );
    }

    /**
     * Mengatur sekolah & jurusan yang diawasi oleh seorang Mentor.
     */
    public function updateMentorAssignments(Request $request, User $mentor): RedirectResponse
    {
        abort_unless($mentor->role === UserRole::TRAINER, 404);

        $scopeInput = MentorAssignment::validateInput($request);
        MentorAssignment::syncFromInput($mentor, $scopeInput);

        return back()->with('success', "Penugasan Mentor {$mentor->name} berhasil diperbarui.");
    }
}
