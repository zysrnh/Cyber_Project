<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guilds', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 140);
            $table->string('code', 32)->unique();
            $table->string('city', 100);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('pkl_periods', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('guild_id')->constrained('guilds')->cascadeOnDelete();
            $table->string('name', 120);
            $table->enum('duration_type', ['1_month', '3_months', '6_months', 'custom'])->default('3_months');
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pkl_periods');
        Schema::dropIfExists('guilds');
    }
};
