<?php

namespace App\Http\Controllers\Trainer;

use App\Enums\DivisionType;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\MentorAssignment;
use App\Models\MentorFeedback;
use App\Models\ProjectTheme;
use App\Models\Quest;
use App\Models\QuestLog;
use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrainerController extends Controller
{
    /**
     * Halaman Dashboard Mentor (Trainer) — pantau progres Main Quest & beri feedback.
     */
    public function index(Request $request): Response
    {
        $trainer = $request->user();

        $travelers = User::query()
            ->where('role', UserRole::TRAVELER)
            ->supervisedByTrainer($trainer)
            ->with([
                'guild:id,name,code',
                'period:id,name',
                'classLine:id,name,division,rank_c_name,rank_b_name,rank_a_name,rank_s_name',
                'projectTheme:id,name_rpg,name_normal',
            ])
            ->orderBy('name')
            ->get();

        $travelerIds = $travelers->pluck('id');
        $storagePrefix = rtrim((string) parse_url((string) config('app.url'), PHP_URL_PATH), '/').'/storage/';

        $activeQuests = Quest::query()->where('is_active', true)->get();

        $allLogs = QuestLog::query()
            ->whereIn('user_id', $travelerIds)
            ->with('quest:id,title,frequency,xp_reward')
            ->orderByDesc('completed_at')
            ->orderByDesc('id')
            ->get();

        $logsByUser = $allLogs->groupBy('user_id');

        $reports = TravelerReport::query()
            ->whereIn('user_id', $travelerIds)
            ->orderByDesc('report_date')
            ->orderByDesc('id')
            ->limit(100)
            ->get(['id', 'user_id', 'report_date', 'type', 'title', 'content', 'image_path', 'status']);

        $reportsByUser = $reports->groupBy('user_id');

        $feedbacks = MentorFeedback::query()
            ->whereIn('student_id', $travelerIds)
            ->with('trainer:id,name')
            ->orderByDesc('id')
            ->get();

        $feedbacksByStudent = $feedbacks->groupBy('student_id');

        $studentRows = $travelers->map(function (User $student) use ($activeQuests, $logsByUser, $reportsByUser, $feedbacksByStudent, $storagePrefix): array {
            $divisionValue = $student->division?->value;
            $relevantQuests = $activeQuests->filter(
                fn (Quest $q) => $q->division === null || $q->division === $divisionValue
            );

            $studentLogs = $logsByUser->get($student->id, collect());
            $totalXp = (int) $studentLogs->sum('xp_earned');
            $completedDistinct = $studentLogs->pluck('quest_id')->unique()->count();
            $studentReports = $reportsByUser->get($student->id, collect());
            $studentFeedbacks = $feedbacksByStudent->get($student->id, collect());

            return [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'division' => $divisionValue,
                'division_label' => $student->division?->label(),
                'guild_name' => $student->guild?->name,
                'class_name' => $student->currentClassName(),
                'project_theme_id' => $student->project_theme_id,
                'project_theme_name' => $student->projectTheme?->name_normal ?? $student->projectTheme?->name_rpg,
                'main_quest_title' => $student->main_quest_title,
                'total_xp' => $totalXp,
                'quests_done' => $completedDistinct,
                'quests_total' => $relevantQuests->count(),
                'feedbacks_count' => $studentFeedbacks->count(),
                'recent_logs' => $studentLogs->take(8)->map(fn (QuestLog $log): array => [
                    'id' => $log->id,
                    'quest_title' => $log->quest?->title ?? 'Quest',
                    'frequency' => $log->quest?->frequency ?? 'daily',
                    'xp_earned' => $log->xp_earned,
                    'notes' => $log->notes,
                    'proof_ref' => $log->proof_ref,
                    'proof_image_url' => $log->proof_image_path
                        ? $storagePrefix.ltrim($log->proof_image_path, '/')
                        : null,
                    'completed_at' => $log->completed_at?->format('Y-m-d'),
                ])->values()->all(),
                'recent_reports' => $studentReports->take(6)->map(fn (TravelerReport $r): array => [
                    'id' => $r->id,
                    'report_date' => $r->report_date?->format('Y-m-d'),
                    'type' => $r->type,
                    'title' => $r->title,
                    'content' => $r->content,
                    'image_url' => $r->image_path ? $storagePrefix.ltrim($r->image_path, '/') : null,
                ])->values()->all(),
                'feedbacks' => $studentFeedbacks->take(10)->map(fn (MentorFeedback $f): array => [
                    'id' => $f->id,
                    'trainer_name' => $f->trainer?->name ?? 'Mentor',
                    'message' => $f->message,
                    'created_at' => $f->created_at?->format('Y-m-d H:i'),
                ])->values()->all(),
            ];
        })->values()->all();

        $themes = ProjectTheme::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(fn (ProjectTheme $t): array => [
                'id' => $t->id,
                'name_rpg' => $t->name_rpg,
                'name_normal' => $t->name_normal,
                'students_count' => $travelers->where('project_theme_id', $t->id)->count(),
            ])
            ->values()
            ->all();

        $recentLogs = $allLogs->take(30)->map(function (QuestLog $log) use ($travelers, $storagePrefix): array {
            $owner = $travelers->firstWhere('id', $log->user_id);

            return [
                'id' => $log->id,
                'student_name' => $owner?->name ?? 'Siswa',
                'division_label' => $owner?->division?->label(),
                'quest_title' => $log->quest?->title ?? 'Quest',
                'xp_earned' => $log->xp_earned,
                'notes' => $log->notes,
                'proof_ref' => $log->proof_ref,
                'proof_image_url' => $log->proof_image_path
                    ? $storagePrefix.ltrim($log->proof_image_path, '/')
                    : null,
                'completed_at' => $log->completed_at?->format('Y-m-d'),
            ];
        })->values()->all();

        $recentReports = $reports->take(30)->map(function (TravelerReport $r) use ($travelers, $storagePrefix): array {
            $owner = $travelers->firstWhere('id', $r->user_id);

            return [
                'id' => $r->id,
                'student_name' => $owner?->name ?? 'Siswa',
                'report_date' => $r->report_date?->format('Y-m-d'),
                'type' => $r->type,
                'title' => $r->title,
                'content' => $r->content,
                'image_url' => $r->image_path ? $storagePrefix.ltrim($r->image_path, '/') : null,
            ];
        })->values()->all();

        return Inertia::render('Trainer/Dashboard', [
            'assignmentScope' => MentorAssignment::summarizeForTrainer($trainer),
            'students' => $studentRows,
            'themes' => $themes,
            'recentLogs' => $recentLogs,
            'recentReports' => $recentReports,
            'summary' => [
                'totalStudents' => count($studentRows),
                'withMainQuest' => $travelers->whereNotNull('project_theme_id')->count(),
                'totalCompletedQuests' => $allLogs->count(),
                'totalXpEarned' => (int) $allLogs->sum('xp_earned'),
                'totalFeedbacks' => $feedbacks->count(),
                'dkvCount' => $travelers->where('division', DivisionType::DKV)->count(),
                'dmCount' => $travelers->where('division', DivisionType::DIGITAL_MARKETER)->count(),
                'progCount' => $travelers->where('division', DivisionType::PROGRAMMER)->count(),
            ],
        ]);
    }

    /**
     * Mengirim feedback bimbingan Mentor terhadap progres Main Quest siswa.
     */
    public function storeFeedback(Request $request, User $student): RedirectResponse
    {
        abort_unless($student->role === UserRole::TRAVELER, 404);
        abort_unless($request->user()->supervisesStudent($student), 403);

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:1000'],
        ]);

        MentorFeedback::create([
            'trainer_id' => $request->user()->id,
            'student_id' => $student->id,
            'project_theme_id' => $student->project_theme_id,
            'message' => trim($validated['message']),
        ]);

        return back()->with('success', "Feedback untuk {$student->name} berhasil dikirim.");
    }
}
