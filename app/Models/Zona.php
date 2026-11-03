<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Zona extends Model
{
    protected $fillable = ['nombre', 'geometria'];
    
    protected function casts(): array
    {
        return ['geometria' => 'array'];
    }
    public function puntos()
    {
        return $this->hasMany(PuntoDePesca::class, 'zona_id');
    }
}
