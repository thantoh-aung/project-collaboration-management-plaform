import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, Calendar, DollarSign, MessageCircle, Loader2, Send, CheckCircle, ExternalLink, Users, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SkillBadge from './SkillBadge';
import UserProfileLink from '../UserProfileLink';
import RecruitConfirmationModal from './RecruitConfirmationModal';

const budgetTypeMap = { fixed: 'Fixed Price', hourly: 'Hourly', milestone: 'Milestone' };

export default function ProjectDrawer({ projectId, onClose }) {
    const { auth } = usePage().props;
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [confirmModal, setConfirmModal] = useState({ open: false, proposalId: null, freelancerName: '' });
    const [proposalForm, setProposalForm] = useState({
        cover_message: '',
        budget: '',
        timeline: ''
    });

    useEffect(() => {
        if (!projectId) return;
        setLoading(true);
        window.axios.get(`/marketplace/api/projects/${projectId}`)
            .then(res => {
                setData(res.data);
                setLoading(false);
                if (res.data.project.budget_max) {
                    setProposalForm(prev => ({ ...prev, budget: res.data.project.budget_max }));
                }
            })
            .catch(() => setLoading(false));
    }, [projectId]);

    if (!projectId) return null;

    const project = data?.project;
    const user = project?.user;
    const isOwner = data?.is_owner;
    const hasApplied = data?.has_applied;
    const myProposal = data?.my_proposal;
    const proposals = data?.proposals || [];

    const skills = project?.skills_required
        ? (Array.isArray(project.skills_required) ? project.skills_required : (typeof project.skills_required === 'string' ? JSON.parse(project.skills_required || '[]') : []))
        : [];
    const deadline = project?.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }) : null;
    const canMessage = auth?.user?.usage_type === 'freelancer' && auth?.user?.id !== user?.id;

    const budgetDisplay = () => {
        if (!project) return '';
        if (project.budget_min && project.budget_max) return `$${Number(project.budget_min).toLocaleString()} – $${Number(project.budget_max).toLocaleString()}`;
        if (project.budget_min) return `$${Number(project.budget_min).toLocaleString()}+`;
        if (project.budget_max) return `Up to $${Number(project.budget_max).toLocaleString()}`;
        return 'Budget not set';
    };

    const handleMessage = () => {
        if (project && user) {
            router.post(route('chats.store'), {
                client_id: user.id,
                context: `Regarding project: ${project.title}`
            });
        }
    };

    const submitProposal = (e) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(route('marketplace.proposals.store', project.id), proposalForm, {
            onSuccess: () => {
                setSubmitting(false);
                // Refresh data
                window.axios.get(`/marketplace/api/projects/${projectId}`).then(res => setData(res.data));
            },
            onError: (errors) => {
                setSubmitting(false);
                if (errors && typeof errors === 'object') {
                    const msgs = Object.values(errors).flat();
                    if (msgs.length > 0) alert('Proposal Errors:\n\n' + msgs.join('\n'));
                } else {
                    alert('An error occurred while submitting your proposal. Please try again.');
                }
            },
            onFinish: () => setSubmitting(false)
        });
    };

    const handleSelectFreelancer = (proposal) => {
        setConfirmModal({
            open: true,
            proposalId: proposal.id,
            freelancerName: proposal.freelancer?.name || 'this freelancer'
        });
    };

    const confirmSelection = () => {
        if (!confirmModal.proposalId || submitting) return;
        setSubmitting(true);

        router.post(route('marketplace.proposals.accept', confirmModal.proposalId), {}, {
            preserveScroll: true,
            onSuccess: (page) => {
                setSubmitting(false);
                setConfirmModal({ open: false, proposalId: null, freelancerName: '' });

                // If backend sent a flash error, surface it so the user sees what went wrong
                const flash = page?.props?.flash;
                if (flash?.error) {
                    alert(flash.error);
                    return;
                }

                // Backend redirects to dashboard; force navigation in case Inertia doesn't follow it
                if (typeof route !== 'undefined') {
                    window.location.href = route('dashboard');
                } else {
                    window.location.href = '/dashboard';
                }
            },
            onError: (errors) => {
                setSubmitting(false);
                const message = errors?.message || 'Failed to accept proposal. Please try again.';
                alert(message);
            }
        });
    };

    return (
        <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />
            <div className="fixed inset-y-0 right-0 w-full max-w-xl bg-[#0B0F14]/95 backdrop-blur-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] z-50 flex flex-col animate-in slide-in-from-right duration-300 border-l border-white/5">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 bg-white/5">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                            <FileText className="h-5 w-5 text-indigo-400" />
                        </div>
                        <h2 className="text-xl font-bold text-white tracking-tight">Project Hub</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition-all active:scale-95">
                        <X className="h-6 w-6 text-white/40 hover:text-white" />
                    </button>
                </div>

                <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                    {loading ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-400" />
                            <p className="text-white/40 font-medium">Syncing project data...</p>
                        </div>
                    ) : !project ? (
                        <div className="flex-1 flex items-center justify-center text-white/40">Project not found</div>
                    ) : (
                        <Tabs defaultValue="details" className="flex-1 flex flex-col min-h-0 overflow-hidden">
                            <div className="px-6 bg-white/5 border-b border-white/5">
                                <TabsList className="bg-transparent border-none p-0 h-14 w-full justify-start gap-8">
                                    <TabsTrigger value="details" className="data-[state=active]:bg-transparent data-[state=active]:text-indigo-400 data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-indigo-500 rounded-none px-0 h-14 font-semibold text-white/40 hover:text-white/70 transition-all">Details</TabsTrigger>
                                    {isOwner && (
                                        <TabsTrigger value="applicants" className="data-[state=active]:bg-transparent data-[state=active]:text-indigo-400 data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-indigo-500 rounded-none px-0 h-14 font-semibold text-white/40 hover:text-white/70 transition-all">
                                            Applicants
                                            <span className="ml-2 bg-white/10 text-white/60 px-2 py-0.5 rounded-full text-[10px]">{proposals.length}</span>
                                        </TabsTrigger>
                                    )}
                                    {hasApplied && (
                                        <TabsTrigger value="my-proposal" className="data-[state=active]:bg-transparent data-[state=active]:text-indigo-400 data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-indigo-500 rounded-none px-0 h-14 font-semibold text-white/40 hover:text-white/70 transition-all">My Proposal</TabsTrigger>
                                    )}
                                </TabsList>
                            </div>

                            <TabsContent value="details" className="flex-1 overflow-y-auto p-0 m-0 min-h-0 custom-scrollbar">
                                <div className="p-6 space-y-8 pb-32">
                                    {/* Main Info */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full ${project.status === 'open' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : project.status === 'in_progress' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-white/5 text-white/30 border border-white/5'}`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${project.status === 'open' ? 'bg-emerald-400' : project.status === 'in_progress' ? 'bg-indigo-400' : 'bg-white/20'}`} />
                                                {project.status.replace('_', ' ')}
                                            </span>
                                            {project.status === 'in_progress' && project.workspace && (
                                                <a href={`/workspaces/${project.workspace.id}`} className="ml-auto flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-semibold">
                                                    Go to Workspace <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}
                                        </div>
                                        <h3 className="text-3xl font-extrabold text-white leading-tight">{project.title}</h3>
                                        <div className="prose prose-invert max-w-none">
                                            <p className="text-white/60 leading-relaxed text-lg whitespace-pre-wrap">{project.description}</p>
                                        </div>
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/5 rounded-2xl p-5 border border-white/5">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                                    <DollarSign className="h-4 w-4 text-emerald-400" />
                                                </div>
                                                <span className="text-xs font-bold text-white uppercase tracking-wider opacity-40">Budget</span>
                                            </div>
                                            <p className="text-xl font-bold text-white">{budgetDisplay()}</p>
                                            <p className="text-xs text-white/30 mt-1 capitalize">{project.budget_type} payment</p>
                                        </div>
                                        <div className="bg-white/5 rounded-2xl p-5 border border-white/5">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                                    <Calendar className="h-4 w-4 text-indigo-400" />
                                                </div>
                                                <span className="text-xs font-bold text-white uppercase tracking-wider opacity-40">Deadline</span>
                                            </div>
                                            <p className="text-xl font-bold text-white">{deadline || 'Flexible'}</p>
                                            <p className="text-xs text-white/30 mt-1 truncate">Posted {new Date(project.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    {/* Skills */}
                                    {skills.length > 0 && (
                                        <div className="space-y-4">
                                            <h4 className="text-sm font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                                                <span>Skills Required</span>
                                                <div className="h-px flex-1 bg-white/5" />
                                            </h4>
                                            <div className="flex flex-wrap gap-2.5">
                                                {skills.map((skill, i) => <SkillBadge key={i} skill={skill} className="px-4 py-2 text-sm bg-white/5 border-white/10 hover:bg-white/10 transition-colors" />)}
                                            </div>
                                        </div>
                                    )}

                                    {/* Client Box */}
                                    <div className="bg-gradient-to-br from-white/5 to-transparent rounded-2xl border border-white/5 p-6">
                                        <h4 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-4">Project Owner</h4>
                                        <div className="flex items-center gap-4">
                                            <UserProfileLink userId={user?.id}>
                                                <div className="h-16 w-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-white text-2xl font-black overflow-hidden border border-white/10 shadow-lg group-hover:scale-105 transition-transform">
                                                    {user?.avatar_url ? <img src={user.avatar_url} alt={user.name} className="h-full w-full object-cover" /> : user?.name?.charAt(0)?.toUpperCase()}
                                                </div>
                                            </UserProfileLink>
                                            <div className="flex-1">
                                                <UserProfileLink userId={user?.id}>
                                                    <h3 className="text-xl font-bold text-white hover:text-indigo-400 transition-colors mb-1">{user?.name}</h3>
                                                </UserProfileLink>
                                                <div className="flex items-center gap-3">
                                                    <p className="text-sm text-indigo-400 font-semibold">{project.client_name || 'Individual Client'}</p>
                                                    <div className="h-1 w-1 rounded-full bg-white/20" />
                                                    <p className="text-xs text-white/30">Member since {new Date(user?.created_at).getFullYear()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Freelancer Apply Section */}
                                    {auth?.user?.usage_type === 'freelancer' && project.status === 'open' && !isOwner && !hasApplied && (
                                        <div className="bg-indigo-600/10 rounded-2xl border border-indigo-500/20 p-6 space-y-6">
                                            <div>
                                                <h4 className="text-lg font-bold text-white mb-1">Submit a Proposal</h4>
                                                <p className="text-white/40 text-sm">Stand out by explaining why you're a great fit for this project.</p>
                                            </div>
                                            <form onSubmit={submitProposal} className="space-y-4">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-white/40 uppercase tracking-widest pl-1">Cover Message</label>
                                                    <textarea
                                                        required
                                                        value={proposalForm.cover_message}
                                                        onChange={e => setProposalForm(p => ({ ...p, cover_message: e.target.value }))}
                                                        className="w-full bg-black/40 border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all min-h-[120px] text-sm"
                                                        placeholder="Describe your approach, relevant experience..."
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-white/40 uppercase tracking-widest pl-1 text-emerald-400/60">Your Budget</label>
                                                        <div className="relative">
                                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/40" />
                                                            <input
                                                                type="number"
                                                                required
                                                                value={proposalForm.budget}
                                                                onChange={e => setProposalForm(p => ({ ...p, budget: e.target.value }))}
                                                                className="w-full bg-black/40 border-white/10 rounded-xl pl-9 pr-4 py-3 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm"
                                                                placeholder="Amount"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-white/40 uppercase tracking-widest pl-1 text-indigo-400/60">Timeline</label>
                                                        <div className="relative">
                                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-400/40" />
                                                            <input
                                                                type="text"
                                                                required
                                                                value={proposalForm.timeline}
                                                                onChange={e => setProposalForm(p => ({ ...p, timeline: e.target.value }))}
                                                                className="w-full bg-black/40 border-white/10 rounded-xl pl-9 pr-4 py-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                                                                placeholder="e.g. 2 weeks"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <Button
                                                    disabled={submitting}
                                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20"
                                                >
                                                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Apply for Project <Send className="ml-2 h-4 w-4" /></>}
                                                </Button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            <TabsContent value="applicants" className="flex-1 overflow-y-auto p-6 space-y-4 m-0 min-h-0 custom-scrollbar">
                                {proposals.length === 0 ? (
                                    <div className="h-64 flex flex-col items-center justify-center text-white/20 gap-3 border-2 border-dashed border-white/5 rounded-3xl">
                                        <Users className="h-12 w-12 opacity-20" />
                                        <p className="font-semibold">No applicants yet.</p>
                                    </div>
                                ) : (
                                    proposals.map((proposal) => (
                                        <div key={proposal.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 hover:border-indigo-500/30 transition-all group">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-center gap-4">
                                                    <UserProfileLink userId={proposal.freelancer_id}>
                                                        <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 overflow-hidden">
                                                            {proposal.freelancer?.avatar ? <img src={proposal.freelancer.avatar} className="h-full w-full object-cover" /> : proposal.freelancer?.name?.charAt(0)}
                                                        </div>
                                                    </UserProfileLink>
                                                    <div>
                                                        <UserProfileLink userId={proposal.freelancer_id}>
                                                            <h4 className="font-bold text-white hover:text-indigo-400 transition-colors">{proposal.freelancer?.name}</h4>
                                                        </UserProfileLink>
                                                        <p className="text-xs text-white/40">
                                                            {proposal.freelancer?.freelancer_profile?.title ||
                                                                proposal.freelancer?.freelancer_profile?.professional_role?.name ||
                                                                'Professional Freelancer'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-emerald-400">${Number(proposal.budget).toLocaleString()}</p>
                                                    <p className="text-[10px] text-white/30 uppercase font-bold">{proposal.timeline}</p>
                                                </div>
                                            </div>
                                            <div className="bg-black/20 rounded-xl p-4">
                                                <p className="text-sm text-white/60 line-clamp-3 italic">"{proposal.cover_message}"</p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        onClick={() => router.post(route('chats.store'), { freelancer_id: proposal.freelancer_id })}
                                                        variant="ghost"
                                                        className="h-9 rounded-xl hover:bg-white/10 text-white/60 hover:text-white group"
                                                    >
                                                        <MessageCircle className="h-4 w-4 mr-2" /> Discussion
                                                    </Button>
                                                </div>
                                                {project.status === 'open' && (
                                                    <Button
                                                        onClick={() => handleSelectFreelancer(proposal)}
                                                        className="h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold px-6 shadow-lg shadow-indigo-600/20"
                                                    >
                                                        Select Freelancer
                                                    </Button>
                                                )}
                                                {proposal.status === 'accepted' && (
                                                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                                        <CheckCircle className="h-3 w-3" /> Selected
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </TabsContent>

                            <TabsContent value="my-proposal" className="flex-1 overflow-y-auto p-6 m-0 min-h-0 custom-scrollbar">
                                {myProposal && (
                                    <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-3xl p-8 space-y-8">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-2xl font-black text-white">Your Proposal</h3>
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${myProposal.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                                myProposal.status === 'rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                                    'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                                                }`}>
                                                {myProposal.status}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Proposed Budget</p>
                                                <p className="text-2xl font-black text-emerald-400">${Number(myProposal.budget).toLocaleString()}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Proposed Timeline</p>
                                                <p className="text-2xl font-black text-white">{myProposal.timeline}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Cover Letter</p>
                                            <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
                                                <p className="text-white/70 leading-relaxed italic">"{myProposal.cover_message}"</p>
                                            </div>
                                        </div>

                                        {myProposal.status === 'accepted' && project.workspace && (
                                            <Button
                                                onClick={() => router.visit(`/workspaces/${project.workspace.id}`)}
                                                className="w-full h-14 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-black rounded-2xl shadow-xl shadow-indigo-600/30 text-lg group"
                                            >
                                                Go to Project Workspace <ExternalLink className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    )}
                </div>

                {/* Sticky Footer for quick actions */}
                {!loading && project && (
                    <div className="px-6 py-5 border-t border-white/10 bg-black/40 backdrop-blur-md">
                        <div className="flex items-center gap-4">
                            {!isOwner && canMessage && (
                                <button
                                    onClick={handleMessage}
                                    className="flex-1 h-12 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10 flex items-center justify-center gap-2 group"
                                >
                                    <MessageCircle className="h-5 w-5 text-indigo-400 group-hover:scale-110 transition-transform" /> Discussion
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className={`${!isOwner && canMessage ? 'px-8' : 'w-full'} h-12 rounded-2xl bg-white text-black font-black hover:bg-white/90 transition-all active:scale-95`}
                            >
                                {isOwner ? 'Close Dashboard' : 'Close Details'}
                            </button>
                        </div>
                    </div>
                )}
                {/* Confirmation Modal */}
                <RecruitConfirmationModal
                    isOpen={confirmModal.open}
                    onClose={() => setConfirmModal({ open: false, proposalId: null, freelancerName: '' })}
                    onConfirm={confirmSelection}
                    freelancerName={confirmModal.freelancerName}
                    projectTitle={project?.title}
                    submitting={submitting}
                />
            </div>
        </>
    );
}
