<?php

namespace App\Http\Controllers;

use App\Models\PuntoDePesca;
use App\Models\Zona;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class PuntoDePescaController extends Controller
{
    /**
     * Muestra la vista del mapa con los puntos de pesca del usuario y las zonas disponibles.
     */
    public function index(Request $request): Response
    {
        $puntos = $request->user()
            ->puntos()
            ->with('zona')
            ->latest()
            ->get();

        $zonas = Zona::select('id', 'nombre')->get();

        return Inertia::render('mapa', [
            'puntos' => $puntos,
            'zonas'  => $zonas,
        ]);
    }

    /**
     * Almacena un nuevo punto de pesca en la base de datos.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nombre'  => ['required', 'string', 'max:255'],
            'lat'     => ['required', 'numeric'],
            'lng'     => ['required', 'numeric'],
            'zona_id' => ['nullable', 'exists:zonas,id'],
            'tipo'    => ['nullable', 'string', 'max:50'],
            'notas'   => ['nullable', 'string', 'max:1000'],
        ]);

        $request->user()->puntos()->create([
            'nombre'      => $validated['nombre'],
            'coordenadas' => [
                'lat' => (float) $validated['lat'],
                'lng' => (float) $validated['lng'],
            ],
            'zona_id'     => $validated['zona_id'] ?? null,
            'tipo'        => $validated['tipo'] ?? null,
            'notas'       => $validated['notas'] ?? null,
        ]);

        return redirect()->route('mapa')->with('success', 'Punto gardado correctamente.');
    }
}
