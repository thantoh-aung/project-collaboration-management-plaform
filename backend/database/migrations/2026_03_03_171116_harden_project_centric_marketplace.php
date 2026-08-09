<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Disable FK checks for the entire migration — we are dropping tables
        // that other tables reference, so MySQL would block the drop otherwise.
        Schema::disableForeignKeyConstraints();

        // 1. Drop tables that depended on freelancer_collaborations first,
        //    then drop the parent table itself.
        Schema::dropIfExists('collaboration_messages');
        Schema::dropIfExists('freelancer_collaborations');

        // 2. Modify Pre Project Chats - Remove project_id
        if (Schema::hasColumn('pre_project_chats', 'project_id')) {
            Schema::table('pre_project_chats', function (Blueprint $table) {
                try {
                    $table->dropForeign(['project_id']);
                } catch (\Exception $e) {}
                $table->dropColumn('project_id');
            });
        }

        Schema::enableForeignKeyConstraints();

        // 3. Workspaces - Already handled by 2026_02_24_194055 migration which is Batch Ran.
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pre_project_chats', function (Blueprint $table) {
            if (!Schema::hasColumn('pre_project_chats', 'project_id')) {
                $table->foreignId('project_id')->nullable()->constrained('project_posts')->onDelete('cascade');
            }
        });

        Schema::create('freelancer_collaborations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_one_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('user_two_id')->constrained('users')->onDelete('cascade');
            $table->string('status')->default('pending');
            $table->timestamp('last_message_at')->nullable();
            $table->timestamps();
        });
    }
};
