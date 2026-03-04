<?php

use App\Http\Controllers\MarketplaceController;
use App\Http\Controllers\FreelancerProfileController;
use App\Http\Controllers\ClientProfileController;
use App\Http\Controllers\PreProjectChatController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\ProjectPostController;
use App\Http\Controllers\AiChatController;
use App\Http\Controllers\FreelancerCollaborationController;
use App\Http\Controllers\ProposalController;
use Illuminate\Support\Facades\Route;

// Onboarding routes (auth + web for CSRF, no workspace required)
Route::middleware(['web', 'auth'])->prefix('onboarding')->group(function () {
    Route::get('/profile', [OnboardingController::class, 'showProfile'])->name('onboarding.profile');
    Route::post('/profile', [OnboardingController::class, 'saveProfile'])->name('onboarding.profile.save');
    Route::post('/skip', [OnboardingController::class, 'skip'])->name('onboarding.skip');
});

// Marketplace routes (auth + web for CSRF + marketplace access, NO workspace middleware)
Route::middleware(['web', 'auth', 'marketplace.access'])->prefix('marketplace')->group(function () {
    // Marketplace home — browse freelancers & projects
    Route::get('/', [MarketplaceController::class, 'home'])->name('home');

    // AI Chat Assistant (moved here to avoid workspace middleware)
    Route::post('/api/ai/chat', [AiChatController::class, 'chat'])->name('ai.chat');

    // Freelancer public profile (full page)
    Route::get('/freelancers/{slug}', [MarketplaceController::class, 'showFreelancer'])->name('freelancer');

    // JSON API for drawers (no page navigation)
    Route::get('/api/freelancers/{slug}', [MarketplaceController::class, 'freelancerJson'])->name('api.freelancer');
    Route::get('/api/projects/{project}', [MarketplaceController::class, 'projectJson'])->name('api.project');

    // Project posts (clients)
    Route::get('/projects/create', [ProjectPostController::class, 'create'])->name('marketplace.projects.create');
    Route::post('/projects', [ProjectPostController::class, 'store'])->name('marketplace.projects.store');
    Route::get('/projects/{project}/edit', [ProjectPostController::class, 'edit'])->name('marketplace.projects.edit');
    Route::put('/projects/{project}', [ProjectPostController::class, 'update'])->name('marketplace.projects.update');
    Route::delete('/projects/{project}', [ProjectPostController::class, 'destroy'])->name('marketplace.projects.destroy');

    // Own freelancer profile management
    Route::get('/profile', [FreelancerProfileController::class, 'show'])->name('profile');
    Route::post('/profile', [FreelancerProfileController::class, 'update'])->name('profile.update');
    Route::post('/profile/publish', [FreelancerProfileController::class, 'publish'])->name('profile.publish');
    Route::post('/profile/unpublish', [FreelancerProfileController::class, 'unpublish'])->name('profile.unpublish');

    // Universal profile route (redirects based on user type)
    Route::get('/my-profile', function () {
        $user = Auth::user();
        if ($user->usage_type === 'freelancer') {
            return redirect()->route('profile');
        } elseif ($user->usage_type === 'client') {
            return redirect()->route('client-profile');
        } else {
            // Redirect to onboarding if no usage_type set
            return redirect()->route('onboarding.profile');
        }
    })->name('universal-profile');

    // Own client profile management
    Route::get('/client-profile', [ClientProfileController::class, 'show'])->name('client-profile');
    Route::get('/client-profile/edit', [ClientProfileController::class, 'edit'])->name('client-profile.edit');
    Route::put('/client-profile', [ClientProfileController::class, 'update'])->name('client-profile.update');
    Route::post('/client-profile', [ClientProfileController::class, 'update'])->name('client-profile.post');

    // Pre-project chats
    Route::get('/chats', [PreProjectChatController::class, 'index'])->name('chats.index');
    Route::post('/chats', [PreProjectChatController::class, 'store'])->name('chats.store');
    Route::get('/chats/{chat}', [PreProjectChatController::class, 'show'])->name('chats.show');
    Route::post('/chats/{chat}/messages', [PreProjectChatController::class, 'sendMessage'])->name('chats.message');
    Route::post('/chats/{chat}/upload', [PreProjectChatController::class, 'uploadFile'])->name('chats.upload');
    Route::post('/chats/{chat}/upload-multiple', [PreProjectChatController::class, 'uploadMultipleFiles'])->name('chats.upload-multiple');
    Route::post('/chats/{chat}/voice', [PreProjectChatController::class, 'uploadVoice'])->name('chats.voice');
    Route::post('/chats/{chat}/mark-read', [PreProjectChatController::class, 'markAsRead'])->name('chats.mark-read');
    Route::post('/chats/{chat}/archive', [PreProjectChatController::class, 'archive'])->name('chats.archive');
    Route::delete('/chats/{chat}', [PreProjectChatController::class, 'delete'])->name('chats.delete');
    Route::post('/chats/{chat}/restore', [PreProjectChatController::class, 'restore'])->name('chats.restore');

    // Convert chat to workspace (freelancer only)
    Route::post('/chats/{chat}/request', [PreProjectChatController::class, 'requestProject'])->name('chats.request');
    Route::post('/chats/{chat}/approve', [PreProjectChatController::class, 'approveProject'])->name('chats.approve');
    Route::post('/chats/{chat}/reject', [PreProjectChatController::class, 'rejectProject'])->name('chats.reject');
    Route::post('/chats/{chat}/convert', [PreProjectChatController::class, 'convert'])->name('chats.convert');

    // Reviews
    Route::post('/reviews', [ReviewController::class, 'store'])->name('reviews.store');

    // Proposals
    Route::post('/projects/{project}/proposals', [ProposalController::class, 'store'])->name('marketplace.proposals.store');
    Route::get('/projects/{project}/proposals', [ProposalController::class, 'index'])->name('marketplace.proposals.index');
    Route::post('/proposals/{proposal}/accept', [ProposalController::class, 'accept'])->name('marketplace.proposals.accept');

    // Freelancer Collaborations (F2F Messaging)
    Route::get('/collaborations', [FreelancerCollaborationController::class, 'index'])->name('collaborations.index');
    Route::post('/collaborations', [FreelancerCollaborationController::class, 'store'])->name('collaborations.store');
    Route::get('/collaborations/{collaboration}', [FreelancerCollaborationController::class, 'show'])->name('collaborations.show');
    Route::post('/collaborations/{collaboration}/messages', [FreelancerCollaborationController::class, 'sendMessage'])->name('collaborations.message');
    Route::post('/collaborations/{collaboration}/upload', [FreelancerCollaborationController::class, 'uploadFile'])->name('marketplace.collaborations.upload');
    Route::post('/collaborations/{collaboration}/upload-multiple', [FreelancerCollaborationController::class, 'uploadMultipleFiles'])->name('marketplace.collaborations.upload-multiple');
    Route::post('/collaborations/{collaboration}/voice', [FreelancerCollaborationController::class, 'uploadVoice'])->name('marketplace.collaborations.voice');
    Route::post('/collaborations/{collaboration}/mark-read', [FreelancerCollaborationController::class, 'markRead'])->name('marketplace.collaborations.mark-read');
});
