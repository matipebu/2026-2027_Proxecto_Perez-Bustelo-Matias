<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Captura extends Model
{
    protected $fillable = ['user_id', 'punto_id', 'especie', 'peso', 'tamano', 'fecha_captura', 'foto_url'];

    protected function casts(): array
    {
        return ['fecha_captura' => 'date'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function punto(): BelongsTo
    {
        return $this->belongsTo(PuntoDePesca::class, 'punto_id');
    }
}