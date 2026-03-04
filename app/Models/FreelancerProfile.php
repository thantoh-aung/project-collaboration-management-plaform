<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FreelancerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'slug',
        'avatar',
        'professional_role_id',
        'bio',
        'portfolio_links',
        'github_link',
        'linkedin_link',
        'website_link',
        'rate_min',
        'rate_max',
        'rate_currency',
        'availability',
        'country',
        'timezone',
        'cv_path',
        'status',
        'featured',
        'total_projects',
        'avg_rating',
    ];

    protected $appends = ['avatar_url'];

    protected function casts(): array
    {
        return [
            'portfolio_links' => 'array',
            'rate_min' => 'decimal:2',
            'rate_max' => 'decimal:2',
            'avg_rating' => 'decimal:2',
            'featured' => 'boolean',
        ];
    }

    public function getAvatarUrlAttribute()
    {
        if ($this->avatar) {
            if (str_starts_with($this->avatar, 'http')) {
                return $this->avatar;
            }
            if (str_starts_with($this->avatar, '/storage/') || str_starts_with($this->avatar, 'storage/')) {
                return url($this->avatar);
            }
            return url('storage/' . $this->avatar);
        }
        return $this->user?->avatar_url;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(FreelancerReview::class, 'freelancer_id', 'user_id');
    }

    public function workspaces(): BelongsToMany
    {
        return $this->belongsToMany(Workspace::class, 'workspace_users', 'user_id', 'workspace_id', 'user_id', 'id');
    }

    public function professionalRole(): BelongsTo
    {
        return $this->belongsTo(ProfessionalRole::class);
    }

    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'freelancer_skills', 'freelancer_profile_id', 'skill_id')->withTimestamps();
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }

    public function scopeAvailable($query)
    {
        return $query->where('availability', '!=', 'unavailable');
    }

    public static function generateSlug(string $name): string
    {
        $slug = str()->slug($name);
        $original = $slug;
        $counter = 1;

        while (self::where('slug', $slug)->exists()) {
            $slug = $original . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    public function recalculateRating(): void
    {
        $avg = FreelancerReview::where('freelancer_id', $this->user_id)->avg('rating');
        $this->update(['avg_rating' => round($avg ?? 0, 2)]);
    }

    public function recalculateProjectsCount(): void
    {
        // Total Projects = Count of workspaces where this freelancer is the OWNER
        $count = \App\Models\Workspace::where('owner_id', $this->user_id)->count();
            
        $this->update(['total_projects' => $count]);
    }

    public function recalculateCollaborationsCount(): void
    {
        // Collaboration Count = Count of all workspaces where freelancer is a member OR owner
        $count = \App\Models\Workspace::whereHas('users', function($q) {
            $q->where('users.id', $this->user_id);
        })->count();
        
        $this->workspaces_count = $count;
        // Do not call save() here because workspaces_count is not a database column.
        // It is dynamically calculated and appended when needed.
    }
}

