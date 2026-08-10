<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Part 1: Add project_id as nullable first
        Schema::table('workspaces', function (Blueprint $table) {
            $table->foreignId('project_id')->nullable()->constrained('project_posts')->onDelete('cascade');
        });

        // Part 2: Data Migration for existing workspaces
        $workspaces = DB::table('workspaces')->whereNull('project_id')->get();
        foreach ($workspaces as $workspace) {
            // Create a dummy ProjectPost for the legacy workspace
            $projectId = DB::table('project_posts')->insertGetId([
                'user_id' => $workspace->owner_id,
                'title' => 'Legacy Project: ' . $workspace->name,
                'description' => 'Auto-generated project for legacy workspace to satisfy new architectural constraints.',
                'budget_type' => 'fixed',
                'status' => 'in_progress',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Update workspace with new project_id
            DB::table('workspaces')->where('id', $workspace->id)->update([
                'project_id' => $projectId
            ]);
        }

        // Part 3: Make it NOT NULL and add UNIQUE constraint
        Schema::table('workspaces', function (Blueprint $table) {
            $table->unique('project_id');
        });
        
        // Use raw statement to modify column to NOT NULL.
        // This syntax is MySQL-specific; SQLite recreates the table internally
        // when adding columns via Schema::table, so the NOT NULL is already set.
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE workspaces MODIFY project_id bigint unsigned NOT NULL;');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('workspaces', function (Blueprint $table) {
            $table->dropForeign(['project_id']);
            $table->dropUnique(['project_id']);
            $table->dropColumn('project_id');
        });
        
        // Note: We don't delete the dummy project posts in down() to avoid accidental data loss, 
        // but could optionally delete project posts titled 'Legacy Project: %'
    }
};
