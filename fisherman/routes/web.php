<?php

use App\Http\Controllers\CapturaController;
use App\Http\Controllers\MapaController;
use App\Http\Controllers\PuntoDePescaController;
use Illuminate\Support\Facades\Route;

// Por defecto
Route::get('/', function () {
    return request()->user()
        ? to_route('mapa')
        : inertia('welcome');
})->name('home');

// Rutas protegidas
Route::middleware(['auth', 'verified'])->group(function () {

    // PUNTOS 
    Route::get('puntos', [PuntoDePescaController::class, 'index'])->name('puntos');
    Route::post('puntos', [PuntoDePescaController::class, 'store'])->name('puntos.store');
    Route::put('puntos/{punto}', [PuntoDePescaController::class, 'update'])->name('puntos.update');
    Route::delete('puntos/{punto}', [PuntoDePescaController::class, 'destroy'])->name('puntos.destroy');

    // MAPA 
    Route::get('mapa', [MapaController::class, 'index'])->name('mapa');
    Route::get('mapa/{punto}/editar', [MapaController::class, 'editar'])->name('mapa.editar');
    Route::get('mapa/{punto}', [MapaController::class, 'index'])->name('mapa.punto');
    Route::get('zonas/detectar', [PuntoDePescaController::class, 'detectarZona'])->name('zonas.detectar');

    // CAPTURAS 
    Route::get('capturas', [CapturaController::class, 'index'])->name('capturas');
    Route::get('capturas/crear', [CapturaController::class, 'create'])->name('capturas.crear');
    Route::get('capturas/{captura}/editar', [CapturaController::class, 'edit'])->name('capturas.edit');
    
    Route::post('capturas', [CapturaController::class, 'store'])->name('capturas.store');
    Route::put('capturas/{captura}', [CapturaController::class, 'update'])->name('capturas.update');
    Route::delete('capturas/{captura}', [CapturaController::class, 'destroy'])->name('capturas.destroy');

    // PAGOS Y SUSCRIPCIONES
    Route::inertia('suscripcion', 'pagos/suscripcion')->name('suscripcion');
});

// Rutas públicas
Route::inertia('aviso-legal', 'legal/avisoLegal')->name('legal.aviso');
Route::inertia('privacidad', 'legal/politicaPrivacidad')->name('legal.privacidad');
Route::inertia('cookies', 'legal/politicaCookies')->name('legal.cookies');
Route::inertia('negocios/registro', 'pagos/registro-negocio')->name('negocios.registro');

require __DIR__.'/settings.php';
