<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Landing'))->name('landing');

Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
