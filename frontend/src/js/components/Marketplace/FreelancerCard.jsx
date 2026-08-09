import { MapPin, Github, Linkedin, Globe } from 'lucide-react';
import SkillBadge from './SkillBadge';
import RatingStars from './RatingStars';
import UserProfileLink from '../UserProfileLink';

const availabilityMap = {
    available: { label: 'Available', color: 'bg-emerald-400', text: 'text-emerald-400', bg: 'bg-emerald-500/15' },
    limited: { label: 'Limited', color: 'bg-amber-400', text: 'text-amber-400', bg: 'bg-amber-500/15' },
    unavailable: { label: 'Unavailable', color: 'bg-red-400', text: 'text-red-400', bg: 'bg-red-500/15' },
};

export default function FreelancerCard({ profile, onClick }) {
    const user = profile.user;
    const avail = availabilityMap[profile.availability] || availabilityMap.available;

    // Robustly handle skills data (array, JSON string, or null)
    let skills = [];
    try {
        if (Array.isArray(profile.skills)) {
            skills = profile.skills;
        } else if (typeof profile.skills === 'string') {
            const parsed = JSON.parse(profile.skills);
            skills = Array.isArray(parsed) ? parsed : [];
        }
    } catch (e) {
        console.warn('Failed to parse skills for profile:', profile.id, e);
        skills = [];
    }

    const avatarSrc = profile.avatar_url;

    return (
        <div
            onClick={() => onClick && onClick(profile)}
            className="block bg-white/5 backdrop-blur-md rounded-xl border border-white/10 hover:border-indigo-500/30 hover:shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:-translate-y-1 transition-all duration-300 overflow-hidden group cursor-pointer"
        >
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start gap-3.5 mb-3">
                    <UserProfileLink userId={user?.id} onClick={(e) => e.stopPropagation()}>
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0 overflow-hidden border border-white/10 shadow-[0_0_12px_rgba(99,102,241,0.3)]">
                            {avatarSrc ? (
                                <img src={avatarSrc} alt={user?.name} className="h-12 w-12 rounded-full object-cover" />
                            ) : (
                                user?.name?.charAt(0)?.toUpperCase() || 'F'
                            )}
                        </div>
                    </UserProfileLink>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">{user?.name}</h3>
                        <p className="text-sm text-white/60 truncate">
                            {typeof profile.title === 'string' ? profile.title : (profile.professional_role?.name || 'Freelancer')}
                        </p>
                    </div>
                </div>

                {/* Rating + Stats */}
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <RatingStars rating={profile.avg_rating} />
                        <span className="text-xs text-white/40 font-medium border-l border-white/10 pl-2">
                            {profile.total_projects || 0} Projects
                        </span>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${avail.bg} ${avail.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${avail.color}`} />
                        {avail.label}
                    </span>
                </div>

                <div className="flex items-center gap-2 mb-3 text-[10px] text-white/40 uppercase tracking-wider font-semibold">
                    <span className="flex items-center gap-1 px-1.5 py-0.5 bg-white/5 rounded border border-white/10">
                        {profile.workspaces_count || 0} Collaborations
                    </span>
                </div>

                {/* Bio */}
                {profile.bio && (
                    <p className="text-sm text-white/50 line-clamp-2 mb-3">{profile.bio}</p>
                )}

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

                {/* Social Links */}
                {(profile.github_link || profile.linkedin_link || profile.website_link) && (
                    <div className="flex items-center gap-2 mb-3">
                        {profile.github_link && <Github className="h-3.5 w-3.5 text-white/40" />}
                        {profile.linkedin_link && <Linkedin className="h-3.5 w-3.5 text-white/40" />}
                        {profile.website_link && <Globe className="h-3.5 w-3.5 text-white/40" />}
                    </div>
                )}

                {/* Footer: Rate + Location */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    {(profile.rate_min || profile.rate_max) ? (
                        <span className="text-sm font-semibold text-white">
                            ${profile.rate_min}{profile.rate_max ? `–$${profile.rate_max}` : '+'}<span className="text-xs font-normal text-white/40">/hr</span>
                        </span>
                    ) : (
                        <span className="text-xs text-white/40">Rate not set</span>
                    )}
                    {profile.country && (
                        <span className="flex items-center gap-1 text-xs text-white/50">
                            <MapPin className="h-3 w-3" />{profile.country}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
