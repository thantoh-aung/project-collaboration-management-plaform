export default function SkillBadge({ skill }) {
    const label = typeof skill === 'object' ? skill.name : skill;
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/20">
            {label}
        </span>
    );
}
