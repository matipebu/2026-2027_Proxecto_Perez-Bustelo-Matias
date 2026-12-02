<?php

namespace Database\Seeders;

use App\Models\Anuncio;
use App\Models\User;
use Illuminate\Database\Seeder;

class AnuncioSeeder extends Seeder
{
    public function run(): void
    {
        $anzol   = User::where('email', 'anzol@fisherman.test')->first();
        $nautica = User::where('email', 'nautica@fisherman.test')->first();

        Anuncio::updateOrCreate(
            ['user_id' => $anzol->id],
            [
                'nombre_negocio'     => 'Tienda de pesca O Anzol',
                'tipo_paquete'       => 'basico',
                'coordenadas'        => ['lat' => 42.2406, 'lng' => -8.7207],
                'estado'             => 'activo',
                'fecha_fin_contrato' => now()->addMonths(3)->toDateString(),
                'direccion'          => 'Rúa do Mar, 12 · Vigo',
                'telefono'           => '986 00 00 00',
                'horario'            => 'Lunes a viernes 9:00–13:30 y 16:30–20:00',
                'categorias'         => ['Cebo vivo', 'Anzuelos y aparejos'],
            ]
        );

        Anuncio::updateOrCreate(
            ['user_id' => $nautica->id],
            [
                'nombre_negocio'     => 'Náutica Ría Azul',
                'tipo_paquete'       => 'destacado',
                'coordenadas'        => ['lat' => 42.2330, 'lng' => -8.7260],
                'estado'             => 'activo',
                'fecha_fin_contrato' => now()->addMonths(6)->toDateString(),
                'direccion'          => 'Avenida da Ría, 45 · Vigo',
                'telefono'           => '986 00 00 01',
                'horario'            => 'Lunes a sábado 9:30–20:00',
                'categorias'         => ['Cañas y carretes', 'Cebo artificial', 'Alquiler de embarcaciones', 'Reparación'],
                'descripcion'        => 'Venta y alquiler de material para la pesca desde costa y en embarcación.',
                'web'                => 'https://www.ejemplo.com',
                'oferta'             => 'Alquiler de embarcación con 10 % de descuento en octubre.',
            ]
        );
    }
}
