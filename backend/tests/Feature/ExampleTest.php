<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     *
     * Uses withoutVite() because the CI test environment does not have a
     * compiled frontend build (no public/build/manifest.json). The '/' route
     * renders an Inertia page that calls @vite in app.blade.php, which throws
     * ViteManifestNotFoundException in test environments without a build step.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->withoutVite()->get('/');

        $response->assertStatus(200);
    }
}
