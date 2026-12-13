<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quests', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 64)->unique();
            $table->string('frequency', 16)->index(); // daily | weekly
            $table->string('division', 32)->nullable()->index(); // null = all divisions
            $table->string('title', 160);
            $table->string('category', 64);
            $table->text('description');
            $table->unsignedSmallInteger('xp_reward')->default(10);
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('quest_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('quest_id')->constrained('quests')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('period_key', 20); // YYYY-MM-DD (daily) | YYYY-Www (weekly)
            $table->string('status', 24)->default('completed');
            $table->text('notes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['quest_id', 'user_id', 'period_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quest_logs');
        Schema::dropIfExists('quests');
    }
};
