<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $user_one_id
 * @property int $user_two_id
 * @property string $status
 * @property \Illuminate\Support\Carbon|null $last_message_at
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property array<string, mixed>|null $other_user  Set dynamically by controllers
 * @property int|null $unread_count  Set dynamically by controllers
 * @property-read \App\Models\User|null $userOne
 * @property-read \App\Models\User|null $userTwo
 * @property-read \Illuminate\Database\Eloquent\Collection<int,\App\Models\CollaborationMessage> $messages
 */
class FreelancerCollaboration extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_one_id',
        'user_two_id',
        'status',
        'last_message_at',
    ];

    protected $casts = [
        'last_message_at' => 'datetime',
    ];

    public function userOne(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_one_id');
    }

    public function userTwo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_two_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(CollaborationMessage::class, 'collaboration_id');
    }

    public function getOtherParticipant(User $user): ?User
    {
        if ($this->user_one_id === $user->id) {
            /** @var \App\Models\User|null $other */
            $other = $this->userTwo;
            return $other;
        }
        if ($this->user_two_id === $user->id) {
            /** @var \App\Models\User|null $other */
            $other = $this->userOne;
            return $other;
        }
        return null;
    }

    public function isParticipant(User $user): bool
    {
        return $this->user_one_id === $user->id || $this->user_two_id === $user->id;
    }
}
