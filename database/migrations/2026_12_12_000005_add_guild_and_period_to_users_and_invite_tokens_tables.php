<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invite_tokens', function (Blueprint $table): void {
            $table->foreignId('guild_id')->nullable()->after('target_role')->constrained('guilds')->nullOnDelete();
            $table->foreignId('pkl_period_id')->nullable()->after('guild_id')->constrained('pkl_periods')->nullOnDelete();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('guild_id')->nullable()->after('role')->constrained('guilds')->nullOnDelete();
            $table->foreignId('pkl_period_id')->nullable()->after('guild_id')->constrained('pkl_periods')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('pkl_period_id');
            $table->dropConstrainedForeignId('guild_id');
        });

        Schema::table('invite_tokens', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('pkl_period_id');
            $table->dropConstrainedForeignId('guild_id');
        });
    }
};
