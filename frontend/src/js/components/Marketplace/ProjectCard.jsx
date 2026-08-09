import { Calendar, DollarSign, MapPin, Clock, Edit, Trash2, MoreHorizontal } from 'lucide-react';
import SkillBadge from './SkillBadge';
import { usePage, router } from '@inertiajs/react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import UserProfileLink from '../UserProfileLink';

const budgetTypeMap = {
    fixed: 'Fixed Price',
    hourly: 'Hourly',
    milestone: 'Milestone',
};

export default function ProjectCard({ project, onClick }) {
    const { auth } = usePage().props;
    const user = project.user;
    const isOwner = auth?.user?.id === project.user_id;

    const skills = Array.isArray(project.skills_required)
        ? project.skills_required
        : (typeof project.skills_required === 'string' ? JSON.parse(project.skills_required || '[]') : []);
    const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null;

    const handleEdit = (e) => {
        e.stopPropagation();
        window.location.href = `/marketplace/projects/${project.id}/edit`;
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            router.delete(`/marketplace/projects/${project.id}`, {
                onError: (errors) => {
                    if (errors.permission) alert('You don\'t have permission to delete this project.');
                    else if (errors.not_found) alert('Project not found or has already been deleted.');
                    else alert('Error deleting project. Please try again.');
                },
                preserveState: false,
                preserveScroll: false,
            });
        }
    };

    const budgetDisplay = () => {
        if (project.budget_min && project.budget_max) {
            return `$${Number(project.budget_min).toLocaleString()}–$${Number(project.budget_max).toLocaleString()}`;
        }
        if (project.budget_min) return `$${Number(project.budget_min).toLocaleString()}+`;
        if (project.budget_max) return `Up to $${Number(project.budget_max).toLocaleString()}`;
        return 'Budget not set';
    };

    return (
        <div
            onClick={() => onClick && onClick(project)}
            className="block bg-white/5 backdrop-blur-md rounded-xl border border-white/10 hover:border-emerald-500/30 hover:shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer group"
        >
            <div className="p-5">
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${project.status === 'open' ? 'bg-emerald-500/15 text-emerald-400' :
                        project.status === 'in_progress' ? 'bg-blue-500/15 text-blue-400' :
                            'bg-white/10 text-white/50'
                        }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${project.status === 'open' ? 'bg-emerald-400' :
                            project.status === 'in_progress' ? 'bg-blue-400' :
                                'bg-white/40'
                            }`} />
                        {project.status === 'open' ? 'Open' : project.status === 'in_progress' ? 'In Progress' : 'Closed'}
                    </span>
                    {project.has_applied && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 ml-2">
                            Applied
                        </span>
                    )}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-white/50">{budgetTypeMap[project.budget_type] || 'Fixed Price'}</span>
                        {isOwner && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 text-white/40 hover:text-white hover:bg-white/5"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <MoreHorizontal className="h-3 w-3" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-32">
                                    <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
                                        <Edit className="h-3 w-3 mr-2" />
                                        Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleDelete} className="cursor-pointer text-red-400">
                                        <Trash2 className="h-3 w-3 mr-2" />
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h3 className="font-semibold text-white mb-1.5 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                    {project.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-white/50 line-clamp-2 mb-3">{project.description}</p>

                {/* Skills */}
                {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                        {skills.slice(0, 4).map((skill, i) => (
                            <SkillBadge key={i} skill={skill} />
                        ))}
                        {skills.length > 4 && (
                            <span className="text-xs text-white/40 self-center">+{skills.length - 4}</span>
                        )}
                    </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <span className="text-sm font-semibold text-white">
                        <DollarSign className="h-3.5 w-3.5 inline -mt-0.5 text-emerald-400" />
                        {budgetDisplay()}
                    </span>
                    {deadline && (
                        <span className="flex items-center gap-1 text-xs text-white/50">
                            <Calendar className="h-3 w-3" />{deadline}
                        </span>
                    )}
                </div>

                {/* Client Info */}
                <UserProfileLink userId={project.user_id || user?.id} onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0 overflow-hidden shadow-sm hover:opacity-90 transition-opacity">
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt={user.name} className="h-6 w-6 rounded-full object-cover" />
                            ) : (
                                user?.name?.charAt(0)?.toUpperCase() || 'C'
                            )}
                        </div>
                        <span className="text-xs text-white/50 truncate hover:text-indigo-400 transition-colors">{user?.name || 'Client'}</span>
                    </div>
                </UserProfileLink>
            </div>
        </div>
    );
}
