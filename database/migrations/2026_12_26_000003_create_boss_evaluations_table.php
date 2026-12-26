<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('boss_evaluations')) {
            Schema::create('boss_evaluations', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('student_id')->constrained('users')->cascadeOnDelete()->unique();
                $table->foreignId('evaluator_id')->nullable()->constrained('users')->nullOnDelete();
                $table->unsignedTinyInteger('score_project');
                $table->unsignedTinyInteger('score_uiux');
                $table->unsignedTinyInteger('score_presentation');
                $table->decimal('total_score', 5, 2);
                $table->string('decision', 32);
                $table->text('notes')->nullable();
                $table->timestamp('evaluated_at');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('boss_evaluations');
    }
};
