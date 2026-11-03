<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Anuncio extends Model
{
    protected $fillable = [
        'user_id', 'nombre_negocio', 'tipo_paquete', 'coordenadas', 'estado',
        'fecha_fin_contrato', 'direccion', 'telefono', 'horario', 'categorias',
        'descripcion', 'web', 'oferta', 'imagen_url',
    ];

    protected function casts(): array
    {
        return [
            'coordenadas' => 'array',
            'categorias' => 'array',
            'fecha_fin_contrato' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}