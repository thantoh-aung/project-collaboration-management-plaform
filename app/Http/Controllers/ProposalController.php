<?php

namespace App\Http\Controllers;

use App\Models\Proposal;
use App\Models\ProjectPost;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use App\Models\Notification;

class ProposalController extends Controller
{
    /**
     * Store a newly created proposal in storage.
     */
    public function store(Request $request, ProjectPost $project)
    {
        \Log::info('Proposal submission attempt', [
            'user_id' => Auth::id(),
            'project_id' => $project->id,
            'payload' => $request->all()
        ]);

        try {
            $user = Auth::user();

            if ($user->usage_type !== 'freelancer') {
                \Log::warning('Proposal submission failed: User is not a freelancer', ['user_id' => $user->id]);
                abort(403, 'Only freelancers can submit proposals.');
            }

            if ($project->status !== 'open') {
                \Log::warning('Proposal submission failed: Project is not open', ['project_id' => $project->id, 'status' => $project->status]);
                return back()->with('error', 'This project is no longer accepting proposals.');
            }

            // Check for existing proposal
            $existing = Proposal::where('project_post_id', $project->id)
                ->where('freelancer_id', $user->id)
                ->first();

            if ($existing) {
                \Log::info('Proposal submission failed: Already applied', ['project_id' => $project->id, 'user_id' => $user->id]);
                return back()->with('error', 'You have already submitted a proposal for this project.');
            }

            $validated = $request->validate([
                'cover_message' => 'required|string|max:5000',
                'budget' => 'required|numeric|min:0|max:999999999999.99',
                'timeline' => 'nullable|string|max:255',
            ]);

            $proposal = Proposal::create([
                'project_post_id' => $project->id,
                'freelancer_id' => $user->id,
                'cover_message' => $validated['cover_message'],
                'budget' => $validated['budget'],
                'timeline' => $validated['timeline'],
                'status' => 'pending',
            ]);

            \Log::info('Proposal created successfully', ['proposal_id' => $proposal->id]);

            // Notify the project owner using custom notification system
            try {
                $freelancerName = $user->name;
                $projectTitle = $project->title;
                Notification::notify(
                    $project->user_id,
                    'proposal_submitted',
                    'New Proposal Received',
                    "{$freelancerName} submitted a proposal for {$projectTitle}.",
                    [
                        'project_id' => $project->id,
                        'proposal_id' => $proposal->id,
                        'freelancer_id' => $user->id,
                    ]
                );
                \Log::info('Notification sent for proposal');
            } catch (\Exception $notifyEx) {
                \Log::error('Failed to send notification for proposal', [
                    'error' => $notifyEx->getMessage(),
                    'proposal_id' => $proposal->id
                ]);
                // We continue even if notification fails
            }

            return back()->with('success', 'Proposal submitted successfully.');

        } catch (\Illuminate\Validation\ValidationException $ve) {
            \Log::warning('Proposal validation failed', [
                'errors' => $ve->errors(),
                'user_id' => Auth::id()
            ]);
            throw $ve;
        } catch (\Exception $e) {
            \Log::error('Unexpected error in Proposal submission', [
                'error' => $e->getMessage(),
                'user_id' => Auth::id(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->with('error', 'An unexpected error occurred. Please try again.');
        }
    }

    /**
     * Get proposals for a specific project
     */
    public function index(ProjectPost $project)
    {
        $user = Auth::user();

        if ($project->user_id !== $user->id) {
            abort(403, 'Only the project owner can view proposals.');
        }

        $proposals = $project->proposals()
            ->with(['freelancer:id,name,avatar', 'freelancer.freelancerProfile'])
            ->latest()
            ->get();

        return response()->json($proposals);
    }

    /**
     * Accept a proposal and create a workspace
     */
    public function accept(Request $request, Proposal $proposal)
    {
        $user = Auth::user();
        $project = $proposal->projectPost;

        if ($project->user_id !== $user->id) {
            abort(403, 'Only the project owner can accept a proposal.');
        }

        if ($project->status !== 'open') {
            return back()->with('error', 'This project is already in progress or closed.');
        }

        try {
            DB::beginTransaction();

            // 1. Double check for existing workspace (Critical Requirement)
            if (Workspace::where('project_id', $project->id)->exists()) {
                throw new \Exception('A workspace already exists for this project.');
            }

            // 2. Update Project status - Lock project (Rule 4)
            $project->update(['status' => 'in_progress']);

            // 3. Update Proposals (Rule 4)
            $proposal->update(['status' => 'accepted']);
            
            // Automatically reject all other pending proposals
            Proposal::where('project_post_id', $project->id)
                ->where('id', '!=', $proposal->id)
                ->where('status', 'pending')
                ->update(['status' => 'rejected']);

            // 4. Create Workspace - Must Always Belong to Project (Constraint 1)
            $workspace = Workspace::create([
                'name' => 'Project: ' . $project->title,
                'slug' => Workspace::generateSlug('Project: ' . $project->title),
                'description' => $project->description,
                'color' => '#6366F1', // Indigo to match theme
                'owner_id' => $proposal->freelancer_id, // Freelancer is admin-owner
                'project_id' => $project->id, // Non-nullable enforcement
                'is_active' => true,
            ]);

            // 5. Assign Roles
            // Add Client as client
            $workspace->addUser($user, 'client');
            
            // Add Freelancer as admin
            $workspace->addUser($proposal->freelancer, 'admin');

            // 6. Notify Freelancer
            $projectName = $project->title;
            Notification::notify(
                $proposal->freelancer_id,
                'workspace_created',
                'Proposal Accepted!',
                "Your proposal for '{$projectName}' was accepted and a workspace has been created.",
                [
                    'workspace_id' => $workspace->id,
                    'project_id' => $project->id,
                ]
            );

            DB::commit();

        // Switch to the new workspace so the user lands in it
        session(['current_workspace_id' => $workspace->id]);

        return redirect()->route('dashboard')->with('success', 'Proposal accepted and workspace created successfully!');

        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed to accept proposal: ' . $e->getMessage());
            return back()->with('error', $e->getMessage() ?: 'An error occurred while creating the workspace.');
        }
    }
}
