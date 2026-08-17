<?php

namespace App\Http\Controllers;

use App\Models\FreelancerProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;

class FreelancerProfileController extends Controller
{
    public function show()
    {
        $user = Auth::user();
        $profile = $user->freelancerProfile;

        if (!$profile) {
            $profile = FreelancerProfile::create([
                'user_id' => $user->id,
                'slug' => FreelancerProfile::generateSlug($user->name),
                'status' => 'draft',
            ]);
        }

        $profile->load(['professionalRole', 'skills']);

        return Inertia::render('Marketplace/MyProfile', [
            'profile' => $profile,
            'user' => $user->only(['id', 'name', 'avatar', 'avatar_url', 'job_title']),
        ]);
    }

    public function update(Request $request)
    {
        $user = Auth::user();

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
            'rate_min' => 'nullable|numeric|min:0',
            'rate_max' => 'nullable|numeric|min:0',
            'rate_currency' => 'nullable|string|max:3',
            'availability' => 'nullable|in:available,limited,unavailable',
            'country' => 'nullable|string|max:100',
            'timezone' => 'nullable|string|max:100',
        ]);

        // Handle avatar upload
        if ($request->hasFile('avatar')) {
            $request->validate(['avatar' => 'image|mimes:jpeg,png,jpg,webp|max:2048']);
            $avatarFile = $request->file('avatar');
            $extension = $avatarFile->getClientOriginalExtension();
            $avatarName = Str::uuid() . ($extension ? ".{$extension}" : '');
            $disk = config('filesystems.default');
            $path = $avatarFile->storeAs('profile-photos', $avatarName, $disk);
            $data['avatar'] = '/storage/' . $path;
            $user->update(['avatar' => '/storage/' . $path]);
        }

        // Handle CV upload
        if ($request->hasFile('cv')) {
            $request->validate(['cv' => 'file|mimes:pdf,doc,docx|max:5120']);
            $cvFile = $request->file('cv');
            $extension = $cvFile->getClientOriginalExtension();
            $cvName = Str::uuid() . ($extension ? ".{$extension}" : '');
            $disk = config('filesystems.default');
            $cvPath = $cvFile->storeAs('cvs', $cvName, $disk);
            $data['cv_path'] = '/storage/' . $cvPath;
        }

        $skills = $data['skills'] ?? [];
        unset($data['skills']);

        $profile = FreelancerProfile::updateOrCreate(
            ['user_id' => $user->id],
            $data
        );

        // Sync skills to pivot table
        $profile->skills()->sync($skills);

        return redirect()->back()->with('success', 'Profile updated successfully.');
    }

    public function publish()
    {
        $user = Auth::user();
        $profile = $user->freelancerProfile;

        if (!$profile) {
            return redirect()->back()->with('error', 'Please complete your profile first.');
        }

        if (!$profile->professional_role_id) {
            return redirect()->back()->with('error', 'A professional role is required to publish your profile.');
        }

        $profile->update(['status' => 'published']);

        return redirect()->back()->with('success', 'Your profile is now live on the marketplace!');
    }

    public function unpublish()
    {
        $user = Auth::user();
        $profile = $user->freelancerProfile;

        if ($profile) {
            $profile->update(['status' => 'draft']);
        }

        return redirect()->back()->with('success', 'Your profile has been unpublished.');
    }
}
