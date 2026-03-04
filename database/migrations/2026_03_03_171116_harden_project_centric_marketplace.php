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
        // 1. Drop Freelancer Collaborations
        Schema::dropIfExists('freelancer_collaborations');

        // 2. Modify Pre Project Chats - Remove project_id
        if (Schema::hasColumn('pre_project_chats', 'project_id')) {
            Schema::disableForeignKeyConstraints();
            Schema::table('pre_project_chats', function (Blueprint $table) {
                // MySQL requires dropping foreign keys before columns
                // Using a try-catch hack for unknown constraint name if needed, 
                // but let's try the standard one first.
                try {
                    $table->dropForeign(['project_id']);
                } catch (\Exception $e) {}
                $table->dropColumn('project_id');
            });
            Schema::enableForeignKeyConstraints();
        }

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
