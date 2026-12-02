<?php

namespace App\Http\Controllers;

use App\Models\Anuncio;
use App\Models\PuntoDePesca;
use App\Models\User;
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

        // Anuncios activos de negocios con contrato vigente visibles en el mapa de todos los usuarios
        $anuncios = Anuncio::query()
            ->where('estado', 'activo')
            ->where(function ($query) {
                $query->whereNull('fecha_fin_contrato')
                    ->orWhereDate('fecha_fin_contrato', '>=', now());
            })
            ->orderByRaw("CASE WHEN tipo_paquete = 'destacado' THEN 0 ELSE 1 END")
            ->latest('id')
            ->get()
            ->map(fn (Anuncio $anuncio) => $this->formatearAnuncio($anuncio));

        $misNegocios = $request->user()->esNegocio()
            ? $request->user()
                ->anuncios()
                ->latest('id')
                ->get()
                ->map(fn (Anuncio $anuncio) => $this->formatearAnuncio($anuncio))
            : [];

        return Inertia::render('mapa', [
            'puntos'               => $puntos,
            'zonas'                => $zonas,
            'anuncios'             => $anuncios,
            'misNegocios'          => $misNegocios,
            'puntoInicial'         => $punto ? $punto->load('zona')->loadCount('capturas') : null,
            'modoEdicion'          => $editar,
            'esPremium'            => $request->user()->esPremium(),
            'limitePuntosGratuito' => User::LIMITE_PUNTOS_GRATUITO,
        ]);
    }

    /**
     * Acceso directo para editar un punto en el mapa (/mapa/{punto}/editar).
     */
    public function editar(Request $request, PuntoDePesca $punto): Response
    {
        return $this->index($request, $punto, editar: true);
    }

    /**
     * Normaliza un anuncio para el mapa y su panel lateral.
     *
     * @return array<string, mixed>
     */
    private function formatearAnuncio(Anuncio $anuncio): array
    {
        return [
            'id'           => $anuncio->id,
            'nombre'       => $anuncio->nombre_negocio,
            'tipo_paquete' => $anuncio->tipo_paquete,
            'estado'       => $anuncio->estado,
            'coordenadas'  => $anuncio->coordenadas,
            'direccion'    => $anuncio->direccion,
            'telefono'     => $anuncio->telefono,
            'horario'      => $anuncio->horario,
            'categorias'   => $anuncio->categorias ?? [],
            'descripcion'  => $anuncio->descripcion,
            'web'          => $anuncio->web,
            'oferta'       => $anuncio->oferta,
            'imagen'       => $anuncio->imagen_url
                ? (str_starts_with($anuncio->imagen_url, 'http') ? $anuncio->imagen_url : asset('storage/' . $anuncio->imagen_url))
                : null,
        ];
    }
}
