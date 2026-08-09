<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Proposal extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_post_id',
        'freelancer_id',
        'cover_message',
        'budget',
        'timeline',
        'status',
    ];

    protected $casts = [
        'budget' => 'decimal:2',
    ];

    public function projectPost(): BelongsTo
    {
        return $this->belongsTo(ProjectPost::class);
    }

    public function freelancer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'freelancer_id');
    }
}
