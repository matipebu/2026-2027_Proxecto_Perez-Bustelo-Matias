<?php

namespace App\Http\Controllers;

use App\Models\PuntoDePesca;
use App\Models\User;
use App\Models\Zona;
use App\Services\CondicionesMarinasService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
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
            'puntos'               => $puntos,
            'zonas'                => $zonas,
            'esPremium'            => $request->user()->esPremium(),
            'limitePuntosGratuito' => User::LIMITE_PUNTOS_GRATUITO,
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
     * Devuelve el tiempo, oleaje y mareas en tiempo real para un punto de pesca del usuario.
     */
    public function condiciones(
        Request $request,
        PuntoDePesca $punto,
        CondicionesMarinasService $servicio
    ): JsonResponse {
        if ($punto->user_id !== $request->user()->id) {
            abort(403);
        }

        $lat = $punto->coordenadas['lat'] ?? $punto->coordenadas[0] ?? null;
        $lng = $punto->coordenadas['lng'] ?? $punto->coordenadas[1] ?? null;

        if ($lat === null || $lng === null) {
            return response()->json(['message' => 'El punto no tiene coordenadas válidas.'], 422);
        }

        $fecha = $request->query('fecha');
        if ($fecha !== null && ! preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $fecha)) {
            $fecha = null;
        }

        $datos = $servicio->obtenerCondiciones(
            (float) $lat,
            (float) $lng,
            $request->user()->esPremium(),
            $fecha ? (string) $fecha : null
        );

        return response()->json($datos);
    }

    /**
     * Almacena un nuevo punto de pesca en la base de datos.
     */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->rol !== 'pescador') {
            abort(403, 'Solo los usuarios pescadores pueden crear puntos de pesca.');
        }

        if (! $user->esPremium() && $user->puntos()->count() >= User::LIMITE_PUNTOS_GRATUITO) {
            Inertia::flash('toast', [
                'type'    => 'error',
                'message' => sprintf(
                    'Has alcanzado el límite de %d puntos del plan gratuito. Hazte Premium para añadir puntos ilimitados.',
                    User::LIMITE_PUNTOS_GRATUITO
                ),
            ]);

            return back();
        }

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

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Punto guardado correctamente.',
        ]);

        return redirect()->route('mapa.punto', $punto);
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

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Punto actualizado correctamente.',
        ]);

        return redirect()->route('mapa.punto', $punto);
    }

    /**
     * Elimina un punto de pesca del usuario junto con todas sus capturas y fotos asociadas.
     */
    public function destroy(Request $request, PuntoDePesca $punto): RedirectResponse
    {
        if ($punto->user_id !== $request->user()->id) {
            abort(403);
        }

        $capturas = $punto->capturas()->get();
        $totalCapturas = $capturas->count();
        $nombrePunto = $punto->nombre;

        // Eliminar del disco las fotografías de las capturas asociadas
        foreach ($capturas as $captura) {
            if ($captura->foto_url && ! str_starts_with($captura->foto_url, 'http')) {
                Storage::disk('public')->delete($captura->foto_url);
            }
        }

        // Eliminar del disco fotografias del punto
        if (is_array($punto->fotos)) {
            foreach ($punto->fotos as $foto) {
                if (is_string($foto) && ! str_starts_with($foto, 'http')) {
                    Storage::disk('public')->delete($foto);
                }
            }
        }

        DB::transaction(function () use ($punto) {
            $punto->capturas()->delete();
            $punto->delete();
        });

        $mensaje = $totalCapturas > 0
            ? sprintf(
                'Punto "%s" y %d %s eliminados correctamente.',
                $nombrePunto,
                $totalCapturas,
                $totalCapturas === 1 ? 'captura asociada' : 'capturas asociadas'
            )
            : sprintf('Punto "%s" eliminado correctamente.', $nombrePunto);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => $mensaje,
        ]);

        // Si se eliminó desde /mapa/{punto}, redirigir al mapa general para evitar 404
        $rutaPrevia = parse_url(url()->previous(), PHP_URL_PATH) ?? '';
        if (str_starts_with($rutaPrevia, '/mapa')) {
            return redirect()->route('mapa');
        }

        return redirect()->back();
    }
}
