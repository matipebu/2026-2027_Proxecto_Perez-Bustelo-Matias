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
       Schema::create('capturas', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();
        $table->foreignId('punto_id')->constrained('puntos_de_pesca')->cascadeOnDelete();
        $table->string('especie');
        $table->decimal('peso', 6, 2)->nullable();    // kg
        $table->decimal('tamano', 6, 1)->nullable();  // cm
        $table->date('fecha_captura');
        $table->string('foto_url')->nullable();
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('capturas');
    }
};
