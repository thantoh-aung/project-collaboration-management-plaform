<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

class HandleInertiaRequests extends Middleware
{
    private function getWorkspacePermissions(?string $userRole): array
    {
        $permissions = [
            'admin' => [
                'view_projects', 'create_projects', 'edit_projects', 'delete_projects',
                'view_users', 'manage_users', 'view_clients', 'manage_clients',
                'view_reports', 'manage_settings',
                'view_tasks', 'create_tasks', 'edit_tasks', 'delete_tasks',
            ],
            'member' => [
                'view_projects', 'view_tasks', 'create_tasks', 'edit_tasks',
                'view_time_logs', 'create_time_logs',
                'view_users',
            ],
            'client' => [
                'view_projects', 'view_reports',
                'view_tasks', 'view_users',
            ],
        ];

        return $permissions[$userRole] ?? [];
    }

    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = Auth::user();

        // Get workspace context from middleware
        $currentWorkspace = $request->attributes->get('currentWorkspace');
        $userRole = $request->attributes->get('userRole');
        $workspacePermissions = $this->getWorkspacePermissions($userRole);

        return [
            ...parent::share($request),
            'csrf_token' => csrf_token(),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'avatar' => $user->avatar,
                    'avatar_url' => $user->avatar_url ? str_replace('http://localhost', 'http://127.0.0.1:8000', $user->avatar_url) : $user->avatar_url,
                    'job_title' => $user->job_title,
                    'role' => $user->role,
                    'usage_type' => $user->usage_type,
                    'roles' => fn () => $user->getRoleNames(),
                    'permissions' => fn () => $user->getAllPermissions()->pluck('name'),
                ] : null,
                'current_workspace' => $currentWorkspace,
                'user_role' => $userRole,
                'workspace_permissions' => $workspacePermissions,
            ],
            'unread_message_count' => $user ? fn () => $this->getUnreadMessageCount($user) : 0,
            'notifications' => $user ? fn () => $this->getLatestNotifications($user) : [],
            'roles' => fn () => $this->getSharedRoles(),
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info' => $request->session()->get('info'),
            ],
        ];
    }

    protected function getUnreadMessageCount($user): int
    {
        try {
            $totalUnread = 0;

            // Pre-project messages
            $totalUnread += \App\Models\PreProjectMessage::whereHas('chat', function ($query) use ($user) {
                $query->where('client_id', $user->id)
                      ->orWhere('freelancer_id', $user->id);
            })
            ->where('sender_id', '!=', $user->id)
            ->whereNull('read_at')
            ->count();

            // Collaboration messages
            try {
                $totalUnread += \App\Models\CollaborationMessage::whereHas('collaboration', function ($query) use ($user) {
                    $query->where('user_one_id', $user->id)
                          ->orWhere('user_two_id', $user->id);
                })
                ->where('sender_id', '!=', $user->id)
                ->whereNull('read_at')
                ->count();
            } catch (\Exception $e) {
                // Table might not exist
            }

            return $totalUnread;
        } catch (\Exception $e) {
            return 0;
        }
    }

    protected function getLatestNotifications($user): array
    {
        try {
            return $user->unreadNotifications()
                ->latest()
                ->take(10)
                ->get()
                ->map(function ($notification) {
                    return [
                        'id' => $notification->id,
                        'type' => class_basename($notification->type),
                        'data' => $notification->data,
                        'read_at' => $notification->read_at?->toIso8601String(),
                        'created_at' => $notification->created_at->toIso8601String(),
                    ];
                })
                ->toArray();
        } catch (\Exception $e) {
            return [];
        }
    }

    protected function getSharedRoles(): array
    {
        try {
            return Cache::remember('shared_roles', 600, function () {
                return Role::all()->pluck('name')->toArray();
            });
        } catch (\Exception $e) {
            return [];
        }
    }
}
