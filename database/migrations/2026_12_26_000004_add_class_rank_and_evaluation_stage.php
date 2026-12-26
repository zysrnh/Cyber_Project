<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'class_rank')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->string('class_rank', 4)->default('C')->after('rpg_class_line_id');
            });
        }

        if (Schema::hasTable('boss_evaluations') && ! Schema::hasColumn('boss_evaluations', 'stage')) {
            $existingRows = DB::table('boss_evaluations')->get()->map(fn ($row): array => [
                'student_id' => $row->student_id,
                'evaluator_id' => $row->evaluator_id,
                'stage' => 'basic',
                'score_project' => $row->score_project,
                'score_uiux' => $row->score_uiux,
                'score_presentation' => $row->score_presentation,
                'total_score' => $row->total_score,
                'decision' => $row->decision,
                'notes' => $row->notes,
                'evaluated_at' => $row->evaluated_at,
                'created_at' => $row->created_at,
                'updated_at' => $row->updated_at,
            ])->all();

            Schema::dropIfExists('boss_evaluations');
            Schema::create('boss_evaluations', function (Blueprint $table): void {
                $table->id();
                $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('evaluator_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('stage', 16)->default('basic');
                $table->unsignedTinyInteger('score_project');
                $table->unsignedTinyInteger('score_uiux');
                $table->unsignedTinyInteger('score_presentation');
                $table->decimal('total_score', 5, 2);
                $table->string('decision', 32);
                $table->text('notes')->nullable();
                $table->timestamp('evaluated_at');
                $table->timestamps();

                $table->unique(['student_id', 'stage']);
            });

            if ($existingRows !== []) {
                DB::table('boss_evaluations')->insert($existingRows);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'class_rank')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->dropColumn('class_rank');
            });
        }
    }
};
