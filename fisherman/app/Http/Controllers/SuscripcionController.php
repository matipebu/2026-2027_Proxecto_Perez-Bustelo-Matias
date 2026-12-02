<?php

namespace App\Http\Controllers;

use App\Models\Suscripcion;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SuscripcionController extends Controller
{
    /**
     * Muestra los planes de suscripción o anuncio y marca el plan actual del usuario.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->esNegocio()) {
            $anuncio = $user->anuncios()
                ->where(function ($query) {
                    $query->where(function ($q) {
                        $q->where('estado', 'activo')
                            ->where(function ($sub) {
                                $sub->whereNull('fecha_fin_contrato')
                                    ->orWhereDate('fecha_fin_contrato', '>=', now());
                            });
                    })->orWhere('estado', 'pendiente');
                })
                ->orderByRaw("CASE WHEN estado = 'activo' THEN 0 ELSE 1 END")
                ->latest('id')
                ->first();

            return Inertia::render('pagos/suscripcion', [
                'planActual' => $anuncio?->tipo_paquete,
                'anuncioActual' => $anuncio ? [
                    'id' => $anuncio->id,
                    'nombre_negocio' => $anuncio->nombre_negocio,
                    'tipo_paquete' => $anuncio->tipo_paquete,
                    'estado' => $anuncio->estado,
                    'fecha_fin_contrato' => $anuncio->fecha_fin_contrato?->format('d/m/Y'),
                ] : null,
            ]);
        }

        /** @var Suscripcion|null $suscripcion */
        $suscripcion = $user->suscripciones()
            ->where('estado_pago', 'activa')
            ->where(function ($query) {
                $query->whereNull('fecha_fin')
                    ->orWhereDate('fecha_fin', '>=', now());
            })
            ->latest('id')
            ->first();

        return Inertia::render('pagos/suscripcion', [
            'planActual' => $suscripcion?->tipo ?? 'gratuito',
            'suscripcionActual' => $suscripcion ? [
                'tipo' => $suscripcion->tipo,
                'estado_pago' => $suscripcion->estado_pago,
                'fecha_inicio' => $suscripcion->fecha_inicio?->format('d/m/Y'),
                'fecha_fin' => $suscripcion->fecha_fin?->format('d/m/Y'),
            ] : null,
        ]);
    }
}
