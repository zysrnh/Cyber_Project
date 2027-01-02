<?php

namespace App\Http\Controllers\MainBoss;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\BossEvaluation;
use App\Models\MentorFeedback;
use App\Models\Quest;
use App\Models\QuestLog;
use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MainBossController extends Controller
{
    /**
     * Halaman Dashboard Main Boss (Penilai Utama) — Judgement Day, Naik Class & Golden Ticket.
     */
    public function index(): Response
    {
        $travelers = User::query()
            ->where('role', UserRole::TRAVELER)
            ->with([
                'guild:id,name,code',
                'period:id,name',
                'classLine:id,name,division,rank_c_name,rank_b_name,rank_a_name,rank_s_name',
                'projectTheme:id,name_rpg,name_normal',
                'bossEvaluations.evaluator:id,name',
            ])
            ->orderBy('name')
            ->get();

        $travelerIds = $travelers->pluck('id');
        $activeQuests = Quest::query()->where('is_active', true)->get();

        $allLogs = QuestLog::query()
            ->whereIn('user_id', $travelerIds)
            ->get(['user_id', 'quest_id', 'xp_earned']);
        $logsByUser = $allLogs->groupBy('user_id');

        $reportsCountByUser = TravelerReport::query()
            ->whereIn('user_id', $travelerIds)
            ->selectRaw('user_id, count(*) as total')
            ->groupBy('user_id')
            ->pluck('total', 'user_id');

        $feedbacksByStudent = MentorFeedback::query()
            ->whereIn('student_id', $travelerIds)
            ->with('trainer:id,name')
            ->orderByDesc('id')
            ->get()
            ->groupBy('student_id');

        $studentRows = $travelers->map(function (User $student) use ($activeQuests, $logsByUser, $reportsCountByUser, $feedbacksByStudent): array {
            $divisionValue = $student->division?->value;
            $relevantQuests = $activeQuests->filter(
                fn (Quest $q) => $q->division === null || $q->division === $divisionValue
            );

            $studentLogs = $logsByUser->get($student->id, collect());
            $completedDistinct = $studentLogs->pluck('quest_id')->unique()->count();
            $totalXp = (int) $studentLogs->sum('xp_earned');
            $studentFeedbacks = $feedbacksByStudent->get($student->id, collect());

            $currentStage = $student->currentEvaluationStage();
            $stageEvaluated = $student->bossEvaluations->contains('stage', $currentStage);
            $isFinalized = $student->hasFinalGraduation() || $stageEvaluated;
            $latestEval = $student->bossEvaluations->last();

            return [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'guild_name' => $student->guild?->name,
                'period_name' => $student->period?->name,
                'division' => $divisionValue,
                'division_label' => $student->division?->label(),
                'class_rank' => $student->effectiveClassRank(),
                'class_name' => $student->currentClassName(),
                'next_class_rank' => $student->nextClassRank(),
                'next_class_name' => $student->nextClassName(),
                'current_stage' => $currentStage,
                'current_stage_label' => BossEvaluation::stageLabel($currentStage),
                'is_finalized' => $isFinalized,
                'can_evaluate' => ! $isFinalized,
                'project_theme_name' => $student->projectTheme?->name_normal ?? $student->projectTheme?->name_rpg,
                'main_quest_title' => $student->main_quest_title,
                'quests_done' => $completedDistinct,
                'quests_total' => $relevantQuests->count(),
                'total_xp' => $totalXp,
                'reports_count' => (int) ($reportsCountByUser[$student->id] ?? 0),
                'mentor_feedbacks' => $studentFeedbacks->take(5)->map(fn (MentorFeedback $f): array => [
                    'id' => $f->id,
                    'trainer_name' => $f->trainer?->name ?? 'Mentor',
                    'message' => $f->message,
                    'created_at' => $f->created_at?->format('Y-m-d'),
                ])->values()->all(),
                'evaluation' => $latestEval ? [
                    'id' => $latestEval->id,
                    'stage' => $latestEval->stage,
                    'stage_label' => BossEvaluation::stageLabel($latestEval->stage),
                    'evaluator_name' => $latestEval->evaluator?->name ?? 'Penilai Utama',
                    'score_project' => $latestEval->score_project,
                    'score_uiux' => $latestEval->score_uiux,
                    'score_presentation' => $latestEval->score_presentation,
                    'total_score' => $latestEval->total_score,
                    'decision' => $latestEval->decision,
                    'decision_label' => $latestEval->decisionLabel(),
                    'notes' => $latestEval->notes,
                    'evaluated_at' => $latestEval->evaluated_at?->format('Y-m-d H:i'),
                ] : null,
                'evaluations' => $student->bossEvaluations->map(fn (BossEvaluation $eval): array => [
                    'id' => $eval->id,
                    'stage' => $eval->stage,
                    'stage_label' => BossEvaluation::stageLabel($eval->stage),
                    'evaluator_name' => $eval->evaluator?->name ?? 'Penilai Utama',
                    'score_project' => $eval->score_project,
                    'score_uiux' => $eval->score_uiux,
                    'score_presentation' => $eval->score_presentation,
                    'total_score' => $eval->total_score,
                    'decision' => $eval->decision,
                    'decision_label' => $eval->decisionLabel(),
                    'notes' => $eval->notes,
                    'evaluated_at' => $eval->evaluated_at?->format('Y-m-d H:i'),
                ])->values()->all(),
            ];
        })->values()->all();

        $evaluatedRows = collect($studentRows)->filter(fn (array $s): bool => $s['evaluation'] !== null)->values();
        $pendingCount = collect($studentRows)->where('can_evaluate', true)->count();
        $goldenRows = $evaluatedRows
            ->filter(fn (array $s): bool => $s['evaluation']['decision'] === BossEvaluation::DECISION_GOLDEN_TICKET)
            ->values()
            ->all();

        $guildBreakdown = $travelers
            ->groupBy(fn (User $u): string => $u->guild?->name ?? 'Umum')
            ->map(function ($group, string $guildName): array {
                $evals = $group->flatMap(fn (User $u) => $u->bossEvaluations);

                return [
                    'guild_name' => $guildName,
                    'total_students' => $group->count(),
                    'evaluated_count' => $group->filter(fn (User $u) => $u->bossEvaluations->isNotEmpty())->count(),
                    'golden_count' => $evals->where('decision', BossEvaluation::DECISION_GOLDEN_TICKET)->count(),
                ];
            })
            ->values()
            ->all();

        $avgScore = $evaluatedRows->isNotEmpty()
            ? round((float) $evaluatedRows->avg(fn (array $s): float => (float) $s['evaluation']['total_score']), 1)
            : 0.0;

        return Inertia::render('MainBoss/Dashboard', [
            'students' => $studentRows,
            'goldenWinners' => $goldenRows,
            'guildBreakdown' => $guildBreakdown,
            'summary' => [
                'totalStudents' => count($studentRows),
                'pendingCount' => $pendingCount,
                'evaluatedCount' => $evaluatedRows->count(),
                'goldenTicketCount' => count($goldenRows),
                'regularPassCount' => $evaluatedRows->where('evaluation.decision', BossEvaluation::DECISION_REGULAR_PASS)->count(),
                'classUpgradeCount' => $travelers->filter(fn (User $u) => $u->bossEvaluations->contains('decision', BossEvaluation::DECISION_CLASS_UPGRADE))->count(),
                'averageScore' => $avgScore,
                'dkvCount' => $travelers->where('division', DivisionType::DKV)->count(),
                'dmCount' => $travelers->where('division', DivisionType::DIGITAL_MARKETER)->count(),
                'progCount' => $travelers->where('division', DivisionType::PROGRAMMER)->count(),
            ],
        ]);
    }

    /**
     * Menyimpan keputusan evaluasi Judgement Day pada tahap aktif dan mempromosikan class_rank jika layak.
     */
    public function evaluate(Request $request, User $student): RedirectResponse
    {
        abort_unless($student->role === UserRole::TRAVELER, 404);

        $student->load('classLine', 'bossEvaluations');
        $stage = $student->currentEvaluationStage();

        if ($student->hasFinalGraduation() || $student->bossEvaluations->contains('stage', $stage)) {
            return back()->with('error', "Evaluasi untuk {$student->name} pada tahap ini sudah dikunci permanen dan tidak bisa direvisi.");
        }

        $validated = $request->validate([
            'score_project' => ['required', 'integer', 'min:0', 'max:100'],
            'score_uiux' => ['required', 'integer', 'min:0', 'max:100'],
            'score_presentation' => ['required', 'integer', 'min:0', 'max:100'],
            'decision' => [
                'required',
                Rule::in([
                    BossEvaluation::DECISION_CLASS_UPGRADE,
                    BossEvaluation::DECISION_REGULAR_PASS,
                    BossEvaluation::DECISION_GOLDEN_TICKET,
                ]),
            ],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $totalScore = round(
            ($validated['score_project'] + $validated['score_uiux'] + $validated['score_presentation']) / 3,
            2,
        );

        DB::transaction(function () use ($request, $student, $stage, $validated, $totalScore): void {
            BossEvaluation::create([
                'student_id' => $student->id,
                'evaluator_id' => $request->user()->id,
                'stage' => $stage,
                'score_project' => $validated['score_project'],
                'score_uiux' => $validated['score_uiux'],
                'score_presentation' => $validated['score_presentation'],
                'total_score' => $totalScore,
                'decision' => $validated['decision'],
                'notes' => trim((string) ($validated['notes'] ?? '')) ?: null,
                'evaluated_at' => now(),
            ]);

            if ($validated['decision'] === BossEvaluation::DECISION_GOLDEN_TICKET) {
                $student->update([
                    'class_rank' => 'S',
                    'project_theme_id' => null,
                    'main_quest_title' => null,
                ]);
            } elseif ($validated['decision'] === BossEvaluation::DECISION_CLASS_UPGRADE) {
                $nextRank = $student->nextClassRank();
                if ($nextRank !== null) {
                    $student->update([
                        'class_rank' => $nextRank,
                        'project_theme_id' => null,
                        'main_quest_title' => null,
                    ]);
                }
            }
        });

        $student->refresh()->load('classLine');
        $rankInfo = "Rank {$student->effectiveClassRank()}" . ($student->currentClassName() ? " ({$student->currentClassName()})" : '');

        return back()->with('success', "Putusan Judgement Day {$student->name} terkunci ({$totalScore}) · {$rankInfo}.");
    }
}
