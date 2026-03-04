<?php

namespace App\Http\Controllers;

use App\Models\FreelancerProfile;
use App\Models\FreelancerReview;
use App\Models\ProjectPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class MarketplaceController extends Controller
{
    public function home(Request $request)
    {
        $user = $request->user();
        // Freelancers want to browse projects; clients want to browse freelancers
        $defaultTab = $user?->usage_type === 'freelancer' ? 'projects' : 'freelancers';
        $tab = $request->get('tab', $defaultTab);

        // --- Freelancers query ---
        $freelancerQuery = FreelancerProfile::published()
            ->with(['user:id,name,avatar,email', 'skills', 'professionalRole'])
            ->withCount('workspaces');

        if ($search = $request->get('search')) {
            $freelancerQuery->where(function ($q) use ($search) {
                $q->whereHas('professionalRole', function ($rq) use ($search) {
                    $rq->where('name', 'like', "%{$search}%");
                })
                  ->orWhere('bio', 'like', "%{$search}%")
                  ->orWhereHas('skills', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%");
                  })
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($skills = $request->get('skills')) {
            $skillsArr = is_array($skills) ? $skills : explode(',', $skills);
            $freelancerQuery->where(function ($q) use ($skillsArr) {
                foreach ($skillsArr as $skill) {
                    $q->orWhereHas('skills', function ($sq) use ($skill) {
                          $sq->where('name', 'like', "%" . trim($skill) . "%");
                      });
                }
            });
        }

        if ($availability = $request->get('availability')) {
            $freelancerQuery->where('availability', $availability);
        }

        if ($minRate = $request->get('min_rate')) {
            $freelancerQuery->where('rate_min', '>=', $minRate);
        }
        if ($maxRate = $request->get('max_rate')) {
            $freelancerQuery->where(function ($q) use ($maxRate) {
                $q->where('rate_max', '<=', $maxRate)
                  ->orWhereNull('rate_max');
            });
        }

        if ($minRating = $request->get('min_rating')) {
            $freelancerQuery->where('avg_rating', '>=', $minRating);
        }

        $freelancerQuery->orderByDesc('featured')->orderByDesc('avg_rating');
        $freelancers = $freelancerQuery->paginate(12, ['*'], 'freelancer_page')->withQueryString();

        // --- Projects query ---
        $projectQuery = ProjectPost::open()
            ->with('user:id,name,avatar,email')
            ->orderByDesc('created_at');

        if ($search) {
            $projectQuery->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('skills', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if ($skills) {
            $skillsArr = is_array($skills) ? $skills : explode(',', $skills);
            $projectQuery->where(function ($q) use ($skillsArr) {
                foreach ($skillsArr as $skill) {
                    $q->orWhereJsonContains('skills_required', trim($skill))
                      ->orWhereHas('skills', function ($sq) use ($skill) {
                          $sq->where('name', 'like', "%" . trim($skill) . "%");
                      });
                }
            });
        }

        $projects = $projectQuery->paginate(12, ['*'], 'project_page')->withQueryString();

        if ($user?->usage_type === 'freelancer') {
            $appliedProjectIds = \App\Models\Proposal::where('freelancer_id', $user->id)
                ->pluck('project_post_id')
                ->toArray();
            
            $projects->getCollection()->transform(function ($project) use ($appliedProjectIds) {
                $project->has_applied = in_array($project->id, $appliedProjectIds);
                return $project;
            });
        }

        return Inertia::render('Marketplace/Home', [
            'freelancers' => $freelancers,
            'projects' => $projects,
            'filters' => $request->only(['search', 'skills', 'availability', 'min_rate', 'max_rate', 'min_rating', 'tab']),
            'activeTab' => $tab,
        ]);
    }

    public function showFreelancer(string $slug)
    {
        $profile = FreelancerProfile::where('slug', $slug)
            ->where('status', 'published')
            ->with(['user:id,name,avatar,email,created_at', 'skills', 'professionalRole'])
            ->firstOrFail();

        $profile->workspaces_count = \App\Models\Workspace::whereHas('users', fn($q) => $q->where('users.id', $profile->user_id))->count();

        $reviews = FreelancerReview::where('freelancer_id', $profile->user_id)
            ->with('client:id,name,avatar')
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        $hasExistingChat = false;
        $existingChatId = null;
        $hasExistingCollab = false;
        $existingCollabId = null;
        $user = Auth::user();

        if ($user) {
            if ($user->usage_type === 'client') {
                $chat = \App\Models\PreProjectChat::where('client_id', $user->id)
                    ->where('freelancer_id', $profile->user_id)
                    ->first();
                if ($chat) {
                    $hasExistingChat = true;
                    $existingChatId = $chat->id;
                }
            }

            if ($user->usage_type === 'freelancer' && $user->id !== $profile->user_id) {
                $userOneId = min($user->id, $profile->user_id);
                $userTwoId = max($user->id, $profile->user_id);
                $collab = \App\Models\FreelancerCollaboration::where('user_one_id', $userOneId)
                    ->where('user_two_id', $userTwoId)
                    ->first();
                if ($collab) {
                    $hasExistingCollab = true;
                    $existingCollabId = $collab->id;
                }
            }
        }

        return Inertia::render('Marketplace/FreelancerProfile', [
            'profile' => $profile,
            'reviews' => $reviews,
            'hasExistingChat' => $hasExistingChat,
            'existingChatId' => $existingChatId,
        ]);
    }

    /**
     * JSON endpoint for freelancer drawer (no page navigation).
     */
    public function freelancerJson(string $slug)
    {
        $profile = FreelancerProfile::where('slug', $slug)
            ->where('status', 'published')
            ->with(['user:id,name,avatar,email,created_at', 'skills', 'professionalRole'])
            ->firstOrFail();

        $profile->workspaces_count = \App\Models\Workspace::whereHas('users', fn($q) => $q->where('users.id', $profile->user_id))->count();

        $reviews = FreelancerReview::where('freelancer_id', $profile->user_id)
            ->with('client:id,name,avatar')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        $hasExistingChat = false;
        $existingChatId = null;
        $hasExistingCollab = false;
        $existingCollabId = null;
        $user = Auth::user();

        if ($user) {
            $chat = \App\Models\PreProjectChat::where(function ($q) use ($user, $profile) {
                $q->where('client_id', $user->id)->where('freelancer_id', $profile->user_id);
            })->orWhere(function ($q) use ($user, $profile) {
                $q->where('freelancer_id', $user->id)->where('client_id', $profile->user_id);
            })->first();

            if ($chat) {
                $hasExistingChat = true;
                $existingChatId = $chat->id;
            }

            if ($user->usage_type === 'freelancer' && $user->id !== $profile->user_id) {
                $userOneId = min($user->id, $profile->user_id);
                $userTwoId = max($user->id, $profile->user_id);
                $collab = \App\Models\FreelancerCollaboration::where('user_one_id', $userOneId)
                    ->where('user_two_id', $userTwoId)
                    ->first();
                if ($collab) {
                    $hasExistingCollab = true;
                    $existingCollabId = $collab->id;
                }
            }
        }

        return response()->json([
            'profile' => $profile,
            'reviews' => $reviews,
            'hasExistingChat' => $hasExistingChat,
            'existingChatId' => $existingChatId,
            'stats' => [
                'member_since' => $profile->user->created_at->format('M Y'),
                'workspaces_count' => $profile->workspaces_count,
                'avg_rating' => round($profile->avg_rating ?? 0, 1),
            ],
        ]);
    }

    /**
     * JSON endpoint for project drawer.
     */
    public function projectJson(ProjectPost $project)
    {
        $user = Auth::user();
        $project->load(['user:id,name,avatar,email', 'workspace:id,project_id']);

        $res = [
            'project' => $project,
            'is_owner' => $user ? $project->user_id === $user->id : false,
            'has_applied' => false,
            'my_proposal' => null,
            'proposals' => [],
        ];

        if ($user) {
            if ($res['is_owner']) {
                $res['proposals'] = $project->proposals()
                    ->with([
                        'freelancer:id,name,avatar', 
                        'freelancer.freelancerProfile:id,user_id,professional_role_id,avatar',
                        'freelancer.freelancerProfile.professionalRole'
                    ])
                    ->latest()
                    ->get();
            } else if ($user->usage_type === 'freelancer') {
                $myProposal = $project->proposals()
                    ->where('freelancer_id', $user->id)
                    ->first();
                
                if ($myProposal) {
                    $res['has_applied'] = true;
                    $res['my_proposal'] = $myProposal;
                }
            }
        }

        return response()->json($res);
    }
}
