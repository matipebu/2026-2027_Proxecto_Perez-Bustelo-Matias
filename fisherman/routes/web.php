<?php

use Illuminate\Support\Facades\Route;

//Por defecto
Route::get('/', function () {
    return request()->user()
        ? to_route('mapa')
        : inertia('welcome');
})->name('home');

// Rutas protegidas (usuarios autenticados)
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('mapa', 'mapa')->name('mapa');
    Route::inertia('puntos', 'puntos')->name('puntos');
    Route::inertia('capturas', 'capturas')->name('capturas');
    Route::inertia('capturas/crear', 'capturas/crear')->name('capturas.crear');
    Route::inertia('suscripcion', 'pagos/suscripcion')->name('suscripcion');
});

// Rutas públicas
Route::inertia('aviso-legal', 'legal/avisoLegal')->name('legal.aviso');
Route::inertia('privacidad', 'legal/politicaPrivacidad')->name('legal.privacidad');
Route::inertia('cookies', 'legal/politicaCookies')->name('legal.cookies');
Route::inertia('negocios/registro', 'pagos/registro-negocio')->name('negocios.registro');

require __DIR__.'/settings.php';