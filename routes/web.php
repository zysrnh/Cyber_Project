<?php

use App\Enums\UserRole;
use App\Http\Controllers\Admin\AccountController as AdminAccountController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DatasetController as AdminDatasetController;
use App\Http\Controllers\Admin\GuildController as AdminGuildController;
use App\Http\Controllers\Admin\InviteTokenController as AdminInviteTokenController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\ProfileAccountController;
use App\Http\Controllers\ProfileAvatarController;
use App\Http\Controllers\GuildLeader\GuildLeaderController;
use App\Http\Controllers\MainBoss\MainBossController;
use App\Http\Controllers\QuestMaster\QuestMasterController;
use App\Http\Controllers\Trainer\TrainerController;
use App\Http\Controllers\Traveler\TravelerController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Landing'))->name('landing');

Route::middleware('guest')->group(function (): void {
    Route::get('/enter', fn () => Inertia::render('Auth/Enter'))->name('enter');
    Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');

    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::get('/register/check-token', [RegisteredUserController::class, 'checkToken'])->name('register.check-token');
    Route::post('/register', [RegisteredUserController::class, 'store'])->name('register.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::post('/profile/avatar', [ProfileAvatarController::class, 'update'])->name('profile.avatar.update');
    Route::delete('/profile/avatar', [ProfileAvatarController::class, 'destroy'])->name('profile.avatar.destroy');
    Route::patch('/profile/name', [ProfileAccountController::class, 'updateName'])->name('profile.name.update');
    Route::put('/profile/password', [ProfileAccountController::class, 'updatePassword'])->name('profile.password.update');

    Route::get('/dashboard', function (Request $request) {
        $user = $request->user();

        if ($user?->role === UserRole::SUPER_ADMIN) {
            return redirect()->route('admin.dashboard');
        }

        if ($user?->role === UserRole::GUILD_LEADER) {
            return redirect()->route('guild-leader.dashboard');
        }

        if ($user?->role === UserRole::QUEST_MASTER) {
            return redirect()->route('quest-master.dashboard');
        }

        if ($user?->role === UserRole::TRAINER) {
            return redirect()->route('trainer.dashboard');
        }

        if ($user?->role === UserRole::MAIN_BOSS) {
            return redirect()->route('main-boss.dashboard');
        }

        if ($user?->role === UserRole::TRAVELER) {
            return $user->needsTravelerOnboarding()
                ? redirect()->route('traveler.onboarding')
                : redirect()->route('traveler.dashboard');
        }

        return Inertia::render('Dashboard/PendingRole');
    })->name('dashboard');
});

Route::middleware(['auth', 'role:traveler'])
    ->prefix('traveler')
    ->name('traveler.')
    ->group(function (): void {
        Route::get('/onboarding', [TravelerController::class, 'onboarding'])->name('onboarding');
        Route::post('/onboarding', [TravelerController::class, 'storeOnboarding'])->name('onboarding.store');
        Route::get('/dashboard', [TravelerController::class, 'dashboard'])->name('dashboard');
        Route::post('/quests/{quest}/toggle', [TravelerController::class, 'toggleQuest'])->name('quests.toggle');
        Route::post('/rank-up', [TravelerController::class, 'rankUp'])->name('rank-up');
        Route::post('/main-quest-survey', [TravelerController::class, 'submitMainQuestSurvey'])->name('main-quest.survey');
        Route::post('/main-quest', [TravelerController::class, 'selectMainQuest'])->name('main-quest.select');
        Route::post('/reports', [TravelerController::class, 'storeReport'])->name('reports.store');
        Route::delete('/reports/{report}', [TravelerController::class, 'destroyReport'])->name('reports.destroy');
    });

Route::middleware(['auth', 'role:guild_leader'])
    ->prefix('guild-leader')
    ->name('guild-leader.')
    ->group(function (): void {
        Route::get('/dashboard', [GuildLeaderController::class, 'index'])->name('dashboard');
    });

Route::middleware(['auth', 'role:quest_master'])
    ->prefix('quest-master')
    ->name('quest-master.')
    ->group(function (): void {
        Route::get('/dashboard', [QuestMasterController::class, 'index'])->name('dashboard');
        Route::post('/tokens', [QuestMasterController::class, 'storeToken'])->name('tokens.store');
        Route::patch('/tokens/{inviteToken}/toggle', [QuestMasterController::class, 'toggleToken'])->name('tokens.toggle');
        Route::post('/quests', [QuestMasterController::class, 'storeQuest'])->name('quests.store');
        Route::patch('/quests/{quest}/toggle', [QuestMasterController::class, 'toggleQuest'])->name('quests.toggle');
        Route::put('/mentors/{mentor}/assignments', [QuestMasterController::class, 'updateMentorAssignments'])->name('mentors.assignments');
    });

Route::middleware(['auth', 'role:trainer'])
    ->prefix('trainer')
    ->name('trainer.')
    ->group(function (): void {
        Route::get('/dashboard', [TrainerController::class, 'index'])->name('dashboard');
        Route::post('/students/{student}/feedback', [TrainerController::class, 'storeFeedback'])->name('feedback.store');
    });

Route::middleware(['auth', 'role:main_boss'])
    ->prefix('main-boss')
    ->name('main-boss.')
    ->group(function (): void {
        Route::get('/dashboard', [MainBossController::class, 'index'])->name('dashboard');
        Route::post('/students/{student}/evaluate', [MainBossController::class, 'evaluate'])->name('students.evaluate');
    });

Route::middleware(['auth', 'role:super_admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::post('/classes', [AdminDatasetController::class, 'storeClassLine'])->name('classes.store');
        Route::put('/classes/{classLine}', [AdminDatasetController::class, 'updateClassLine'])->name('classes.update');
        Route::patch('/classes/{classLine}/toggle', [AdminDatasetController::class, 'toggleClassLine'])->name('classes.toggle');
        Route::delete('/classes/{classLine}', [AdminDatasetController::class, 'destroyClassLine'])->name('classes.destroy');

        Route::post('/themes', [AdminDatasetController::class, 'storeTheme'])->name('themes.store');
        Route::put('/themes/{theme}', [AdminDatasetController::class, 'updateTheme'])->name('themes.update');
        Route::patch('/themes/{theme}/toggle', [AdminDatasetController::class, 'toggleTheme'])->name('themes.toggle');
        Route::delete('/themes/{theme}', [AdminDatasetController::class, 'destroyTheme'])->name('themes.destroy');

        Route::post('/tokens', [AdminInviteTokenController::class, 'store'])->name('tokens.store');
        Route::patch('/tokens/{inviteToken}/toggle', [AdminInviteTokenController::class, 'toggle'])->name('tokens.toggle');
        Route::delete('/tokens/{inviteToken}', [AdminInviteTokenController::class, 'destroy'])->name('tokens.destroy');

        Route::post('/guilds', [AdminGuildController::class, 'storeGuild'])->name('guilds.store');
        Route::patch('/guilds/{guild}/toggle', [AdminGuildController::class, 'toggleGuild'])->name('guilds.toggle');
        Route::delete('/guilds/{guild}', [AdminGuildController::class, 'destroyGuild'])->name('guilds.destroy');

        Route::post('/periods', [AdminGuildController::class, 'storePeriod'])->name('periods.store');
        Route::patch('/periods/{period}/toggle', [AdminGuildController::class, 'togglePeriod'])->name('periods.toggle');
        Route::delete('/periods/{period}', [AdminGuildController::class, 'destroyPeriod'])->name('periods.destroy');

        Route::post('/accounts', [AdminAccountController::class, 'store'])->name('accounts.store');
        Route::put('/accounts/{user}/assignments', [AdminAccountController::class, 'updateAssignments'])->name('accounts.assignments');
        Route::patch('/accounts/{user}/role', [AdminAccountController::class, 'updateRole'])->name('accounts.role');
        Route::patch('/accounts/{user}/toggle', [AdminAccountController::class, 'toggle'])->name('accounts.toggle');
        Route::delete('/accounts/{user}', [AdminAccountController::class, 'destroy'])->name('accounts.destroy');
    });
