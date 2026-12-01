<?php

namespace App\Http\Controllers;

use App\Models\Anuncio;
use App\Models\Captura;
use App\Models\PuntoDePesca;
use App\Models\Suscripcion;
use App\Models\User;
use App\Models\Zona;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    /**
     * Panel principal de administración con estadísticas y datos de gestión.
     */
    public function index(): Response
    {
        $usuarios = User::query()
            ->withCount(['puntos', 'capturas', 'anuncios'])
            ->with(['suscripciones' => fn ($q) => $q
                ->where('estado_pago', 'activa')
                ->whereDate('fecha_fin', '>=', now())
                ->latest('fecha_fin'),
            ])
            ->latest('id')
            ->get()
            ->map(fn (User $usuario) => [
                'id'              => $usuario->id,
                'name'            => $usuario->name,
                'email'           => $usuario->email,
                'rol'             => $usuario->rol,
                'verificado'      => $usuario->email_verified_at !== null,
                'es_premium'      => $usuario->suscripciones->isNotEmpty(),
                'puntos_count'    => $usuario->puntos_count,
                'capturas_count'  => $usuario->capturas_count,
                'anuncios_count'  => $usuario->anuncios_count,
                'fecha_registro'  => $usuario->created_at?->format('d/m/Y') ?? '',
            ]);

        $anuncios = Anuncio::query()
            ->with('user:id,name,email')
            ->latest('id')
            ->get()
            ->map(fn (Anuncio $anuncio) => [
                'id'                 => $anuncio->id,
                'nombre_negocio'     => $anuncio->nombre_negocio,
                'tipo_paquete'       => $anuncio->tipo_paquete,
                'estado'             => $anuncio->estado,
                'fecha_fin_contrato' => $anuncio->fecha_fin_contrato?->format('Y-m-d'),
                'fecha_fin_texto'    => $anuncio->fecha_fin_contrato?->format('d/m/Y') ?? 'Sin fecha',
                'direccion'          => $anuncio->direccion,
                'telefono'           => $anuncio->telefono,
                'horario'            => $anuncio->horario,
                'categorias'         => $anuncio->categorias ?? [],
                'descripcion'        => $anuncio->descripcion,
                'web'                => $anuncio->web,
                'oferta'             => $anuncio->oferta,
                'coordenadas'        => $anuncio->coordenadas,
                'user'               => $anuncio->user,
            ]);

        $suscripciones = Suscripcion::query()
            ->with('user:id,name,email')
            ->latest('id')
            ->get()
            ->map(fn (Suscripcion $sub) => [
                'id'            => $sub->id,
                'tipo'          => $sub->tipo,
                'estado_pago'   => $sub->estado_pago,
                'stripe_id'     => $sub->stripe_id,
                'fecha_inicio'  => $sub->fecha_inicio?->format('d/m/Y') ?? '—',
                'fecha_fin_raw' => $sub->fecha_fin?->format('Y-m-d') ?? '',
                'fecha_fin'     => $sub->fecha_fin?->format('d/m/Y') ?? '—',
                'user'          => $sub->user,
            ]);

        $zonas = Zona::query()
            ->select('id', 'nombre')
            ->withCount('puntos')
            ->orderBy('nombre')
            ->get();

        $estadisticas = [
            'totalUsuarios'        => $usuarios->count(),
            'usuariosPescadores'   => $usuarios->where('rol', 'pescador')->count(),
            'usuariosNegocios'     => $usuarios->where('rol', 'negocio')->count(),
            'usuariosAdmins'       => $usuarios->filter(fn ($u) => in_array($u['rol'], ['administrador', 'admin'], true))->count(),
            'anunciosPendientes'   => $anuncios->where('estado', 'pendiente')->count(),
            'anunciosActivos'      => $anuncios->where('estado', 'activo')->count(),
            'totalAnuncios'        => $anuncios->count(),
            'suscripcionesActivas' => $suscripciones->where('estado_pago', 'activa')->count(),
            'totalSuscripciones'   => $suscripciones->count(),
            'totalPuntos'          => PuntoDePesca::count(),
            'totalCapturas'        => Captura::count(),
            'totalZonas'           => $zonas->count(),
            'puntosSinZona'        => PuntoDePesca::whereNull('zona_id')->count(),
        ];

        return Inertia::render('admin/index', [
            'estadisticas'  => $estadisticas,
            'usuarios'      => $usuarios->values(),
            'anuncios'      => $anuncios->values(),
            'suscripciones' => $suscripciones->values(),
            'zonas'         => $zonas,
        ]);
    }

    /**
     * Cambia el rol de un usuario.
     */
    public function actualizarRolUsuario(Request $request, User $usuario): RedirectResponse
    {
        $validated = $request->validate([
            'rol' => ['required', Rule::in(['pescador', 'negocio', 'administrador'])],
        ]);

        if ($usuario->id === $request->user()->id && $validated['rol'] !== 'administrador') {
            Inertia::flash('toast', [
                'type'    => 'error',
                'message' => 'No puedes quitarte tu propio rol de administrador.',
            ]);

            return back();
        }

        $usuario->rol = $validated['rol'];
        $usuario->save();

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => sprintf('Rol de "%s" actualizado a %s.', $usuario->name, $validated['rol']),
        ]);

        return back();
    }

    /**
     * Elimina un usuario y limpia sus archivos almacenados en disco.
     */
    public function eliminarUsuario(Request $request, User $usuario): RedirectResponse
    {
        if ($usuario->id === $request->user()->id) {
            Inertia::flash('toast', [
                'type'    => 'error',
                'message' => 'No puedes eliminar tu propia cuenta desde el panel de administración.',
            ]);

            return back();
        }

        $nombre = $usuario->name;

        // Limpiar fotografías almacenadas en disco antes del borrado en cascada
        foreach ($usuario->capturas()->get() as $captura) {
            $this->eliminarArchivoLocal($captura->foto_url);
        }

        foreach ($usuario->puntos()->get() as $punto) {
            if (is_array($punto->fotos)) {
                foreach ($punto->fotos as $foto) {
                    $this->eliminarArchivoLocal($foto);
                }
            }
        }

        foreach ($usuario->anuncios()->get() as $anuncio) {
            $this->eliminarArchivoLocal($anuncio->imagen_url);
        }

        DB::transaction(fn () => $usuario->delete());

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => sprintf('Usuario "%s" y todos sus datos eliminados correctamente.', $nombre),
        ]);

        return back();
    }

    /**
     * Actualiza el estado de moderación de un anuncio.
     */
    public function actualizarEstadoAnuncio(Request $request, Anuncio $anuncio): RedirectResponse
    {
        $validated = $request->validate([
            'estado' => ['required', Rule::in(['pendiente', 'activo', 'finalizado'])],
        ]);

        $anuncio->update(['estado' => $validated['estado']]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => sprintf('Anuncio "%s" marcado como %s.', $anuncio->nombre_negocio, $validated['estado']),
        ]);

        return back();
    }

    /**
     * Elimina un anuncio y su imagen local si existe.
     */
    public function eliminarAnuncio(Anuncio $anuncio): RedirectResponse
    {
        $nombre = $anuncio->nombre_negocio;
        $this->eliminarArchivoLocal($anuncio->imagen_url);
        $anuncio->delete();

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => sprintf('Anuncio "%s" eliminado correctamente.', $nombre),
        ]);

        return back();
    }

    /**
     * Actualiza el estado o fecha de fin de una suscripción.
     */
    public function actualizarSuscripcion(Request $request, Suscripcion $suscripcion): RedirectResponse
    {
        $validated = $request->validate([
            'estado_pago' => ['required', Rule::in(['activa', 'cancelada', 'impagada'])],
            'fecha_fin'   => ['nullable', 'date'],
        ]);

        $suscripcion->update([
            'estado_pago' => $validated['estado_pago'],
            'fecha_fin'   => $validated['fecha_fin'] ?: null,
        ]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Suscripción actualizada correctamente.',
        ]);

        return back();
    }

    /**
     * Actualiza el nombre de una zona geográfica.
     */
    public function actualizarZona(Request $request, Zona $zona): RedirectResponse
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
        ]);

        $zona->update(['nombre' => $validated['nombre']]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => sprintf('Zona renombrada a "%s".', $zona->nombre),
        ]);

        return back();
    }

    /**
     * Re-ejecuta la detección geográfica PostGIS en puntos sin zona asignada.
     */
    public function recalcularZonas(): RedirectResponse
    {
        $puntosSinZona = PuntoDePesca::whereNull('zona_id')->get();
        $asignados = 0;

        foreach ($puntosSinZona as $punto) {
            $lat = $punto->coordenadas['lat'] ?? $punto->coordenadas[0] ?? null;
            $lng = $punto->coordenadas['lng'] ?? $punto->coordenadas[1] ?? null;

            if ($lat !== null && $lng !== null) {
                $zona = Zona::detectarZona((float) $lat, (float) $lng);
                if ($zona) {
                    $punto->update(['zona_id' => $zona->id]);
                    $asignados++;
                }
            }
        }

        Inertia::flash('toast', [
            'type'    => $asignados > 0 ? 'success' : 'info',
            'message' => $asignados > 0
                ? sprintf('Se asignó zona automática a %d %s.', $asignados, $asignados === 1 ? 'punto' : 'puntos')
                : 'No se encontraron puntos pendientes con zona detectable.',
        ]);

        return back();
    }

    /**
     * Elimina un archivo del disco público si la ruta es relativa (no URL externa).
     */
    private function eliminarArchivoLocal(?string $ruta): void
    {
        if ($ruta && ! str_starts_with($ruta, 'http')) {
            Storage::disk('public')->delete($ruta);
        }
    }
}
