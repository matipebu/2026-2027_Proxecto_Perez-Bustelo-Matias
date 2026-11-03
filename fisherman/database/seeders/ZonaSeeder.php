<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Zona;

class ZonaSeeder extends Seeder
{
    // ZonaSeeder
    public function run(): void
    {
        $ruta = database_path('data/zonas.geojson');

        if (file_exists($ruta)) { 
            foreach (json_decode(file_get_contents($ruta), true)['features'] as $f) {
                Zona::updateOrCreate(
                    ['nombre' => $f['properties']['nombre']],
                    ['geometria' => $f['geometry']]
                );
            }
            return;
        }

        foreach (['Ría de Vigo', 'Ría de Pontevedra', 'Ría de Arousa', 'Ría de Muros e Noia'] as $nombre) {
            Zona::firstOrCreate(['nombre' => $nombre]);
        }
    }
}
