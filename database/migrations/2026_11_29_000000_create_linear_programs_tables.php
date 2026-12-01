<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('linear_programs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('objective_type', 3);
            $table->unsignedTinyInteger('variable_count');
            $table->json('objective_coefficients');
            $table->string('status', 20);
            $table->double('objective_value')->nullable();
            $table->json('solution')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('linear_program_constraints', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('linear_program_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('position');
            $table->json('coefficients');
            $table->string('operator', 2);
            $table->double('rhs');
            $table->timestamps();

            $table->unique(['linear_program_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('linear_program_constraints');
        Schema::dropIfExists('linear_programs');
    }
};
