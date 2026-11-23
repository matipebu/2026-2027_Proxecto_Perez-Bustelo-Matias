<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PuntoDePesca extends Model
{
    protected $table = 'puntos_de_pesca';

    protected $fillable = ['user_id', 'nombre', 'coordenadas', 'notas', 'fotos', 'zona_id', 'tipo'];

    protected function casts(): array
    {
        return [
            'coordenadas' => 'array',
            'fotos' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function zona(): BelongsTo
    {
        return $this->belongsTo(Zona::class);
    }

    public function capturas(): HasMany
    {
        return $this->hasMany(Captura::class, 'punto_id');
    }
}