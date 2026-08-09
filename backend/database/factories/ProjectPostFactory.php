<?php

namespace Database\Factories;

use App\Models\ProjectPost;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProjectPost>
 */
class ProjectPostFactory extends Factory
{
    protected $model = ProjectPost::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id'         => User::factory(),
            'title'           => fake()->sentence(6),
            'description'     => fake()->paragraph(3),
            'budget_min'      => fake()->randomFloat(2, 100, 500),
            'budget_max'      => fake()->randomFloat(2, 500, 5000),
            'budget_type'     => fake()->randomElement(['fixed', 'hourly']),
            'budget_currency' => 'USD',
            'deadline'        => fake()->dateTimeBetween('+1 week', '+3 months')->format('Y-m-d'),
            'skills_required' => [],
            'status'          => 'open',
            'country'         => 'US',
            'timezone'        => 'America/New_York',
        ];
    }

    /**
     * Set the project post status to open.
     */
    public function open(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'open',
        ]);
    }

    /**
     * Set the project post status to in_progress.
     */
    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'in_progress',
        ]);
    }

    /**
     * Set the project post status to closed.
     */
    public function closed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'closed',
        ]);
    }
}
