<?php

namespace App\Http\Controllers\Traveler;

use App\Enums\DivisionType;
use App\Http\Controllers\Controller;
use App\Models\BossEvaluation;
use App\Models\MentorFeedback;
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
            'bossEvaluations.evaluator:id,name',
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
                    'notes' => $log?->notes,
                    'proofRef' => $log?->proof_ref,
                    'proofImageUrl' => $log?->proof_image_path
                        ? rtrim((string) parse_url((string) config('app.url'), PHP_URL_PATH), '/') . '/storage/' . ltrim($log->proof_image_path, '/')
                        : null,
                ];
            })
            ->values();

        $totalCompletedQuests = QuestLog::query()
            ->where('user_id', $user->id)
            ->count();

        $totalXp = (int) QuestLog::query()
            ->where('quest_logs.user_id', $user->id)
            ->join('quests', 'quests.id', '=', 'quest_logs.quest_id')
            ->sum('quests.xp_reward');

        $totalReports = TravelerReport::query()
            ->where('user_id', $user->id)
            ->count();

        $xpPerLevel = 100;
        $currentRank = $user->effectiveClassRank();
        $levelCap = User::levelCapForRank($currentRank);
        $capXp = $levelCap * $xpPerLevel;
        $rawLevel = intdiv($totalXp, $xpPerLevel) + 1;
        $isAtLevelCap = $totalXp >= $capXp;
        $level = min($levelCap, $rawLevel);
        $currentLevelXp = $isAtLevelCap ? $xpPerLevel : ($totalXp % $xpPerLevel);
        $progressPercent = $isAtLevelCap ? 100 : (int) round(($currentLevelXp / $xpPerLevel) * 100);
        $nextRank = $user->nextClassRank();
        $canRankUp = $isAtLevelCap && $nextRank !== null && $classLine !== null;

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
                    'imageUrl' => $report->image_path
                        ? rtrim((string) parse_url((string) config('app.url'), PHP_URL_PATH), '/') . '/storage/' . ltrim($report->image_path, '/')
                        : null,
                    'status' => $report->status,
                ])
                ->values(),
            'quests' => $quests,
            'questPeriods' => [
                'dailyLabel' => now()->translatedFormat('d M Y'),
                'weeklyLabel' => 'Minggu ' . now()->format('W · o'),
            ],
            'progression' => [
                'totalXp' => $totalXp,
                'level' => $level,
                'levelCap' => $levelCap,
                'capXp' => $capXp,
                'isAtLevelCap' => $isAtLevelCap,
                'canRankUp' => $canRankUp,
                'nextRank' => $nextRank,
                'currentLevelXp' => $currentLevelXp,
                'nextLevelXp' => $xpPerLevel,
                'progressPercent' => $progressPercent,
                'currentRank' => $currentRank,
                'totalCompletedQuests' => $totalCompletedQuests,
                'totalReports' => $totalReports,
            ],
            'mentorFeedbacks' => MentorFeedback::query()
                ->where('student_id', $user->id)
                ->with('trainer:id,name')
                ->orderByDesc('id')
                ->limit(10)
                ->get()
                ->map(fn (MentorFeedback $f): array => [
                    'id' => $f->id,
                    'trainerName' => $f->trainer?->name ?? 'Mentor',
                    'message' => $f->message,
                    'createdAt' => $f->created_at?->format('d M Y H:i') ?? '-',
                ])
                ->values(),
            'bossEvaluations' => $user->bossEvaluations
                ->map(fn (BossEvaluation $eval): array => [
                    'id' => $eval->id,
                    'stage' => $eval->stage,
                    'stageLabel' => BossEvaluation::stageLabel($eval->stage),
                    'evaluatorName' => $eval->evaluator?->name ?? 'Penilai Utama',
                    'scoreProject' => $eval->score_project,
                    'scoreUiux' => $eval->score_uiux,
                    'scorePresentation' => $eval->score_presentation,
                    'totalScore' => $eval->total_score,
                    'decision' => $eval->decision,
                    'decisionLabel' => $eval->decisionLabel(),
                    'notes' => $eval->notes,
                    'evaluatedAt' => $eval->evaluated_at?->format('d M Y H:i') ?? '-',
                ])
                ->values(),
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
            if (
                $existing->proof_image_path
                && str_starts_with($existing->proof_image_path, 'quest-proofs/')
            ) {
                Storage::disk('public')->delete($existing->proof_image_path);
            }
            $existing->delete();

            return back()->with('success', "Status quest \"{$quest->title}\" dikembalikan ke belum selesai.");
        }

        $rules = match ($quest->code) {
            'DAILY-CHECKIN' => [
                'proof_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'notes' => ['required', 'string', 'min:3', 'max:500'],
                'proof_ref' => ['nullable', 'string', 'max:255'],
            ],
            'DAILY-PROGRESS' => [
                'proof_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'notes' => ['required', 'string', 'min:3', 'max:500'],
                'proof_ref' => ['nullable', 'string', 'max:255'],
            ],
            'DAILY-PROG-COMMIT' => [
                'proof_ref' => ['required', 'string', 'min:4', 'max:255'],
                'proof_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'notes' => ['nullable', 'string', 'max:500'],
            ],
            'DAILY-DKV-VISUAL' => [
                'proof_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'notes' => ['required', 'string', 'min:3', 'max:500'],
                'proof_ref' => ['nullable', 'string', 'max:255'],
            ],
            'DAILY-DM-CAMPAIGN' => [
                'notes' => ['required', 'string', 'min:5', 'max:1000'],
                'proof_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
                'proof_ref' => ['nullable', 'string', 'max:255'],
            ],
            'DAILY-LOGBOOK' => [
                'report_title' => ['required', 'string', 'min:3', 'max:160'],
                'notes' => ['required', 'string', 'min:5', 'max:2000'],
                'proof_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            ],
            default => [
                'notes' => ['nullable', 'string', 'max:1000'],
                'proof_ref' => ['nullable', 'string', 'max:255'],
                'proof_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            ],
        };

        $validated = $request->validate($rules);

        $proofImagePath = $request->hasFile('proof_image')
            ? $request->file('proof_image')->store('quest-proofs', 'public')
            : null;

        if ($quest->code === 'DAILY-LOGBOOK') {
            TravelerReport::query()->create([
                'user_id' => $user->id,
                'report_date' => now()->toDateString(),
                'type' => 'daily',
                'title' => trim((string) $validated['report_title']),
                'content' => trim((string) $validated['notes']),
                'image_path' => $proofImagePath,
                'status' => 'submitted',
            ]);
        }

        QuestLog::query()->create([
            'quest_id' => $quest->id,
            'user_id' => $user->id,
            'period_key' => $periodKey,
            'status' => 'completed',
            'notes' => isset($validated['notes']) ? trim((string) $validated['notes']) : null,
            'proof_ref' => isset($validated['proof_ref']) ? trim((string) $validated['proof_ref']) : null,
            'proof_image_path' => $proofImagePath,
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
            'audience' => ['required', Rule::in(['public_clients', 'sme_merchants', 'students_community', 'internal_team'])],
            'featureStyle' => ['required', Rule::in(['showcase_gallery', 'booking_order', 'catalog_search', 'tracking_recap'])],
            'skillGoal' => ['required', Rule::in(['ui_clarity', 'crud_flow', 'reporting'])],
            'workPace' => ['required', Rule::in(['creative_exploration', 'structured_logic', 'practical_impact'])],
            'projectName' => ['required', 'string', 'min:3', 'max:160'],
        ]);

        // Match Main Quest survey pool to the student's current class rank:
        // Rank C -> basic, Rank B -> advance, Rank A/S -> expert
        $targetDifficulty = match ($user->effectiveClassRank()) {
            'B' => 'advance',
            'A', 'S' => 'expert',
            default => 'basic',
        };

        $themes = ProjectTheme::query()
            ->where('is_active', true)
            ->where('difficulty', $targetDifficulty)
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

        // Count how many travelers in the SAME guild/school already use each theme
        $assignedCounts = User::query()
            ->whereNotNull('project_theme_id')
            ->when(
                $user->guild_id !== null,
                fn ($query) => $query->where('guild_id', $user->guild_id),
                fn ($query) => $query->whereNull('guild_id'),
            )
            ->selectRaw('project_theme_id, COUNT(*) as total')
            ->groupBy('project_theme_id')
            ->pluck('total', 'project_theme_id');

        $keywordBuckets = [
            'focus' => [
                'company_profile' => ['company profile', 'portofolio', 'studio', 'agensi', 'kafe', 'branding', 'ekstrakurikuler'],
                'landing_page' => ['landing page', 'umkm', 'event', 'wisata', 'kampanye', 'donasi', 'promo', 'apotek'],
                'operations' => ['inventaris', 'kasir', 'reservasi', 'jadwal', 'servis', 'helpdesk', 'stok', 'laundry', 'sewa'],
                'education' => ['absensi', 'jurnal', 'perpustakaan', 'warga', 'komunitas', 'sosial', 'buku', 'ekstrakurikuler'],
            ],
            'audience' => [
                'public_clients' => ['company profile', 'wisata', 'kafe', 'kos', 'portofolio', 'kampanye', 'laundry', 'apotek'],
                'sme_merchants' => ['umkm', 'kasir', 'reservasi', 'kafe', 'produk', 'penjualan', 'laundry', 'sewa'],
                'students_community' => ['absensi', 'perpustakaan', 'event', 'donasi', 'komunitas', 'buku', 'ekstrakurikuler'],
                'internal_team' => ['inventaris', 'helpdesk', 'warga', 'servis', 'kasir', 'rekap', 'sewa'],
            ],
            'featureStyle' => [
                'showcase_gallery' => ['galeri', 'portofolio', 'studio', 'kafe', 'wisata', 'testimoni', 'ekstrakurikuler'],
                'booking_order' => ['reservasi', 'pendaftaran', 'event', 'order', 'whatsapp', 'meja', 'donasi', 'sewa', 'laundry'],
                'catalog_search' => ['katalog', 'buku', 'kos', 'umkm', 'wisata', 'pencarian', 'apotek', 'sewa'],
                'tracking_recap' => ['stok', 'kasir', 'rekap', 'tiket', 'servis', 'absensi', 'tindak lanjut', 'laundry'],
            ],
            'skillGoal' => [
                'ui_clarity' => ['profil', 'galeri', 'landing', 'wisata', 'kafe', 'studio'],
                'crud_flow' => ['inventaris', 'kasir', 'reservasi', 'peminjaman', 'servis', 'form'],
                'reporting' => ['rekap', 'jurnal', 'katalog', 'warga', 'donasi', 'status'],
            ],
            'workPace' => [
                'creative_exploration' => ['kreatif', 'desain', 'portofolio', 'wisata', 'kampanye'],
                'structured_logic' => ['inventaris', 'perpustakaan', 'helpdesk', 'servis', 'absensi'],
                'practical_impact' => ['umkm', 'kasir', 'reservasi', 'kos', 'warga', 'donasi'],
            ],
        ];

        // Score each Basic theme by survey fit, penalize already-used themes, and add random jitter
        $scored = $themes->map(function (ProjectTheme $theme) use ($validated, $keywordBuckets, $assignedCounts): array {
            $haystack = strtolower($theme->title . ' ' . $theme->category . ' ' . ($theme->description ?? ''));
            $score = 0;

            foreach ($keywordBuckets as $field => $mapping) {
                $answer = $validated[$field] ?? '';
                foreach ($mapping[$answer] ?? [] as $keyword) {
                    if (str_contains($haystack, $keyword)) {
                        $score += 18;
                    }
                }
            }

            // Strongly prefer themes not yet assigned to other travelers to minimize duplicates
            $usageCount = (int) ($assignedCounts[$theme->id] ?? 0);
            $score -= $usageCount * 45;

            // Random jitter so identical survey answers still spread across matching themes
            $score += random_int(0, 24);

            return [
                'theme' => $theme,
                'score' => $score,
                'usage' => $usageCount,
            ];
        })->sortByDesc('score')->values();

        // Pick randomly from top 5 candidates (weighted toward least-assigned)
        $topPool = $scored->take(min(5, $scored->count()));
        $minUsageInPool = $topPool->min('usage');
        $leastUsedPool = $topPool->where('usage', $minUsageInPool)->values();
        $chosen = $leastUsedPool->isNotEmpty()
            ? $leastUsedPool->random()
            : $topPool->random();

        /** @var ProjectTheme $assignedTheme */
        $assignedTheme = $chosen['theme'];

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

        // Auto-complete today's DAILY-LOGBOOK quest when saving a daily journal entry for today
        $autoCompletedLogbook = false;
        if (
            $validated['type'] === 'daily'
            && \Illuminate\Support\Carbon::parse($validated['report_date'])->isToday()
        ) {
            $logbookQuest = Quest::query()
                ->where('code', 'DAILY-LOGBOOK')
                ->where('is_active', true)
                ->first();

            if ($logbookQuest) {
                $todayKey = Quest::currentPeriodKey('daily');
                $log = QuestLog::query()->firstOrCreate(
                    [
                        'quest_id' => $logbookQuest->id,
                        'user_id' => $user->id,
                        'period_key' => $todayKey,
                    ],
                    [
                        'status' => 'completed',
                        'notes' => $validated['title'] . ' — ' . $validated['content'],
                        'proof_image_path' => $imagePath,
                        'completed_at' => now(),
                    ],
                );
                $autoCompletedLogbook = $log->wasRecentlyCreated;
            }
        }

        $message = $autoCompletedLogbook
            ? "Laporan \"{$validated['title']}\" dicatat & Quest Isi Jurnal Harian otomatis selesai! (+15 XP)"
            : "Laporan \"{$validated['title']}\" berhasil dicatat ke jurnal!";

        return back()->with('success', $message);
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

    /**
     * Mempromosikan class rank siswa ketika XP sudah mencapai batas maksimal level pada rank aktif.
     */
    public function rankUp(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->load('classLine');

        $currentRank = $user->effectiveClassRank();
        $nextRank = $user->nextClassRank();

        if (! $user->classLine || $nextRank === null) {
            return back()->with('error', 'Kamu sudah mencapai puncak Rank tertinggi.');
        }

        $xpPerLevel = 100;
        $levelCap = User::levelCapForRank($currentRank);
        $requiredXp = $levelCap * $xpPerLevel;

        $totalXp = (int) QuestLog::query()
            ->where('quest_logs.user_id', $user->id)
            ->join('quests', 'quests.id', '=', 'quest_logs.quest_id')
            ->sum('quests.xp_reward');

        if ($totalXp < $requiredXp) {
            return back()->with('error', "EXP belum penuh! Capai Lv. {$levelCap} penuh ({$requiredXp} XP) sebelum naik ke Rank {$nextRank}.");
        }

        $user->update([
            'class_rank' => $nextRank,
            'project_theme_id' => null,
            'main_quest_title' => null,
        ]);

        $newClassName = $user->classLine->nameForRank($nextRank) ?? "Rank {$nextRank}";
        $nextCap = User::levelCapForRank($nextRank);

        return back()->with('success', "Ascension berhasil! Kamu resmi naik ke {$newClassName} (Rank {$nextRank}) · batas level terbuka hingga Lv. {$nextCap}.");
    }
}
