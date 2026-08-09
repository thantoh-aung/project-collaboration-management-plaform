<?php

namespace App\Http\Controllers;

use App\Models\ProjectPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProjectPostController extends Controller
{
    public function create()
    {
        return Inertia::render('Marketplace/PostProject');
    }

    public function store(Request $request)
    {
        // Processing skills - can be JSON string or array of objects/ids
        $skillsInput = $request->skills;
        if (is_string($skillsInput)) {
            $decoded = json_decode($skillsInput, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $skillsInput = $decoded;
            }
        }
        
        if (is_array($skillsInput)) {
            $skillsInput = array_map(function($item) {
                if (is_array($item)) return $item['id'] ?? null;
                if (is_object($item)) return $item->id ?? null;
                return $item;
            }, $skillsInput);
            
            $skillsInput = array_filter($skillsInput);
            $request->merge(['skills' => array_values($skillsInput)]);
        }

        try {
            $data = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'required|string|max:5000',
                'budget_min' => 'nullable|numeric|min:0|max:999999999999.99', // Max 12 digits before decimal
                'budget_max' => 'nullable|numeric|min:0|max:999999999999.99', // Max 12 digits before decimal
                'budget_type' => 'required|in:fixed,hourly,milestone',
                'budget_currency' => 'nullable|string|max:3',
                'deadline' => 'nullable|string', // Accept both date and text values
                'skills' => 'nullable|array',
                'skills.*' => 'exists:skills,id',
                'country' => 'nullable|string|max:100',
                'timezone' => 'nullable|string|max:100',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('ProjectPost store validation failed', [
                'errors' => $e->errors(),
                'payload' => $request->all()
            ]);
            throw $e;
        }

        // Custom validation: budget_max must be greater than budget_min if both are provided
        if ($data['budget_min'] && $data['budget_max'] && $data['budget_max'] <= $data['budget_min']) {
            return redirect()->back()
                ->withInput()
                ->withErrors(['budget_max' => 'Maximum budget must be greater than minimum budget.']);
        }

        // Convert deadline text to date if needed
        if (!empty($data['deadline']) && $data['deadline'] !== 'flexible') {
            $data['deadline'] = $this->convertDeadlineToDate($data['deadline']);
        } elseif ($data['deadline'] === 'flexible') {
            $data['deadline'] = null;
        }

        $data['user_id'] = Auth::id();
        $data['status'] = 'open';

        // Extract skills to sync later
        $skills = $data['skills'] ?? [];
        unset($data['skills']);

        // Backwards compatibility for now
        $data['skills_required'] = []; 

        try {
            $project = ProjectPost::create($data);

            // Sync skills to pivot table
            if (!empty($skills)) {
                $project->skills()->sync($skills);
            }

            return redirect()->route('home')
                ->with('success', 'Project posted successfully!');
        } catch (\Illuminate\Database\QueryException $e) {
            // Handle database errors, especially out of range errors
            if (strpos($e->getMessage(), 'Out of range') !== false) {
                return redirect()->back()
                    ->withInput()
                    ->withErrors(['budget' => 'Budget values are too large. Please enter smaller amounts.']);
            }
            
            // Log the error and show a generic message
            \Log::error('ProjectPost creation failed: ' . $e->getMessage());
            
            return redirect()->back()
                ->withInput()
                ->withErrors(['error' => 'Failed to create project post. Please check your input and try again.']);
        }
    }

    /**
     * Convert deadline text to date
     */
    private function convertDeadlineToDate($deadline)
    {
        $today = now();
        
        switch ($deadline) {
            case '1_week':
                return $today->addDays(7)->toDateString();
            case '2_weeks':
                return $today->addDays(14)->toDateString();
            case '1_month':
                return $today->addMonth()->toDateString();
            case '3_months':
                return $today->addMonths(3)->toDateString();
            case '6_months':
                return $today->addMonths(6)->toDateString();
            default:
                // If it's already a date format, return as is
                if (strtotime($deadline)) {
                    return $deadline;
                }
                return null;
        }
    }

    public function edit(ProjectPost $project)
    {
        if ($project->user_id !== Auth::id()) {
            abort(403);
        }

        $project->load('skills');

        return Inertia::render('Marketplace/EditProject', [
            'project' => $project,
        ]);
    }

    public function update(Request $request, ProjectPost $project)
    {
        if ($project->user_id !== Auth::id()) {
            abort(403);
        }

        // Processing skills - can be JSON string or array of objects/ids
        $skillsInput = $request->skills;
        if (is_string($skillsInput)) {
            $decoded = json_decode($skillsInput, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $skillsInput = $decoded;
            }
        }
        
        if (is_array($skillsInput)) {
            $skillsInput = array_map(function($item) {
                if (is_array($item)) return $item['id'] ?? null;
                if (is_object($item)) return $item->id ?? null;
                return $item;
            }, $skillsInput);
            
            $skillsInput = array_filter($skillsInput);
            $request->merge(['skills' => array_values($skillsInput)]);
        }

        try {
            $data = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'required|string|max:5000',
                'budget_min' => 'nullable|numeric|min:0',
                'budget_max' => 'nullable|numeric|min:0',
                'budget_type' => 'required|in:fixed,hourly,milestone',
                'budget_currency' => 'nullable|string|max:3',
                'deadline' => 'nullable|date|after:today',
                'skills' => 'nullable|array',
                'skills.*' => 'exists:skills,id',
                'status' => 'nullable|in:open,in_progress,closed',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('ProjectPost update validation failed', [
                'errors' => $e->errors(),
                'payload' => $request->all()
            ]);
            throw $e;
        }

        // Extract skills to sync
        $skills = $data['skills'] ?? [];
        unset($data['skills']);

        $project->update($data);

        // Sync skills to pivot table
        $project->skills()->sync($skills);

        return redirect()->back()->with('success', 'Project updated successfully.');
    }

    public function destroy(ProjectPost $project, Request $request)
    {
        // Check if user is authenticated
        if (!Auth::check()) {
            return back()->withErrors(['permission' => 'You must be logged in to delete a project.']);
        }

        // Check if user owns the project
        if ($project->user_id !== Auth::id()) {
            return back()->withErrors(['permission' => 'You don\'t have permission to delete this project.']);
        }

        try {
            $project->delete();

            // Check the referring URL to determine where to redirect
            $referer = $request->header('referer');
            $redirectRoute = 'home'; // default
            
            if ($referer) {
                // Check if coming from client profile page
                if (str_contains($referer, '/client-profile') || str_contains($referer, '/profile')) {
                    $user = Auth::user();
                    if ($user->usage_type === 'client') {
                        $redirectRoute = 'client-profile';
                    } else {
                        $redirectRoute = 'profile';
                    }
                }
            }

            return redirect()->route($redirectRoute)
                ->with('success', 'Project deleted successfully.');
        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('Error deleting project: ' . $e->getMessage());
            
            return back()->withErrors(['delete_error' => 'Error deleting project. Please try again.']);
        }
    }

    public function show(ProjectPost $project)
    {
        $project->load('user:id,name,avatar,email');
        return response()->json($project);
    }
}
