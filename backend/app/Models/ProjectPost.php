<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property string|null $description
 * @property string|null $budget_min
 * @property string|null $budget_max
 * @property string $budget_type
 * @property string $budget_currency
 * @property \Illuminate\Support\Carbon|null $deadline
 * @property array|null $skills_required
 * @property string $status
 * @property string|null $country
 * @property string|null $timezone
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property bool|null $has_applied  Appended via withCount/join in queries
 * @property-read \App\Models\User $user
 * @property-read \App\Models\User $client  Alias for user (post owner is the client)
 * @property-read \App\Models\Workspace|null $workspace
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\Proposal> $proposals
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\Skill> $skills
 */
class ProjectPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'budget_min',
        'budget_max',
        'budget_type',
        'budget_currency',
        'deadline',
        'skills_required',
        'status',
        'country',
        'timezone',
    ];

    protected function casts(): array
    {
        return [
            'skills_required' => 'array',
            'budget_min' => 'decimal:2',
            'budget_max' => 'decimal:2',
            'deadline' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Alias for user() — the user who created the project post is the client.
     * Controllers sometimes access this relationship as $post->client.
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function workspace(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Workspace::class, 'project_id');
    }

    public function proposals()
    {
        return $this->hasMany(Proposal::class);
    }

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    public function scopeActive($query)
    {
        return $query->whereIn('status', ['open', 'in_progress']);
    }

    public function skills(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'project_post_skills', 'project_post_id', 'skill_id')->withTimestamps();
    }
}
