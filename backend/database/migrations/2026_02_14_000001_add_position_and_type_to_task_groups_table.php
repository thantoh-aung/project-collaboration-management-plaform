<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $this->ensureTableStructure();
    }

    private function ensureTableStructure(): void
    {
        $columns = Schema::getColumnListing('task_groups');

        Schema::table('task_groups', function (Blueprint $table) use ($columns) {
            if (!in_array('type', $columns)) {
                $table->enum('type', ['system', 'custom'])->default('custom');
            }
            if (!in_array('position', $columns)) {
                $table->integer('position')->default(0);
            }
            if (in_array('order_column', $columns)) {
                $table->dropColumn('order_column');
            }
            if (!in_array('archived_at', $columns)) {
                $table->timestamp('archived_at')->nullable();
            }
        });

        try {
            Schema::table('task_groups', function (Blueprint $table) {
                $table->index(['project_id', 'position'], 'task_groups_project_id_position_index');
                $table->index(['project_id', 'type'], 'task_groups_project_id_type_index');
            });
        } catch (\Exception $e) {
            // Indexes might already exist — ignore
        }
    }
    
    private function recreateTable(): void
    {
        // Drop existing table if it exists
        try {
            DB::statement("DROP TABLE IF EXISTS `task_groups`");
        } catch (\Exception $e) {
            // Table doesn't exist, which is fine
        }
        
        // Create the table with all required columns
        DB::statement("
            CREATE TABLE `task_groups` (
                `id` bigint unsigned NOT NULL AUTO_INCREMENT,
                `project_id` bigint unsigned NOT NULL,
                `name` varchar(255) NOT NULL,
                `type` enum('system', 'custom') NOT NULL DEFAULT 'custom',
                `position` int NOT NULL,
                `created_at` timestamp NULL DEFAULT NULL,
                `updated_at` timestamp NULL DEFAULT NULL,
                PRIMARY KEY (`id`),
                KEY `task_groups_project_id_foreign` (`project_id`),
                KEY `task_groups_project_id_position_index` (`project_id`, `position`),
                KEY `task_groups_project_id_type_index` (`project_id`, `type`),
                CONSTRAINT `task_groups_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('task_groups', function (Blueprint $table) {
            // Restore the old order_column
            $table->integer('order_column')->nullable();
            
            // Drop the new fields
            $table->dropIndex(['project_id', 'position']);
            $table->dropIndex(['project_id', 'type']);
            $table->dropColumn(['type', 'position']);
        });
    }
};
