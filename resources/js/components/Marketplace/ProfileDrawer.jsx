import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    MapPin, Briefcase, Mail, Calendar, Star, ExternalLink,
    Building, Globe, Users, Award, CheckCircle, X, FileText, MessageSquare
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePage, router } from '@inertiajs/react';
import axios from 'axios';
import RatingComponent from './RatingComponent';
import ClientRatingComponent from './ClientRatingComponent';
import RatingStars from './RatingStars';
import UserProfileLink from '../UserProfileLink';

export default function ProfileDrawer({ isOpen, onClose, userId }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [existingRating, setExistingRating] = useState(null);
    const [existingClientRating, setExistingClientRating] = useState(null);
    const [isCollaborating, setIsCollaborating] = useState(false);
    const [isContacting, setIsContacting] = useState(false);
    const { auth } = usePage().props;
    const authUserType = auth?.user?.usage_type?.toLowerCase()?.trim();

    useEffect(() => { if (isOpen && userId) fetchProfile(); }, [isOpen, userId]);

    const handleContact = () => {
        if (profile.hasExistingChat) {
            router.visit(route('chats.show', profile.existingChatId));
        } else {
            setIsContacting(true);
            router.post(route('chats.store'),
                profile.type === 'freelancer' ? { freelancer_id: userId } : { client_id: userId },
                { onFinish: () => setIsContacting(false) }
            );
        }
    };

    const handleCollab = () => {
        if (profile.hasExistingCollab) {
            router.visit(route('marketplace.collaborations.show', profile.existingCollabId));
        } else {
            setIsCollaborating(true);
            router.post(route('marketplace.collaborations.store'),
                { partner_id: userId },
                { onFinish: () => setIsCollaborating(false) }
            );
        }
    };

    const fetchProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`/api/users/${userId}/profile`);
            setProfile(response.data);
            if (response.data.type === 'freelancer' && response.data.freelancer_profile?.reviews) {
                const myReview = response.data.freelancer_profile.reviews.find(r => r.client_id === auth?.user?.id);
                if (myReview) setExistingRating(myReview);
            }
            if (response.data.type === 'client' && auth?.user?.usage_type === 'freelancer') {
                try {
                    const reviewRes = await axios.get(`/api/client-reviews/${userId}/freelancer-review`);
                    if (reviewRes.data) setExistingClientRating(reviewRes.data);
                } catch (e) { /* no existing review */ }
            }
        } catch (err) {
            setError('Failed to load profile');
        } finally { setLoading(false); }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />

            {/* Drawer */}
            <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-[#0f172a]/90 backdrop-blur-xl shadow-[0_0_60px_rgba(0,0,0,0.5)] z-50 flex flex-col animate-in slide-in-from-right duration-300 border-l border-indigo-500/20">
                {loading ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-400"></div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="text-center">
                            <p className="text-red-400 mb-4">{error}</p>
                            <Button onClick={fetchProfile} variant="outline" className="border-white/10 text-white/60 hover:bg-white/5">Retry</Button>
                        </div>
                    </div>
                ) : profile ? (
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="relative h-32 bg-gradient-to-r from-indigo-600/40 to-purple-600/40 flex-shrink-0">
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.2)_0%,_transparent_70%)]" />
                            <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors z-10">
                                <X className="h-5 w-5" />
                            </button>
                            <div className="absolute -bottom-12 left-6">
                                <div className="h-24 w-24 rounded-full border-4 border-[#0f172a] bg-[#0f172a] shadow-[0_0_20px_rgba(99,102,241,0.3)] overflow-hidden">
                                    {profile.user.avatar_url ? (
                                        <img src={profile.user.avatar_url} alt={profile.user.name} className="h-24 w-24 rounded-full object-cover" />
                                    ) : (
                                        <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                                            {profile.user.name?.charAt(0)?.toUpperCase() || '?'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Profile Info */}
                        <div className="px-6 pb-6 pt-16 flex-1 overflow-y-auto custom-scrollbar">
                            <div className="flex items-center mb-6">
                                <div className="mb-2 flex-1">
                                    <h2 className="text-2xl font-bold text-white">{profile.user.name}</h2>
                                    <p className="text-white/50">{profile.user.email}</p>
                                </div>
                            </div>

                            {/* User Type Badge & Actions */}
                            <div className="mb-6 flex items-center justify-between gap-4">
                                <Badge className={profile.type === 'freelancer' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' : 'bg-blue-500/15 text-blue-400 border-blue-500/20'}>
                                    {profile.type === 'freelancer' ? 'Freelancer' : 'Client'}
                                </Badge>

                                {auth?.user?.id != profile.user.id && (
                                    <div className="flex-1 flex justify-end">
                                        {authUserType === 'client' && profile.type === 'freelancer' && (
                                            <Button
                                                onClick={handleContact}
                                                disabled={isContacting}
                                                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-4 text-xs hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all"
                                            >
                                                <MessageSquare className="h-3.5 w-3.5 mr-2" />
                                                {profile.hasExistingChat ? 'Message' : 'Contact'}
                                            </Button>
                                        )}
                                        {authUserType === 'freelancer' && profile.type === 'freelancer' && (
                                            <Button
                                                onClick={handleCollab}
                                                disabled={isCollaborating}
                                                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-10 px-4 text-xs hover:shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all"
                                            >
                                                <MessageSquare className="h-3.5 w-3.5 mr-2" />
                                                {profile.hasExistingCollab ? 'Message' : 'Collaborate'}
                                            </Button>
                                        )}
                                        {authUserType === 'freelancer' && profile.type === 'client' && (
                                            <Button
                                                onClick={handleContact}
                                                disabled={isContacting}
                                                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-4 text-xs hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all"
                                            >
                                                <MessageSquare className="h-3.5 w-3.5 mr-2" />
                                                {profile.hasExistingChat ? 'Message' : 'Contact'}
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Freelancer Profile */}
                            {profile.type === 'freelancer' && profile.freelancer_profile && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-2">Professional Title</h3>
                                        <p className="text-white/60">{profile.freelancer_profile.title || 'No title specified'}</p>
                                    </div>

                                    {profile.freelancer_profile.bio && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-white mb-2">About</h3>
                                            <p className="text-white/60 whitespace-pre-wrap">{profile.freelancer_profile.bio}</p>
                                        </div>
                                    )}

                                    {profile.freelancer_profile.skills?.length > 0 && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-white mb-3">Skills</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {profile.freelancer_profile.skills.map((skill, index) => (
                                                    <Badge key={index} variant="secondary" className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border-indigo-500/20">{typeof skill === 'object' ? skill.name : skill}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {profile.freelancer_profile.rate_min && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-white mb-2">Hourly Rate</h3>
                                            <p className="text-white/60">
                                                ${profile.freelancer_profile.rate_min}
                                                {profile.freelancer_profile.rate_max && ` - $${profile.freelancer_profile.rate_max}`}/hour
                                            </p>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        {profile.freelancer_profile.country && (
                                            <div className="flex items-center gap-2 text-white/60"><MapPin className="h-4 w-4 text-white/40" /><span>{profile.freelancer_profile.country}</span></div>
                                        )}
                                        {profile.freelancer_profile.timezone && (
                                            <div className="flex items-center gap-2 text-white/60"><Briefcase className="h-4 w-4 text-white/40" /><span>{profile.freelancer_profile.timezone}</span></div>
                                        )}
                                    </div>

                                    {profile.freelancer_profile.portfolio_links?.length > 0 && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-white mb-3">Portfolio</h3>
                                            <div className="space-y-2">
                                                {profile.freelancer_profile.portfolio_links.map((link, index) => (
                                                    <a key={index} href={typeof link === 'object' ? link.url : link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors">
                                                        <ExternalLink className="h-4 w-4 text-white/40" /><span className="truncate">{typeof link === 'object' ? link.title : link}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-3 gap-4">
                                        {profile.freelancer_profile.github_link && (
                                            <a href={profile.freelancer_profile.github_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/60 hover:text-indigo-400 transition-colors">
                                                <Globe className="h-4 w-4" /><span>GitHub</span>
                                            </a>
                                        )}
                                        {profile.freelancer_profile.linkedin_link && (
                                            <a href={profile.freelancer_profile.linkedin_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/60 hover:text-indigo-400 transition-colors">
                                                <Users className="h-4 w-4" /><span>LinkedIn</span>
                                            </a>
                                        )}
                                        {profile.freelancer_profile.website_link && (
                                            <a href={profile.freelancer_profile.website_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/60 hover:text-indigo-400 transition-colors">
                                                <ExternalLink className="h-4 w-4" /><span>Website</span>
                                            </a>
                                        )}
                                    </div>

                                    {/* Stats Grid */}
                                    {profile.stats && (
                                        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Calendar className="h-4 w-4 text-indigo-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.member_since}</p>
                                                <p className="text-xs text-white/40">Member Since</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Briefcase className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.freelancer_profile.total_projects || 0}</p>
                                                <p className="text-xs text-white/40">Total Projects</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Users className="h-4 w-4 text-indigo-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.workspaces_count || 0}</p>
                                                <p className="text-xs text-white/40">Collaborations</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Star className="h-4 w-4 text-amber-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.avg_rating > 0 ? profile.stats.avg_rating : 'New'}</p>
                                                <div className="text-xs text-white/40 flex items-center justify-center gap-1">
                                                    <span className={`h-1.5 w-1.5 rounded-full ${profile.freelancer_profile.availability === 'available' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                                                    {profile.freelancer_profile.availability === 'available' ? 'Available' : 'Busy'}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Client Profile */}
                            {profile.type === 'client' && profile.client_profile && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-2">Company</h3>
                                        <p className="text-xl text-white/60 font-medium">{profile.client_profile.company_name || 'Not specified'}</p>
                                        {profile.client_profile.industry && <p className="text-white/40">{profile.client_profile.industry}</p>}
                                    </div>

                                    {profile.badges && (
                                        <div className="flex items-center gap-2 flex-wrap">
                                            {profile.badges.email_verified && (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                                    <CheckCircle className="h-3 w-3" /> Email Verified
                                                </span>
                                            )}
                                            {profile.badges.has_website && (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 bg-blue-500/15 px-2.5 py-1 rounded-full border border-blue-500/20">
                                                    <Globe className="h-3 w-3" /> Company Website
                                                </span>
                                            )}
                                            {profile.badges.profile_complete && (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 bg-indigo-500/15 px-2.5 py-1 rounded-full border border-indigo-500/20">
                                                    <Award className="h-3 w-3" /> Profile Complete
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {profile.stats && (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Calendar className="h-4 w-4 text-indigo-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.member_since}</p>
                                                <p className="text-xs text-white/40">Member Since</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Briefcase className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.projects_posted}</p>
                                                <p className="text-xs text-white/40">Projects Posted</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Users className="h-4 w-4 text-indigo-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.workspaces_count}</p>
                                                <p className="text-xs text-white/40">Collaborations</p>
                                            </div>
                                            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
                                                <Star className="h-4 w-4 text-amber-400 mx-auto mb-1" />
                                                <p className="text-sm font-semibold text-white">{profile.stats.avg_rating > 0 ? `${profile.stats.avg_rating} ⭐` : 'New'}</p>
                                                <p className="text-xs text-white/40">{profile.stats.review_count > 0 ? `${profile.stats.review_count} review${profile.stats.review_count !== 1 ? 's' : ''}` : 'No reviews'}</p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        {profile.client_profile.country && (
                                            <div className="flex items-center gap-2 text-white/60"><MapPin className="h-4 w-4 text-white/40" /><span>{profile.client_profile.country}</span></div>
                                        )}
                                        {profile.client_profile.timezone && (
                                            <div className="flex items-center gap-2 text-white/60"><Briefcase className="h-4 w-4 text-white/40" /><span>{profile.client_profile.timezone}</span></div>
                                        )}
                                    </div>

                                    {profile.client_profile.website && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-white mb-2">Website</h3>
                                            <a href={profile.client_profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors">
                                                <Globe className="h-4 w-4" /><span>{profile.client_profile.website}</span>
                                            </a>
                                        </div>
                                    )}

                                    {/* Client Reviews */}
                                    {profile.client_reviews?.length > 0 && (
                                        <div className="pt-4 border-t border-white/10">
                                            <h3 className="text-lg font-semibold text-white mb-3">Freelancer Reviews</h3>
                                            <div className="space-y-3">
                                                {profile.client_reviews.map((review) => (
                                                    <div key={review.id} className="bg-white/5 rounded-lg p-3 border border-white/10">
                                                        <div className="flex items-center justify-between mb-1.5">
                                                            <UserProfileLink userId={review.freelancer?.id}>
                                                                <div className="flex items-center gap-2">
                                                                    <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                                                                        {review.freelancer?.avatar ? (
                                                                            <img src={review.freelancer.avatar} alt={review.freelancer.name} className="h-full w-full object-cover" />
                                                                        ) : (
                                                                            <span className="text-xs font-bold text-indigo-400">{review.freelancer?.name?.charAt(0)?.toUpperCase() || 'F'}</span>
                                                                        )}
                                                                    </div>
                                                                    <span className="text-sm font-medium text-white hover:text-indigo-400 transition-colors">{review.freelancer?.name}</span>
                                                                </div>
                                                            </UserProfileLink>
                                                            <RatingStars rating={review.rating} />
                                                        </div>
                                                        {review.comment && <p className="text-sm text-white/50 italic">"{review.comment}"</p>}
                                                        <p className="text-[10px] text-white/30 mt-1.5">{new Date(review.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Posted Projects */}
                                    {profile.posted_projects?.length > 0 && (
                                        <div className="pt-4 border-t border-white/10">
                                            <h3 className="text-lg font-semibold text-white mb-3">Recent Projects</h3>
                                            <div className="space-y-3">
                                                {profile.posted_projects.slice(0, 3).map((project) => (
                                                    <div key={project.id} className="p-3 border border-white/10 rounded-lg bg-white/5">
                                                        <h4 className="font-medium text-white">{project.title}</h4>
                                                        <p className="text-sm text-white/40 mt-1 line-clamp-2">{project.description}</p>
                                                        <div className="flex items-center gap-4 mt-2 text-xs text-white/40">
                                                            {project.budget_min && <span>${project.budget_min} - ${project.budget_max}</span>}
                                                            {project.deadline && <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Reviews Section (Freelancer) */}
                            {profile.type === 'freelancer' && profile.freelancer_profile?.reviews?.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-white/10">
                                    <h3 className="text-lg font-semibold text-white mb-4">Reviews</h3>
                                    <div className="space-y-4">
                                        {profile.freelancer_profile.reviews.map((review) => (
                                            <div key={review.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                                                <div className="flex items-center justify-between mb-2">
                                                    <UserProfileLink userId={review.client?.id}>
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                                                                {review.client?.avatar ? (
                                                                    <img src={review.client.avatar} alt={review.client.name} className="h-full w-full object-cover" />
                                                                ) : (
                                                                    <span className="text-xs font-bold text-indigo-400">{review.client?.name?.charAt(0).toUpperCase() || 'C'}</span>
                                                                )}
                                                            </div>
                                                            <span className="text-sm font-medium text-white hover:text-indigo-400 transition-colors">{review.client?.name || 'Client'}</span>
                                                        </div>
                                                    </UserProfileLink>
                                                    <RatingStars rating={review.rating} />
                                                </div>
                                                {review.comment && <p className="text-sm text-white/50 italic">"{review.comment}"</p>}
                                                <p className="text-[10px] text-white/30 mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* CV Link */}
                                    {profile.freelancer_profile.cv_path && (
                                        <div className="pt-2">
                                            <a
                                                href={profile.freelancer_profile.cv_path}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-indigo-400 rounded-lg border border-white/10 transition-colors w-full justify-center"
                                            >
                                                <FileText className="h-4 w-4" />
                                                <span className="font-medium text-sm">View CV / Resume</span>
                                                <ExternalLink className="h-3 w-3 opacity-50" />
                                            </a>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Rating Section - Client -> Freelancer */}
                            {profile.type === 'freelancer' && auth?.user?.usage_type === 'client' && auth?.user?.id !== profile.user.id && (
                                <div className="mt-8 pt-6 border-t border-white/10">
                                    <RatingComponent
                                        freelancerId={profile.user.id}
                                        existingRating={existingRating}
                                        onRatingSubmitted={(rating) => { setExistingRating(rating); fetchProfile(); }}
                                    />
                                </div>
                            )}

                            {/* Client Rating Section - Freelancer -> Client */}
                            {profile.type === 'client' && auth?.user?.usage_type === 'freelancer' && auth?.user?.id !== profile.user.id && (
                                <div className="mt-8 pt-6 border-t border-white/10">
                                    <ClientRatingComponent
                                        clientId={profile.user.id}
                                        existingRating={existingClientRating}
                                        onRatingSubmitted={(rating) => { setExistingClientRating(rating); fetchProfile(); }}
                                    />
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-8 pt-6 border-t border-white/10">
                                <Button onClick={onClose} variant="outline" className="w-full border-white/10 text-white/60 hover:bg-white/5 hover:text-white">Close</Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-96">
                        <p className="text-white/40">No profile data available</p>
                    </div>
                )}
            </div>
        </>
    );
}
