<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

use App\Models\User;
use App\Models\Anuncio;

class PescaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */

    public function run(): void
    {
        $anzol   = User::where('email', 'anzol@fisherman.test')->first();
        $nautica = User::where('email', 'nautica@fisherman.test')->first();

        Anuncio::updateOrCreate(
            ['user_id' => $anzol->id],
            [
                'nombre_negocio' => 'Tenda de pesca O Anzol',
                'tipo_paquete' => 'basico',
                'coordenadas' => ['lat' => 42.2406, 'lng' => -8.7207],
                'estado' => 'activo',
                'fecha_fin_contrato' => now()->addMonths(3)->toDateString(),
                'direccion' => 'Rúa do Mar, 12 · Vigo',
                'telefono' => '986 00 00 00',
                'horario' => 'Luns a venres 9:00–13:30 e 16:30–20:00',
                'categorias' => ['Cebo vivo', 'Anzois e aparellos'],
            ]
        );

        Anuncio::updateOrCreate(
            ['user_id' => $nautica->id],
            [
                'nombre_negocio' => 'Náutica Ría Azul',
                'tipo_paquete' => 'destacado',
                'coordenadas' => ['lat' => 42.2330, 'lng' => -8.7260],
                'estado' => 'activo',
                'fecha_fin_contrato' => now()->addMonths(6)->toDateString(),
                'direccion' => 'Avenida da Ría, 45 · Vigo',
                'telefono' => '986 00 00 01',
                'horario' => 'Luns a sábado 9:30–20:00',
                'categorias' => ['Cañas e carretes', 'Cebo artificial', 'Aluguer de embarcacións', 'Reparación'],
                'descripcion' => 'Venda e aluguer de material para a pesca desde a costa e en embarcación.',
                'web' => 'https://www.exemplo.com',
                'oferta' => 'Aluguer de embarcación con 10 % de desconto en outubro.',
            ]
        );
    }
}
