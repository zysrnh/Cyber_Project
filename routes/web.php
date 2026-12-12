<?php

use App\Enums\UserRole;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DatasetController as AdminDatasetController;
use App\Http\Controllers\Admin\InviteTokenController as AdminInviteTokenController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Landing'))->name('landing');

Route::middleware('guest')->group(function (): void {
    Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::middleware('auth')->group(function (): void {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::get('/dashboard', function (Request $request) {
        $user = $request->user();

        if ($user?->role === UserRole::SUPER_ADMIN) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('Dashboard/PendingRole');
    })->name('dashboard');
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
    });
