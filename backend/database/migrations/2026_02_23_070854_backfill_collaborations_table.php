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
        // 1. Backfill from PreProjectChat (conversions)
        $chats = \DB::table('pre_project_chats')
            ->where('status', 'converted_to_workspace')
            ->whereNotNull('workspace_id')
            ->get();

        foreach ($chats as $chat) {
            \DB::table('collaborations')->insert([
                'workspace_id'  => $chat->workspace_id,
                'freelancer_id' => $chat->freelancer_id,
                'partner_id'    => $chat->client_id,
                'chat_id'       => $chat->id,
                'chat_type'     => 'pre_project_chat',
                'type'          => 'project',
                'metadata'      => json_encode(['backfilled' => true]),
                'created_at'    => $chat->updated_at ?? now(),
                'updated_at'    => $chat->updated_at ?? now(),
            ]);
        }

        // 2. Backfill from Workspaces (manual or legacy creations not in PreProjectChat)
        $workspaces = \DB::table('workspaces')->get();
        foreach ($workspaces as $workspace) {
            // Check if already backfilled from chat
            $exists = \DB::table('collaborations')
                ->where('workspace_id', $workspace->id)
                ->exists();

            if (!$exists) {
                \DB::table('collaborations')->insert([
                    'workspace_id'  => $workspace->id,
                    'freelancer_id' => $workspace->owner_id,
                    'partner_id'    => $workspace->owner_id, // Default to self for manual/legacy
                    'type'          => 'personal_workspace',
                    'metadata'      => json_encode(['backfilled' => true]),
                    'created_at'    => $workspace->created_at ?? now(),
                    'updated_at'    => $workspace->updated_at ?? now(),
                ]);
            }
        }

        // 3. Trigger recalculation for all freelancer profiles
        $profiles = \DB::table('freelancer_profiles')->get();
        foreach ($profiles as $profile) {
            // Count projects
            $projectCount = \DB::table('collaborations')
                ->where('freelancer_id', $profile->user_id)
                ->where('type', 'project')
                ->count();

            // Count collaborations
            $collabCount = \DB::table('collaborations')
                ->where(function($q) use ($profile) {
                    $q->where('freelancer_id', $profile->user_id)
                      ->orWhere('partner_id', $profile->user_id);
                })->count();

            \DB::table('freelancer_profiles')
                ->where('id', $profile->id)
                ->update(['total_projects' => $projectCount]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
