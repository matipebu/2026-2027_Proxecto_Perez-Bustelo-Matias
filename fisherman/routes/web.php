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

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('puntos', 'puntos')->name('puntos');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('capturas', 'capturas')->name('capturas');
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

//TEMPORALES
// routes/web.php
Route::get('/ui-capturas', function () {
    return Inertia::render('capturas'); // O la ruta donde tengas tu archivo
});


require __DIR__.'/settings.php';