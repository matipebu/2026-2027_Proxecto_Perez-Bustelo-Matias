<?php

namespace Database\Seeders;

use App\Models\Captura;
use App\Models\PuntoDePesca;
use App\Models\User;
use App\Models\Zona;
use Illuminate\Database\Seeder;

class PescaSeeder extends Seeder
{
    public function run(): void
    {
        $pescador = User::where('email', 'pescador@fisherman.test')->first();
        $premium  = User::where('email', 'premium@fisherman.test')->first();

        $lugares = [
            'Playa de Samil'     => [42.2060, -8.7840, 'Ría de Vigo',       'playa'],
            'Cabo Home'          => [42.2494, -8.8592, 'Ría de Vigo',       'roca'],
            'Isla de Toralla'    => [42.2094, -8.8077, 'Ría de Vigo',       'roca'],
            'Isla de Tambo'      => [42.3992, -8.7742, 'Ría de Pontevedra', 'embarcacion'],
            'Playa de A Lanzada' => [42.4403, -8.8753, 'Ría de Arousa',     'playa'],
            'Illa de Arousa'     => [42.5619, -8.8692, 'Ría de Arousa',     'puerto'],
            'Ensenada de Merexo' => [43.1180, -9.1600, 'Enseada de Merexo', 'playa'],
            'Ensenada de O Trece'=> [43.1880, -9.1750, 'Enseada do Trece',  'roca'],
            'Dique de Abrigo'    => [43.3720, -8.3890, 'Ría da Coruña',     'puerto'],
        ];

        $puntos = [];
        foreach ($lugares as $nombre => [$lat, $lng, $zona, $tipo]) {
            $zonaId = Zona::where('nombre', $zona)->value('id') ?? Zona::detectarZona($lat, $lng)?->id;

            $puntos[$nombre] = PuntoDePesca::updateOrCreate(
                ['user_id' => $pescador->id, 'nombre' => $nombre],
                [
                    'coordenadas' => ['lat' => $lat, 'lng' => $lng],
                    'zona_id'     => $zonaId,
                    'tipo'        => $tipo,
                    'notas'       => 'Punto habitual de pesca con buenas capturas.',
                ]
            );
        }

        foreach (['Isla de Toralla', 'Cabo Home', 'Ensenada de O Trece'] as $nombre) {
            [$lat, $lng, $zona, $tipo] = $lugares[$nombre];
            $zonaId = Zona::where('nombre', $zona)->value('id') ?? Zona::detectarZona($lat, $lng)?->id;

            PuntoDePesca::updateOrCreate(
                ['user_id' => $premium->id, 'nombre' => $nombre],
                [
                    'coordenadas' => ['lat' => $lat, 'lng' => $lng],
                    'zona_id'     => $zonaId,
                    'tipo'        => $tipo,
                    'notas'       => 'Punto favorito del pescador premium.',
                ]
            );
        }

        $capturas = [
            ['2026-10-12', 'Dorada', 1.4, 38, 'Isla de Toralla'],
            ['2026-10-10', 'Lubina', 2.1, 52, 'Cabo Home'],
            ['2026-10-05', 'Sargo',  0.6, 28, 'Playa de Samil'],
            ['2026-09-28', 'Dorada', 1.1, 34, 'Isla de Tambo'],
            ['2026-09-21', 'Jurel',  0.4, 30, 'Illa de Arousa'],
            ['2026-09-14', 'Lubina', 1.8, 48, 'Cabo Home'],
        ];

        foreach ($capturas as [$fecha, $especie, $peso, $tamano, $punto]) {
            Captura::updateOrCreate(
                ['user_id' => $pescador->id, 'punto_id' => $puntos[$punto]->id, 'fecha_captura' => $fecha],
                ['especie' => $especie, 'peso' => $peso, 'tamano' => $tamano]
            );
        }
    }
}
