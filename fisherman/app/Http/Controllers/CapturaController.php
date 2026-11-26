<?php

namespace App\Http\Controllers;

use App\Models\Captura;
use App\Models\PuntoDePesca;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CapturaController extends Controller
{
    /**
     * Muestra el listado de capturas del usuario y los puntos disponibles para filtrar.
     */
    public function index(Request $request): Response
    {
        $capturas = $request->user()
            ->capturas()
            ->with('punto:id,nombre')
            ->latest('fecha_captura')
            ->latest('id')
            ->get()
            ->map(fn ($captura) => [
                'id'         => $captura->id,
                'punto_id'   => $captura->punto_id,
                'punto'      => $captura->punto,
                'especie'    => $captura->especie,
                'peso'       => $captura->peso ? "{$captura->peso} kg" : '—',
                'tamano'     => $captura->tamano ? "{$captura->tamano} cm" : '—',
                'fecha'      => $captura->fecha_captura ? $captura->fecha_captura->format('d/m/Y') : '',
                'imagenUrl'  => $captura->foto_url
                    ? (str_starts_with($captura->foto_url, 'http') ? $captura->foto_url : asset('storage/' . $captura->foto_url))
                    : asset('images/captura-defecto.svg'),
            ]);

        // Puntos de pesca del usuario que tengan al menos una captura para el filtro
        $puntos = $request->user()
            ->puntos()
            ->has('capturas')
            ->select('id', 'nombre')
            ->orderBy('nombre')
            ->get();

        return Inertia::render('capturas', [
            'capturas'       => $capturas,
            'puntos'         => $puntos,
            'puntoSeleccion' => $request->query('punto') ? (int) $request->query('punto') : null,
        ]);
    }

    /**
     * Muestra el formulario para registrar una nueva captura.
     */
    public function create(Request $request): Response
    {
        $puntos = $request->user()->puntos()->select('id', 'nombre', 'coordenadas')->orderBy('nombre')->get();

        return Inertia::render('capturas/crear', [
            'puntos'  => $puntos,
            'puntoId' => $request->query('punto') ? (int) $request->query('punto') : null,
            'captura' => null,
        ]);
    }

    /**
     * Almacena una nueva captura en la base de datos.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'punto_id' => ['required', 'exists:puntos_de_pesca,id'],
            'especie'  => ['required', 'string', 'max:255'],
            'peso'     => ['nullable', 'numeric', 'min:0'],
            'tamano'   => ['nullable', 'numeric', 'min:0'],
            'fecha'    => ['required', 'date'],
            'imagen'   => ['nullable', 'image', 'max:2048'],
        ]);

        // Verificar que el punto pertenezca al usuario autenticado
        $punto = $request->user()->puntos()->findOrFail($validated['punto_id']);

        $fotoUrl = null;
        if ($request->hasFile('imagen')) {
            $fotoUrl = $request->file('imagen')->store('capturas', 'public');
        }

        $request->user()->capturas()->create([
            'punto_id'      => $punto->id,
            'especie'       => $validated['especie'],
            'peso'          => $validated['peso'] ?? null,
            'tamano'        => $validated['tamano'] ?? null,
            'fecha_captura' => $validated['fecha'],
            'foto_url'      => $fotoUrl,
        ]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Captura registrada correctamente.',
        ]);

        return redirect()->route('capturas');
    }

    /**
     * Muestra el formulario para editar una captura existente.
     */
    public function edit(Request $request, Captura $captura): Response
    {
        if ($captura->user_id !== $request->user()->id) {
            abort(403);
        }

        $puntos = $request->user()->puntos()->select('id', 'nombre', 'coordenadas')->orderBy('nombre')->get();

        return Inertia::render('capturas/crear', [
            'puntos'  => $puntos,
            'puntoId' => $captura->punto_id,
            'captura' => [
                'id'        => $captura->id,
                'punto_id'  => $captura->punto_id,
                'especie'   => $captura->especie,
                'peso'      => $captura->peso,
                'tamano'    => $captura->tamano,
                'fecha'     => $captura->fecha_captura ? $captura->fecha_captura->format('Y-m-d') : '',
                'imagenUrl' => $captura->foto_url
                    ? (str_starts_with($captura->foto_url, 'http') ? $captura->foto_url : asset('storage/' . $captura->foto_url))
                    : null,
                'punto'     => $captura->punto,
            ],
        ]);
    }

    /**
     * Actualiza una captura existente en la base de datos.
     */
    public function update(Request $request, Captura $captura): RedirectResponse
    {
        if ($captura->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'punto_id' => ['required', 'exists:puntos_de_pesca,id'],
            'especie'  => ['required', 'string', 'max:255'],
            'peso'     => ['nullable', 'numeric', 'min:0'],
            'tamano'   => ['nullable', 'numeric', 'min:0'],
            'fecha'    => ['required', 'date'],
            'imagen'   => ['nullable', 'image', 'max:2048'],
        ]);

        // Verificar que el punto pertenezca al usuario autenticado
        $request->user()->puntos()->findOrFail($validated['punto_id']);

        $fotoUrl = $captura->foto_url;
        if ($request->hasFile('imagen')) {
            if ($captura->foto_url && ! str_starts_with($captura->foto_url, 'http')) {
                Storage::disk('public')->delete($captura->foto_url);
            }
            $fotoUrl = $request->file('imagen')->store('capturas', 'public');
        }

        $captura->update([
            'punto_id'      => $validated['punto_id'],
            'especie'       => $validated['especie'],
            'peso'          => $validated['peso'] ?? null,
            'tamano'        => $validated['tamano'] ?? null,
            'fecha_captura' => $validated['fecha'],
            'foto_url'      => $fotoUrl,
        ]);

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Captura actualizada correctamente.',
        ]);

        return redirect()->route('capturas');
    }

    /**
     * Elimina una captura del usuario.
     */
    public function destroy(Request $request, Captura $captura): RedirectResponse
    {
        if ($captura->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($captura->foto_url && ! str_starts_with($captura->foto_url, 'http')) {
            Storage::disk('public')->delete($captura->foto_url);
        }

        $captura->delete();

        Inertia::flash('toast', [
            'type'    => 'success',
            'message' => 'Captura eliminada correctamente.',
        ]);

        return redirect()->route('capturas');
    }
}
