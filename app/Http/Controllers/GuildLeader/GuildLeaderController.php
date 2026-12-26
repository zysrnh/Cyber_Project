<?php

namespace App\Http\Controllers\GuildLeader;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\BossEvaluation;
use App\Models\Guild;
use App\Models\PklPeriod;
use App\Models\Quest;
use App\Models\QuestLog;
use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GuildLeaderController extends Controller
{
    /**
     * Halaman Dashboard Pembina Sekolah (Guild Leader).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $guildId = $user?->guild_id;

        $travelersQuery = User::query()
            ->where('role', UserRole::TRAVELER)
            ->with([
                'guild:id,name,code,city',
                'period:id,name,starts_at,ends_at',
                'classLine:id,name,division,rank_c_name,rank_b_name,rank_a_name,rank_s_name',
                'projectTheme:id,name_rpg,name_normal',
                'bossEvaluations',
            ])
            ->orderBy('name');

        if ($guildId) {
            $travelersQuery->where('guild_id', $guildId);
        }

        $travelers = $travelersQuery->get();
        $travelerIds = $travelers->pluck('id');

        $dailyKey = Quest::currentPeriodKey('daily');
        $weeklyKey = Quest::currentPeriodKey('weekly');

        $activeQuests = Quest::query()
            ->where('is_active', true)
            ->get(['id', 'frequency', 'division', 'xp_reward']);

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
            ->get(['id', 'user_id', 'report_date', 'type', 'title', 'content', 'image_path', 'status', 'created_at']);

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
            $latestEval = $student->bossEvaluations->last();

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
                'class_rank' => $student->effectiveClassRank(),
                'class_name' => $student->currentClassName(),
                'project_title' => $student->main_quest_title
                    ?? $student->projectTheme?->name_normal
                    ?? $student->projectTheme?->name_rpg,
                'quests_done' => $doneCount,
                'quests_total' => $totalQuests,
                'reports_count' => $studentReports->count(),
                'latest_report_date' => $studentReports->first()?->report_date?->format('Y-m-d'),
                'boss_evaluation' => $latestEval ? [
                    'stage_label' => BossEvaluation::stageLabel($latestEval->stage),
                    'total_score' => $latestEval->total_score,
                    'decision' => $latestEval->decision,
                    'decision_label' => $latestEval->decisionLabel(),
                ] : null,
                'recent_reports' => $studentReports->take(10)->map(fn (TravelerReport $r): array => [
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

        $guild = $guildId ? Guild::query()->find($guildId, ['id', 'name', 'code', 'city']) : null;
        $periods = PklPeriod::query()
            ->when($guildId, fn ($q) => $q->where('guild_id', $guildId))
            ->orderByDesc('starts_at')
            ->get(['id', 'name', 'starts_at', 'ends_at', 'is_active'])
            ->map(fn (PklPeriod $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'starts_at' => $p->starts_at?->format('Y-m-d'),
                'ends_at' => $p->ends_at?->format('Y-m-d'),
                'is_active' => (bool) $p->is_active,
            ])
            ->values()
            ->all();

        $recentReports = $reports->take(30)->map(function (TravelerReport $r) use ($travelers, $storagePrefix): array {
            $owner = $travelers->firstWhere('id', $r->user_id);

            return [
                'id' => $r->id,
                'user_id' => $r->user_id,
                'student_name' => $owner?->name ?? 'Siswa',
                'division' => $owner?->division?->value,
                'report_date' => $r->report_date?->format('Y-m-d'),
                'type' => $r->type,
                'title' => $r->title,
                'content' => $r->content,
                'image_url' => $r->image_path ? $storagePrefix.ltrim($r->image_path, '/') : null,
                'status' => $r->status,
            ];
        })->values()->all();

        return Inertia::render('GuildLeader/Dashboard', [
            'guild' => $guild ? [
                'id' => $guild->id,
                'name' => $guild->name,
                'code' => $guild->code,
                'city' => $guild->city,
            ] : null,
            'periods' => $periods,
            'students' => $studentRows,
            'recentReports' => $recentReports,
            'summary' => [
                'totalStudents' => count($studentRows),
                'activeStudents' => collect($studentRows)->where('is_active', true)->count(),
                'onboardedStudents' => collect($studentRows)->filter(fn (array $s) => ! empty($s['division']))->count(),
                'totalReports' => $reports->count(),
                'todayReports' => $reports->filter(fn (TravelerReport $r) => $r->report_date?->isToday())->count(),
                'evaluatedCount' => $travelers->filter(fn (User $u) => $u->bossEvaluations->isNotEmpty())->count(),
                'goldenTicketCount' => $travelers->filter(fn (User $u) => $u->bossEvaluations->contains('decision', BossEvaluation::DECISION_GOLDEN_TICKET))->count(),
            ],
        ]);
    }
}
