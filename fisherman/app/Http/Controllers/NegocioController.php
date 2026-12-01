<?php

namespace App\Http\Controllers;

use App\Models\Anuncio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NegocioController extends Controller
{
    /**
     * Muestra la gestión de anuncios del negocio autenticado.
     */
    public function index(Request $request): Response
    {
        $anuncios = $request->user()
            ->anuncios()
            ->latest('id')
            ->get()
            ->map(fn (Anuncio $anuncio) => [
                'id'                 => $anuncio->id,
                'nombre_negocio'     => $anuncio->nombre_negocio,
                'tipo_paquete'       => $anuncio->tipo_paquete,
                'estado'             => $anuncio->estado,
                'fecha_fin_contrato' => $anuncio->fecha_fin_contrato?->format('d/m/Y') ?? 'Pendiente de activar',
                'direccion'          => $anuncio->direccion,
                'telefono'           => $anuncio->telefono ?? '',
                'horario'            => $anuncio->horario ?? '',
                'categorias'         => $anuncio->categorias ?? [],
                'descripcion'        => $anuncio->descripcion ?? '',
                'web'                => $anuncio->web ?? '',
                'oferta'             => $anuncio->oferta ?? '',
                'coordenadas'        => $anuncio->coordenadas,
                'imagenUrl'          => $anuncio->imagen_url
                    ? (str_starts_with($anuncio->imagen_url, 'http') ? $anuncio->imagen_url : asset('storage/' . $anuncio->imagen_url))
                    : null,
            ]);

        return Inertia::render('negocios', [
            'anuncios' => $anuncios,
        ]);
    }

    /**
     * Crea un nuevo anuncio de negocio (inicia en estado pendiente hasta aprobación del admin).
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validarAnuncio($request);

        $imagenUrl = null;
        if ($request->hasFile('imagen')) {
            $imagenUrl = $request->file('imagen')->store('anuncios', 'public');
        }

        $request->user()->anuncios()->create([
            'nombre_negocio' => $validated['nombre_negocio'],
            'tipo_paquete'   => $validated['tipo_paquete'],
            'estado'         => 'pendiente',
            'coordenadas'    => [
                'lat' => (float) $validated['lat'],
                'lng' => (float) $validated['lng'],
            ],
            'direccion'      => $validated['direccion'],
            'telefono'       => $validated['telefono'] ?? null,
            'horario'        => $validated['horario'] ?? null,
            'categorias'     => $validated['categorias'] ?? [],
            'descripcion'    => $validated['descripcion'] ?? null,
            'web'            => $validated['web'] ?? null,
            'oferta'         => $validated['oferta'] ?? null,
            'imagen_url'     => $imagenUrl,
        ]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Anuncio creado y enviado a revisión. Aparecerá en el mapa al ser aprobado.',
        ]);

        return redirect()->route('negocios.index');
    }

    /**
     * Actualiza un anuncio perteneciente al negocio autenticado.
     */
    public function update(Request $request, Anuncio $anuncio): RedirectResponse
    {
        if ($anuncio->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $this->validarAnuncio($request);

        $imagenUrl = $anuncio->imagen_url;
        if ($request->hasFile('imagen')) {
            if ($anuncio->imagen_url && ! str_starts_with($anuncio->imagen_url, 'http')) {
                Storage::disk('public')->delete($anuncio->imagen_url);
            }
            $imagenUrl = $request->file('imagen')->store('anuncios', 'public');
        }

        $anuncio->update([
            'nombre_negocio' => $validated['nombre_negocio'],
            'tipo_paquete'   => $validated['tipo_paquete'],
            'coordenadas'    => [
                'lat' => (float) $validated['lat'],
                'lng' => (float) $validated['lng'],
            ],
            'direccion'      => $validated['direccion'],
            'telefono'       => $validated['telefono'] ?? null,
            'horario'        => $validated['horario'] ?? null,
            'categorias'     => $validated['categorias'] ?? [],
            'descripcion'    => $validated['descripcion'] ?? null,
            'web'            => $validated['web'] ?? null,
            'oferta'         => $validated['oferta'] ?? null,
            'imagen_url'     => $imagenUrl,
        ]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Datos del anuncio actualizados correctamente.',
        ]);

        return redirect()->route('negocios.index');
    }

    /**
     * Elimina un anuncio del negocio autenticado y su imagen si es local.
     */
    public function destroy(Request $request, Anuncio $anuncio): RedirectResponse
    {
        if ($anuncio->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($anuncio->imagen_url && ! str_starts_with($anuncio->imagen_url, 'http')) {
            Storage::disk('public')->delete($anuncio->imagen_url);
        }

        $anuncio->delete();

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Anuncio eliminado correctamente.',
        ]);

        return redirect()->route('negocios.index');
    }

    /**
     * Busca direcciones reales mediante OpenStreetMap Nominatim (proxy para cumplir User-Agent/CORS).
     */
    public function buscarDireccion(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:3', 'max:200'],
        ]);

        $response = Http::withHeaders([
            'User-Agent'      => 'FishermanApp/1.0',
            'Accept-Language' => 'es',
        ])
            ->timeout(6)
            ->get('https://nominatim.openstreetmap.org/search', [
                'q'              => $validated['q'],
                'format'         => 'jsonv2',
                'addressdetails' => 1,
                'limit'          => 5,
                'countrycodes'   => 'es',
            ]);

        if (! $response->successful()) {
            return response()->json(['resultados' => []], 502);
        }

        $resultados = collect($response->json())
            ->map(fn (array $item) => [
                'lat'          => (float) $item['lat'],
                'lng'          => (float) $item['lon'],
                'direccion'    => $this->formatearDireccionNominatim($item),
                'nombre_largo' => $item['display_name'] ?? '',
            ])
            ->values();

        return response()->json(['resultados' => $resultados]);
    }

    /**
     * Obtiene la dirección aproximada a partir de coordenadas (geocodificación inversa).
     */
    public function direccionPorCoordenadas(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $response = Http::withHeaders([
            'User-Agent'      => 'FishermanApp/1.0',
            'Accept-Language' => 'es',
        ])
            ->timeout(6)
            ->get('https://nominatim.openstreetmap.org/reverse', [
                'lat'            => $validated['lat'],
                'lon'            => $validated['lng'],
                'format'         => 'jsonv2',
                'addressdetails' => 1,
            ]);

        if (! $response->successful()) {
            return response()->json(['direccion' => null], 502);
        }

        $item = $response->json();

        return response()->json([
            'direccion' => is_array($item) ? $this->formatearDireccionNominatim($item) : null,
        ]);
    }

    /**
     * Reglas de validación compartidas para crear y editar un anuncio.
     */
    private function validarAnuncio(Request $request): array
    {
        return $request->validate([
            'nombre_negocio' => ['required', 'string', 'max:255'],
            'tipo_paquete'   => ['required', Rule::in(['basico', 'destacado'])],
            'direccion'      => ['required', 'string', 'max:255'],
            'lat'            => ['required', 'numeric', 'between:-90,90'],
            'lng'            => ['required', 'numeric', 'between:-180,180'],
            'telefono'       => ['nullable', 'string', 'max:50'],
            'horario'        => ['nullable', 'string', 'max:255'],
            'categorias'     => ['nullable', 'array'],
            'categorias.*'   => ['string', 'max:100'],
            'descripcion'    => ['nullable', 'string', 'max:1000'],
            'web'            => ['nullable', 'url', 'max:255'],
            'oferta'         => ['nullable', 'string', 'max:255'],
            'imagen'         => ['nullable', 'image', 'max:2048'],
        ]);
    }

    /**
     * Construye una dirección corta y legible a partir de la respuesta de Nominatim.
     */
    private function formatearDireccionNominatim(array $item): string
    {
        $addr = $item['address'] ?? [];
        $via = $addr['road'] ?? $addr['pedestrian'] ?? $addr['footway'] ?? $addr['place'] ?? '';
        $numero = $addr['house_number'] ?? '';
        $calle = trim($via . ($numero ? ", {$numero}" : ''));

        $localidad = $addr['city']
            ?? $addr['town']
            ?? $addr['village']
            ?? $addr['municipality']
            ?? $addr['county']
            ?? '';

        $partes = array_filter([$calle, $localidad]);

        if (! empty($partes)) {
            return implode(' · ', $partes);
        }

        return (string) ($item['display_name'] ?? '');
    }
}
