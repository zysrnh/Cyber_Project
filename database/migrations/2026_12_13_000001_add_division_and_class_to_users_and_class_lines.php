<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('rpg_class_lines', 'division')) {
            Schema::table('rpg_class_lines', function (Blueprint $table): void {
                $table->string('division', 32)->default('programmer')->after('slug');
            });
        }

        if (! Schema::hasColumn('users', 'division')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->string('division', 32)->nullable()->after('role');
            });
        }

        if (! Schema::hasColumn('users', 'rpg_class_line_id')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->foreignId('rpg_class_line_id')->nullable()->after('division')->constrained('rpg_class_lines')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            if (Schema::hasColumn('users', 'rpg_class_line_id')) {
                $table->dropConstrainedForeignId('rpg_class_line_id');
            }
            if (Schema::hasColumn('users', 'division')) {
                $table->dropColumn('division');
            }
        });

        if (Schema::hasColumn('rpg_class_lines', 'division')) {
            Schema::table('rpg_class_lines', function (Blueprint $table): void {
                $table->dropColumn('division');
            });
        }
    }
};
