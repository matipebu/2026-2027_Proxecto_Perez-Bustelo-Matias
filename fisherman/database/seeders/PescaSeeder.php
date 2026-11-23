<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\User;
use App\Models\Anuncio;
use App\Models\PuntoDePesca;
use App\Models\Zona;
use App\Models\Captura;

class PescaSeeder extends Seeder
{

    public function run(): void
    {
        $pescador = User::where('email', 'pescador@fisherman.test')->first();
        $premium  = User::where('email', 'premium@fisherman.test')->first();

        $lugares = [
            'Praia de Samil'    => [42.2060, -8.7840, 'Ría de Vigo',                     'playa'],
            'Cabo Home'         => [42.2494, -8.8592, 'Ría de Vigo',                     'roca'],
            'Illa de Toralla'   => [42.2094, -8.8077, 'Ría de Vigo',                     'roca'],
            'Illa de Tambo'     => [42.3992, -8.7742, 'Ría de Pontevedra',               'embarcacion'],
            'Praia da Lanzada'  => [42.4403, -8.8753, 'Ría de Arousa',                   'playa'],
            'Illa de Arousa'    => [42.5619, -8.8692, 'Ría de Arousa',                   'puerto'],
            'Enseada de Merexo' => [43.1180, -9.1600, 'Enseada de Merexo',               'playa'],
            'Enseada do Trece'  => [43.1880, -9.1750, 'Enseada do Trece',                'roca'],
            'Dique de Abrigo'   => [43.3720, -8.3890, 'Ría da Coruña',                   'puerto'],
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
                    'notas'       => 'Punto habitual de pesca con boas capturas.',
                ]
            );
        }

        foreach (['Illa de Toralla', 'Cabo Home', 'Enseada do Trece'] as $nombre) {
            [$lat, $lng, $zona, $tipo] = $lugares[$nombre];
            $zonaId = Zona::where('nombre', $zona)->value('id') ?? Zona::detectarZona($lat, $lng)?->id;

            PuntoDePesca::updateOrCreate(
                ['user_id' => $premium->id, 'nombre' => $nombre],
                [
                    'coordenadas' => ['lat' => $lat, 'lng' => $lng],
                    'zona_id'     => $zonaId,
                    'tipo'        => $tipo,
                    'notas'       => 'Punto favorito do pescador premium.',
                ]
            );
        }

        $capturas = [
            ['2026-10-12', 'Dourada',  1.4, 38, 'Illa de Toralla'],
            ['2026-10-10', 'Robaliza', 2.1, 52, 'Cabo Home'],
            ['2026-10-05', 'Sargo',    0.6, 28, 'Praia de Samil'],
            ['2026-09-28', 'Dourada',  1.1, 34, 'Illa de Tambo'],
            ['2026-09-21', 'Xurelo',   0.4, 30, 'Illa de Arousa'],
            ['2026-09-14', 'Robaliza', 1.8, 48, 'Cabo Home'],
        ];

        foreach ($capturas as [$fecha, $especie, $peso, $tamano, $punto]) {
            Captura::updateOrCreate(
                ['user_id' => $pescador->id, 'punto_id' => $puntos[$punto]->id, 'fecha_captura' => $fecha],
                ['especie' => $especie, 'peso' => $peso, 'tamano' => $tamano]
            );
        }
    }
}
