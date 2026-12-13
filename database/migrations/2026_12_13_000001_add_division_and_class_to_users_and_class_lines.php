<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rpg_class_lines', function (Blueprint $table): void {
            $table->string('division', 32)->default('programmer')->after('slug');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('division', 32)->nullable()->after('role');
            $table->foreignId('rpg_class_line_id')->nullable()->after('division')->constrained('rpg_class_lines')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('rpg_class_line_id');
            $table->dropColumn('division');
        });

        Schema::table('rpg_class_lines', function (Blueprint $table): void {
            $table->dropColumn('division');
        });
    }
};
