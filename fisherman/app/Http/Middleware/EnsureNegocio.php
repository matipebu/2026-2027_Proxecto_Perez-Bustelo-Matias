<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureNegocio
{
    /**
     * Verifica que el usuario autenticado tenga rol de negocio.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->esNegocio()) {
            abort(403, 'Acceso denegado. Se requiere cuenta de negocio.');
        }

        return $next($request);
    }
}
