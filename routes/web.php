<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => redirect()->route('login'));

Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
