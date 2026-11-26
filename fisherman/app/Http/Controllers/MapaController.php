<?php

namespace App\Http\Controllers;

use App\Models\PuntoDePesca;
use App\Models\Zona;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MapaController extends Controller
{
    /**
     * Muestra la vista interactiva del mapa con los puntos de pesca del usuario y las zonas.
     * Soporta opcionalmente seleccionar un punto o abrirlo directamente en modo edición.
     */
    public function index(Request $request, ?PuntoDePesca $punto = null, bool $editar = false): Response
    {
        // Si se recibe un punto en la ruta, asegurar que pertenezca al usuario autenticado
        if ($punto && $punto->user_id !== $request->user()->id) {
            abort(403);
        }

        $puntos = $request->user()
            ->puntos()
            ->with('zona')
            ->withCount('capturas')
            ->latest()
            ->get();

        $zonas = Zona::select('id', 'nombre')->orderBy('nombre')->get();

        return Inertia::render('mapa', [
            'puntos'       => $puntos,
            'zonas'        => $zonas,
            'puntoInicial' => $punto ? $punto->load('zona')->loadCount('capturas') : null,
            'modoEdicion'  => $editar,
        ]);
    }

    /**
     * Acceso directo para editar un punto en el mapa (/mapa/{punto}/editar).
     */
    public function editar(Request $request, PuntoDePesca $punto): Response
    {
        return $this->index($request, $punto, editar: true);
    }
}
