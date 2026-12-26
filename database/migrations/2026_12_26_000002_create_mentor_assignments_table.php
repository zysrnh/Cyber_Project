<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('mentor_assignments')) {
            Schema::create('mentor_assignments', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('trainer_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('guild_id')->nullable()->constrained('guilds')->cascadeOnDelete();
                $table->string('division', 32)->nullable();
                $table->timestamps();

                $table->index('trainer_id');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('mentor_assignments');
    }
};
