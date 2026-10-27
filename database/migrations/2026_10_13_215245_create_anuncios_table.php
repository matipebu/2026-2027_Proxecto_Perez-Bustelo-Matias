<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    { 
        Schema::create('anuncios', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // usuario con rol 'negocio'
        $table->string('nombre_negocio');
        $table->string('tipo_paquete');                    // basico | destacado
        $table->json('coordenadas');                       // {"lat": ..., "lng": ...}
        $table->string('estado')->default('pendiente');    // pendiente | activo | finalizado
        $table->date('fecha_fin_contrato')->nullable();
        $table->string('direccion');
        $table->string('telefono')->nullable();
        $table->text('horario')->nullable();
        $table->json('categorias')->nullable();            // ["cebo vivo", "anzuelos"]
        $table->text('descripcion')->nullable();           // solo Destacado
        $table->string('web')->nullable();                 // solo Destacado
        $table->string('oferta')->nullable();              // solo Destacado
        $table->string('imagen_url')->nullable();
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('anuncios');
    }
};
