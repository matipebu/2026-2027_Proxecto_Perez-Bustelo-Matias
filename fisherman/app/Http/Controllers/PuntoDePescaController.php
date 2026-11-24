<?php

namespace App\Http\Controllers;

use App\Models\PuntoDePesca;
use App\Models\Zona;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;

class PuntoDePescaController extends Controller
{
    /**
     * Muestra el listado de puntos de pesca del usuario y las zonas disponibles para filtrar.
     */
    public function index(Request $request): Response
    {
        $puntos = $request->user()
            ->puntos()
            ->with('zona')
            ->withCount('capturas')
            ->latest()
            ->get();

        // Obtener únicamente las zonas donde el usuario tiene puntos guardados
        $zonas = $puntos->pluck('zona')
            ->filter()
            ->unique('id')
            ->sortBy('nombre')
            ->values();

        return Inertia::render('puntos', [
            'puntos' => $puntos,
            'zonas'  => $zonas,
        ]);
    }

    /**
     * Detecta la zona correspondiente a una latitud y longitud mediante PostGIS.
     */
    public function detectarZona(Request $request): JsonResponse
    {
        $request->validate([
            'lat' => ['required', 'numeric'],
            'lng' => ['required', 'numeric'],
        ]);

        $zona = Zona::detectarZona((float) $request->lat, (float) $request->lng);

        return response()->json([
            'zona' => $zona ? [
                'id'     => $zona->id,
                'nombre' => $zona->nombre,
            ] : null,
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

        // Si no se seleccionó zona manualmente, PostGIS la detecta por defecto
        $zonaId = $validated['zona_id'] ?? null;
        if (! $zonaId) {
            $zonaDetectada = Zona::detectarZona((float) $validated['lat'], (float) $validated['lng']);
            $zonaId = $zonaDetectada?->id;
        }

        $punto = $request->user()->puntos()->create([
            'nombre'      => $validated['nombre'],
            'coordenadas' => [
                'lat' => (float) $validated['lat'],
                'lng' => (float) $validated['lng'],
            ],
            'zona_id'     => $zonaId,
            'tipo'        => $validated['tipo'] ?? null,
            'notas'       => $validated['notas'] ?? null,
        ]);

        return redirect()->route('mapa.punto', $punto)->with('success', 'Punto guardado correctamente.');
    }

    /**
     * Actualiza un punto de pesca existente del usuario.
     */
    public function update(Request $request, PuntoDePesca $punto): RedirectResponse
    {
        if ($punto->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'nombre'  => ['required', 'string', 'max:255'],
            'lat'     => ['required', 'numeric'],
            'lng'     => ['required', 'numeric'],
            'zona_id' => ['nullable', 'exists:zonas,id'],
            'tipo'    => ['nullable', 'string', 'max:50'],
            'notas'   => ['nullable', 'string', 'max:1000'],
        ]);

        $zonaId = $validated['zona_id'] ?? null;
        if (! $zonaId) {
            $zonaDetectada = Zona::detectarZona((float) $validated['lat'], (float) $validated['lng']);
            $zonaId = $zonaDetectada?->id;
        }

        $punto->update([
            'nombre'      => $validated['nombre'],
            'coordenadas' => [
                'lat' => (float) $validated['lat'],
                'lng' => (float) $validated['lng'],
            ],
            'zona_id'     => $zonaId,
            'tipo'        => $validated['tipo'] ?? null,
            'notas'       => $validated['notas'] ?? null,
        ]);

        return redirect()->route('mapa.punto', $punto)->with('success', 'Punto actualizado correctamente.');
    }

    /**
     * Elimina un punto de pesca del usuario.
     */
    public function destroy(Request $request, PuntoDePesca $punto): RedirectResponse
    {
        if ($punto->user_id !== $request->user()->id) {
            abort(403);
        }

        $punto->delete();

        return redirect()->back()->with('success', 'Punto eliminado correctamente.');
    }
}
