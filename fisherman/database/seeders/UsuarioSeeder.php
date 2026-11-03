<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;


use App\Models\User;
use App\Models\Suscripcion;

class UsuarioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
   public function run(): void
    {
        $usuarios = [
            ['name' => 'Administrador',     'email' => 'admin@fisherman.test',    'rol' => 'administrador'],
            ['name' => 'Pescador gratuito', 'email' => 'pescador@fisherman.test', 'rol' => 'pescador'],
            ['name' => 'Pescador Premium',  'email' => 'premium@fisherman.test',  'rol' => 'pescador'],
            ['name' => 'Tenda O Anzol',     'email' => 'anzol@fisherman.test',    'rol' => 'negocio'],
            ['name' => 'Náutica Ría Azul',  'email' => 'nautica@fisherman.test',  'rol' => 'negocio'],
        ];

        foreach ($usuarios as $u) {
            User::updateOrCreate(
                ['email' => $u['email']],
                $u + [
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                ]
            );
        }

        // El usuario Premium tiene una suscripción anual activa
        $premium = User::where('email', 'premium@fisherman.test')->first();
        Suscripcion::updateOrCreate(
            ['user_id' => $premium->id],
            [
                'tipo' => 'anual',
                'estado_pago' => 'activa',
                'stripe_id' => 'sub_prueba_123',
                'fecha_inicio' => now()->subMonth()->toDateString(),
                'fecha_fin' => now()->addMonths(11)->toDateString(),
            ]
        );
    }
}
