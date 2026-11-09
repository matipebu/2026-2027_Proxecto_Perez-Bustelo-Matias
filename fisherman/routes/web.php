<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (request()->user()) {
        return redirect()->route('mapa');
    }
    
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('mapa', 'mapa')->name('mapa');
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
    return Inertia::render('pagos/registro-negocio'); 
});

require __DIR__.'/settings.php';