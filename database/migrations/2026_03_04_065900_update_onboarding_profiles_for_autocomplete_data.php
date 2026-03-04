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
        // 1. Update Freelancer Profiles
        Schema::table('freelancer_profiles', function (Blueprint $table) {
            $table->foreignId('professional_role_id')->nullable()->constrained('professional_roles')->nullOnDelete();
            
            // Drop old string/json columns if they exist
            if (Schema::hasColumn('freelancer_profiles', 'title')) {
                $table->dropColumn('title');
            }
            if (Schema::hasColumn('freelancer_profiles', 'skills')) {
                $table->dropColumn('skills');
            }
        });

        // 2. Create freelancer_skills Pivot Table
        Schema::create('freelancer_skills', function (Blueprint $table) {
            $table->id();
            $table->foreignId('freelancer_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('skill_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            // Prevent duplicate skill entries for same freelancer
            $table->unique(['freelancer_profile_id', 'skill_id']);
        });

        // 3. Update Client Profiles
        Schema::table('client_profiles', function (Blueprint $table) {
            $table->foreignId('industry_id')->nullable()->constrained('industries')->nullOnDelete();
            
            // Drop old string column if it exists
            if (Schema::hasColumn('client_profiles', 'industry')) {
                $table->dropColumn('industry');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('client_profiles', function (Blueprint $table) {
            $table->dropForeign(['industry_id']);
            $table->dropColumn('industry_id');
            $table->string('industry')->nullable();
        });

        Schema::dropIfExists('freelancer_skills');

        Schema::table('freelancer_profiles', function (Blueprint $table) {
            $table->dropForeign(['professional_role_id']);
            $table->dropColumn('professional_role_id');
            $table->string('title')->nullable();
            $table->json('skills')->nullable();
        });
    }
};
