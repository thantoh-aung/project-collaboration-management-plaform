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
        Schema::create('collaborations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('workspace_id')->nullable();
            $table->unsignedBigInteger('freelancer_id');
            $table->unsignedBigInteger('partner_id');
            $table->unsignedBigInteger('chat_id')->nullable();
            $table->string('chat_type')->nullable(); // pre_project_chat, freelancer_collaboration
            $table->string('type')->default('project'); // project, collaboration
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->foreign('freelancer_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('partner_id')->references('id')->on('users')->onDelete('cascade');
            // We don't use cascade on workspace_id because we want the record to stay if workspace is deleted
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('collaborations');
    }
};
