<?php

namespace App\Http\Controllers;

use App\Models\FreelancerProfile;
use App\Models\ClientProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OnboardingController extends Controller
{
    public function showProfile()
    {
        $user = Auth::user();

        \Log::info('Onboarding showProfile', [
            'user_id' => $user?->id,
            'session_id' => session()->getId(),
            'session_token' => session()->token(),
            'has_xsrf_cookie' => request()->hasCookie('XSRF-TOKEN'),
        ]);

        if ($user->onboarding_completed) {
            return $this->redirectAfterOnboarding($user);
        }

        if ($user->usage_type === 'freelancer') {
            $profile = $user->freelancerProfile;
            return Inertia::render('Onboarding/FreelancerProfile', [
                'profile' => $profile,
                'user' => $user,
            ]);
        }

        if ($user->usage_type === 'client') {
            $profile = $user->clientProfile;
            return Inertia::render('Onboarding/ClientProfile', [
                'profile' => $profile,
                'user' => $user,
            ]);
        }

        // Team members skip onboarding
        if ($user->usage_type === 'team_member') {
            $user->update(['onboarding_completed' => true]);
            return redirect()->route('pending-invitation');
        }

        // Fallback — no usage_type set yet, redirect to dashboard
        return redirect()->route('dashboard');
    }

    public function saveProfile(Request $request)
    {
        \Log::info('Onboarding saveProfile attempt', [
            'method' => $request->method(),
            'url' => $request->url(),
            'files' => array_keys($request->allFiles()),
            'payload' => $request->except(['cv', 'avatar']),
        ]);

        $user = Auth::user();

        if ($user->usage_type === 'freelancer') {
            // Processing skills - can be JSON string or array
            $skillsInput = $request->skills;
            if (is_string($skillsInput)) {
                $decoded = json_decode($skillsInput, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $skillsInput = $decoded;
                }
            }
            
            if (is_array($skillsInput)) {
                // Robustly extract IDs if it's an array of objects/associative arrays
                $skillsInput = array_map(function($item) {
                    if (is_array($item)) return $item['id'] ?? null;
                    if (is_object($item)) return $item->id ?? null;
                    return $item;
                }, $skillsInput);
                
                // Filter out nulls
                $skillsInput = array_filter($skillsInput);
                $request->merge(['skills' => array_values($skillsInput)]);
            }

            // Processing portfolio_links - can be JSON string or array
            $portfolioInput = $request->portfolio_links;
            if (is_string($portfolioInput)) {
                $decoded = json_decode($portfolioInput, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $portfolioInput = $decoded;
                }
            }
            if (is_array($portfolioInput)) {
                $request->merge(['portfolio_links' => $portfolioInput]);
            }

            \Log::info('Onboarding saveProfile processed data', [
                'skills' => $request->skills,
                'portfolio_links' => $request->portfolio_links,
                'role_id' => $request->professional_role_id,
            ]);

            try {
                $data = $request->validate([
                    'professional_role_id' => 'required|exists:professional_roles,id',
                    'bio' => 'nullable|string|max:2000',
                    'skills' => 'nullable|array',
                    'skills.*' => 'exists:skills,id',
                    'portfolio_links' => 'nullable|array',
                    'portfolio_links.*.title' => 'required_with:portfolio_links|string|max:255',
                    'portfolio_links.*.url' => 'required_with:portfolio_links|url|max:500',
                    'github_link' => 'nullable|url|max:500',
                    'linkedin_link' => 'nullable|url|max:500',
                    'website_link' => 'nullable|url|max:500',
                    'rate_min' => 'nullable|numeric|min:0|max:999999',
                    'rate_max' => 'nullable|numeric|min:0|max:999999',
                    'rate_currency' => 'nullable|string|max:3',
                    'availability' => 'nullable|in:available,limited,unavailable',
                    'country' => 'nullable|string|max:100',
                    'timezone' => 'nullable|string|max:100',
                    'avatar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
                    'cv' => 'required|file|mimes:pdf,png,jpg,jpeg|max:5120',
                ]);
            } catch (\Illuminate\Validation\ValidationException $e) {
                \Log::error('Validation failed in saveProfile', ['errors' => $e->errors()]);
                throw $e;
            }
            
            // Handle CV upload
            if ($request->hasFile('cv')) {
                $cvPath = $request->file('cv')->store('resumes', 'public');
                $data['cv_path'] = '/storage/' . $cvPath;
            }

            // Handle avatar upload
            if ($request->hasFile('avatar')) {
                $path = $request->file('avatar')->store('profile-photos', 'public');
                $data['avatar'] = '/storage/' . $path;
                // Also update user's avatar
                $user->update(['avatar' => '/storage/' . $path]);
                
                \Log::info('Avatar uploaded in freelancer onboarding', [
                    'user_id' => $user->id,
                    'path' => $path,
                    'data_avatar' => $data['avatar'],
                    'user_avatar_after' => $user->fresh()->avatar,
                    'user_avatar_url_after' => $user->fresh()->avatar_url
                ]);
            }

            // Extract skills to sync later
            $skills = $data['skills'] ?? [];
            unset($data['skills']);

            $profile = FreelancerProfile::updateOrCreate(
                ['user_id' => $user->id],
                array_merge($data, [
                    'slug' => FreelancerProfile::generateSlug($user->name),
                    'status' => 'published',
                ])
            );

            // Sync skills to pivot table
            if (!empty($skills)) {
                $profile->skills()->sync($skills);
            }
        }

        if ($user->usage_type === 'client') {
            $data = $request->validate([
                'company_name' => 'nullable|string|max:255',
                'industry_id' => 'nullable|exists:industries,id',
                'country' => 'nullable|string|max:100',
                'timezone' => 'nullable|string|max:100',
                'website' => 'nullable|url|max:500',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            ]);

            // Handle avatar upload
            if ($request->hasFile('avatar')) {
                $path = $request->file('avatar')->store('profile-photos', 'public');
                $data['avatar'] = '/storage/' . $path;
                // Also update user's avatar
                $user->update(['avatar' => '/storage/' . $path]);
                
                \Log::info('Avatar uploaded in client onboarding', [
                    'user_id' => $user->id,
                    'path' => $path,
                    'data_avatar' => $data['avatar'],
                    'user_avatar_after' => $user->fresh()->avatar,
                    'user_avatar_url_after' => $user->fresh()->avatar_url
                ]);
            }

            ClientProfile::updateOrCreate(
                ['user_id' => $user->id],
                $data
            );
        }

        $user->update(['onboarding_completed' => true]);

        // Refresh user model to get latest avatar data
        $user->refresh();
        
        // Re-authenticate user to ensure session has latest data
        Auth::login($user);
        
        // Clear any cached user data in session
        session()->forget(['auth.user', 'user']);

        if ($user->usage_type === 'freelancer') {
            return Inertia::location(route('home'));
        }

        $workspaceId = session('current_workspace_id') ?? $user->workspaces()->first()?->id;
        if ($workspaceId) {
            session(['current_workspace_id' => $workspaceId]);
            return Inertia::location(route('dashboard'));
        }

        return Inertia::location(route('dashboard'));
    }

    public function skip()
    {
        $user = Auth::user();
        $user->update(['onboarding_completed' => true]);

        $workspaceId = session('current_workspace_id') ?? $user->workspaces()->first()?->id;
        if ($workspaceId) {
            session(['current_workspace_id' => $workspaceId]);
            return Inertia::location(route('dashboard'));
        }

        return Inertia::location(route('dashboard'));
    }

    private function redirectAfterOnboarding($user)
    {
        // Check if user belongs to any workspace
        $workspaceId = session('current_workspace_id') ?? $user->workspaces()->first()?->id;
        
        if ($workspaceId) {
            session(['current_workspace_id' => $workspaceId]);
            session()->flash('success', 'Profile setup complete! Welcome to your workspace.');
            return Inertia::location(route('dashboard'));
        }

        // Default to marketplace
        session()->flash('success', 'Profile setup complete! Welcome to the marketplace.');
        return Inertia::location(route('home'));
    }
}
