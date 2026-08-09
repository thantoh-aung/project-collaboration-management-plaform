<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;
use App\Models\ProjectPost;

class ProposalControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_freelancer_can_submit_proposal()
    {
        $client = User::factory()->create(['usage_type' => 'client']);
        $freelancer = User::factory()->create(['usage_type' => 'freelancer']);

        $project = ProjectPost::factory()->create([
            'user_id' => $client->id,
            'status' => 'open'
        ]);

        $response = $this->actingAs($freelancer)->post(route('marketplace.proposals.store', $project), [
            'cover_message' => 'Test cover message',
            'budget' => 500,
            'timeline' => '2 weeks',
        ]);

        $response->assertSessionHasNoErrors();
        $this->assertDatabaseHas('proposals', [
            'project_post_id' => $project->id,
            'freelancer_id' => $freelancer->id,
            'budget' => 500,
        ]);
    }
}
