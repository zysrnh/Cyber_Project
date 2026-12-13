<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quest_logs', function (Blueprint $table): void {
            $table->string('proof_ref', 255)->nullable()->after('notes');
            $table->string('proof_image_path', 255)->nullable()->after('proof_ref');
        });
    }

    public function down(): void
    {
        Schema::table('quest_logs', function (Blueprint $table): void {
            $table->dropColumn(['proof_ref', 'proof_image_path']);
        });
    }
};
