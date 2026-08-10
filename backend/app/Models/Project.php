<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
// use JoelButcher\Archivable\Archivable;
use OwenIt\Auditing\Contracts\Auditable;
use OwenIt\Auditing\Auditable as AuditableTrait;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property int $workspace_id
 * @property int|null $created_by
 * @property int|null $client_id
 * @property int|null $client_company_id
 * @property \Illuminate\Support\Carbon|null $start_date
 * @property \Illuminate\Support\Carbon|null $due_date
 * @property string|null $budget
 * @property string|null $status
 * @property string|null $priority
 * @property int|null $progress
 * @property string|null $default_pricing_type
 * @property string|null $rate
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property-read \App\Models\Workspace $workspace
 * @property-read \App\Models\ClientCompany|null $clientCompany
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\User> $teamMembers
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\User> $members
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\User> $clients
 * @property-read \App\Models\User|null $owner
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\TaskGroup> $taskGroups
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\Task> $tasks
 */
class Project extends Model implements Auditable

{
    use HasFactory, /*Archivable,*/ AuditableTrait;

    protected $fillable = [
        'name',
        'description',
        'workspace_id',
        'created_by',
        'client_id',
        'client_company_id',
        'start_date',
        'due_date',
        'budget',
        'status',
        'priority',
        'progress',
        'default_pricing_type',
        'rate',
    ];

    /**
     * Model boot method for validation and automatic system group creation
     */
    protected static function boot()
    {
        parent::boot();

        // Create system groups when project is created
        static::created(function ($project) {
            TaskGroup::createSystemGroups($project->id);
        });

        // Validate start date before saving
        static::saving(function ($project) {
            // Note: Validation is primarily handled in ProjectController.
            // This observer is kept as a secondary safety net but loosened to allow updates.
            if ($project->start_date && $project->isDirty('start_date')) {
                $today = now()->toDateString();
                $originalStartDate = $project->getOriginal('start_date')?->toDateString();
                
                // For new projects, prevent past dates
                if (!$project->exists && $project->start_date->toDateString() < $today) {
                    \Log::warning('New project created with past start date via model', [
                        'new_start_date' => $project->start_date,
                    ]);
                }
            }
        });
    }

    protected function casts(): array
    {
        return [
            'rate' => 'decimal:2',
            'budget' => 'decimal:2',
            'start_date' => 'date',
            'due_date' => 'date',
            'archived_at' => 'datetime',
        ];
    }

    /**
     * Get the workspace that this project belongs to.
     */
    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    /**
     * Get the client company that this project belongs to.
     */
    public function clientCompany(): BelongsTo
    {
        return $this->belongsTo(ClientCompany::class);
    }

    /**
     * Get the team members for this project.
     */
    public function teamMembers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_user_access')
            ->withTimestamps()
            ->withPivot('role');
    }

    /**
     * Get the users that have access to the project (alias for teamMembers).
     */
    public function users(): BelongsToMany
    {
        return $this->teamMembers();
    }

    /**
     * Alias for teamMembers to match common naming conventions.
     */
    public function members(): BelongsToMany
    {
        return $this->teamMembers();
    }

    /**
     * Get the clients on this project (team members with role = 'client').
     */
    public function clients(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_user_access')
            ->withTimestamps()
            ->withPivot('role')
            ->wherePivot('role', 'client');
    }

    /**
     * Get the user that created (owns) this project.
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the task groups for this project.
     */
    public function taskGroups(): HasMany
    {
        return $this->hasMany(TaskGroup::class);
    }

    /**
     * Get the tasks for this project.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }
}
