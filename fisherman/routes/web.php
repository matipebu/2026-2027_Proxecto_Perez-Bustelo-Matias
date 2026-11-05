<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::get('/aviso-legal', function () {
    return Inertia::render('legal/avisoLegal');
});

Route::get('/privacidad', function () {
    return Inertia::render('legal/politicaPrivacidad');
});

Route::get('/cookies', function () {
    return Inertia::render('legal/politicaCookies');
});

Route::get('/negocios/registro', function () {
    return Inertia::render('pagos/registro-negocio'); // O la ruta donde guardes el archivo
});


require __DIR__.'/settings.php';
