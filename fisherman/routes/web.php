<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\CapturaController;
use App\Http\Controllers\MapaController;
use App\Http\Controllers\NegocioController;
use App\Http\Controllers\PuntoDePescaController;
use App\Http\Controllers\SuscripcionController;
use Illuminate\Support\Facades\Route;

// Por defecto
Route::get('/', function () {
    $user = request()->user();

    if ($user?->esAdministrador()) {
        return to_route('admin.index');
    }

    return $user
        ? to_route('mapa')
        : inertia('welcome');
})->name('home');

// Rutas protegidas
Route::middleware(['auth', 'verified'])->group(function () {

    // PUNTOS 
    Route::get('puntos', [PuntoDePescaController::class, 'index'])->name('puntos');
    Route::get('puntos/{punto}/condiciones', [PuntoDePescaController::class, 'condiciones'])->name('puntos.condiciones');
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
    Route::get('suscripcion', [SuscripcionController::class, 'index'])->name('suscripcion');

    // NEGOCIOS (Solo rol negocio)
    Route::prefix('negocios')->name('negocios.')->middleware('negocio')->group(function () {
        Route::get('/', [NegocioController::class, 'index'])->name('index');
        Route::post('/', [NegocioController::class, 'store'])->name('store');
        Route::put('/{anuncio}', [NegocioController::class, 'update'])->name('update');
        Route::delete('/{anuncio}', [NegocioController::class, 'destroy'])->name('destroy');
        Route::get('/geocodificar', [NegocioController::class, 'buscarDireccion'])->name('geocodificar');
        Route::get('/geocodificar-inverso', [NegocioController::class, 'direccionPorCoordenadas'])->name('geocodificar.inverso');
    });

    // ADMINISTRACIÓN (Solo rol administrador)
    Route::prefix('admin')->name('admin.')->middleware('admin')->group(function () {
        Route::get('/', [AdminController::class, 'index'])->name('index');

        Route::patch('usuarios/{usuario}/rol', [AdminController::class, 'actualizarRolUsuario'])->name('usuarios.rol');
        Route::delete('usuarios/{usuario}', [AdminController::class, 'eliminarUsuario'])->name('usuarios.destroy');

        Route::patch('anuncios/{anuncio}/estado', [AdminController::class, 'actualizarEstadoAnuncio'])->name('anuncios.estado');
        Route::delete('anuncios/{anuncio}', [AdminController::class, 'eliminarAnuncio'])->name('anuncios.destroy');

        Route::patch('suscripciones/{suscripcion}', [AdminController::class, 'actualizarSuscripcion'])->name('suscripciones.update');

        Route::patch('zonas/{zona}', [AdminController::class, 'actualizarZona'])->name('zonas.update');
        Route::post('zonas/recalcular', [AdminController::class, 'recalcularZonas'])->name('zonas.recalcular');
    });
});

// Rutas públicas
Route::inertia('aviso-legal', 'legal/avisoLegal')->name('legal.aviso');
Route::inertia('privacidad', 'legal/politicaPrivacidad')->name('legal.privacidad');
Route::inertia('cookies', 'legal/politicaCookies')->name('legal.cookies');
Route::inertia('negocios/registro', 'pagos/registro-negocio')->name('negocios.registro');

require __DIR__.'/settings.php';
