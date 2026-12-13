<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('project_theme_id')
                ->nullable()
                ->after('rpg_class_line_id')
                ->constrained('project_themes')
                ->nullOnDelete();
        });

        Schema::create('traveler_reports', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('report_date')->index();
            $table->string('type', 24)->default('daily'); // daily | weekly | milestone
            $table->string('title', 160);
            $table->text('content');
            $table->string('status', 24)->default('submitted'); // submitted | reviewed
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('traveler_reports');

        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('project_theme_id');
        });
    }
};
