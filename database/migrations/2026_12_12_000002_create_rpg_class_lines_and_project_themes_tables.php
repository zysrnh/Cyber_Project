<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rpg_class_lines', function (Blueprint $table): void {
            $table->id();
            $table->unsignedTinyInteger('line_number')->unique();
            $table->string('slug', 64)->unique();
            $table->string('rank_c_name', 64);
            $table->string('rank_b_name', 64);
            $table->string('rank_a_name', 64);
            $table->string('rank_s_name', 64);
            $table->string('domain_focus', 120);
            $table->text('description_rpg')->nullable();
            $table->text('description_normal')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('project_themes', function (Blueprint $table): void {
            $table->id();
            $table->string('title', 160);
            $table->string('category', 80);
            $table->enum('difficulty', ['basic', 'advance', 'expert'])->default('basic');
            $table->unsignedSmallInteger('weight')->default(10);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_themes');
        Schema::dropIfExists('rpg_class_lines');
    }
};
