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

    /**
     * Detecta la zona correspondiente a unas coordenadas usando PostGIS.
     * 1. Prioriza ST_Contains ordenando por menor área (para que las enseadas específicas ganen sobre la ría general).
     * 2. Si está en la costa o rocas ligeramente fuera, busca la más cercana en un radio máximo de 15 km.
     */
    public static function detectarZona(float $lat, float $lng): ?self
    {
        // 1. Si el punto cae dentro del polígono GeoJSON de la zona (gana la enseada más específica por menor área)
        $zona = self::whereNotNull('geometria')
            ->whereRaw('ST_Contains(
                ST_SetSRID(ST_GeomFromGeoJSON(geometria::text), 4326),
                ST_SetSRID(ST_MakePoint(?, ?), 4326)
            )', [$lng, $lat])
            ->orderByRaw('ST_Area(ST_SetSRID(ST_GeomFromGeoJSON(geometria::text), 4326)::geography) ASC')
            ->first();

        if ($zona) {
            return $zona;
        }

        // 2. Si está en la costa o ligeramente fuera, busca la más cercana en un radio máximo de 15 km
        return self::whereNotNull('geometria')
            ->whereRaw('ST_DWithin(
                ST_SetSRID(ST_GeomFromGeoJSON(geometria::text), 4326)::geography,
                ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
                15000
            )', [$lng, $lat])
            ->orderByRaw('ST_Distance(
                ST_SetSRID(ST_GeomFromGeoJSON(geometria::text), 4326)::geography,
                ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography
            ) ASC', [$lng, $lat])
            ->first();
    }
}
