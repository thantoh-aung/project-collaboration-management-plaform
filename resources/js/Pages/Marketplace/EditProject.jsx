import { Head, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import MarketplaceLayout from '@/layouts/MarketplaceLayout';
import { Button } from '@/components/ui/button';
import { Plus, X, Briefcase, DollarSign, Calendar, Code } from 'lucide-react';
import { MultiCombobox } from '@/components/ui/Combobox';
import axios from 'axios';

export default function EditProject({ project }) {
    const [skillOptions, setSkillOptions] = useState([]);
    const [isSkillsLoading, setIsSkillsLoading] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        title: project.title || '', description: project.description || '',
        budget_min: project.budget_min || '', budget_max: project.budget_max || '',
        budget_type: project.budget_type || 'fixed', budget_currency: project.budget_currency || 'USD',
        deadline: project.deadline || '',
        skills: project.skills?.map(s => ({ id: s.id, name: s.name })) || [],
        country: project.country || 'United States', timezone: project.timezone || 'UTC-5',
    });

    useEffect(() => { window.axios.get('/sanctum/csrf-cookie'); }, []);

    const submit = (e) => {
        e.preventDefault();
        const errors = {};
        if (!data.title?.trim()) errors.title = 'Project title is required';
        else if (data.title.trim().length < 10) errors.title = 'Project title must be at least 10 characters';
        if (!data.description?.trim()) errors.description = 'Project description is required';
        else if (data.description.trim().length < 50) errors.description = 'Project description must be at least 50 characters';
        if (!data.skills?.length) errors.skills = 'At least one skill is required';
        if (!data.budget_min?.toString().trim()) errors.budget_min = 'Minimum budget is required';
        else if (parseFloat(data.budget_min) <= 0) errors.budget_min = 'Minimum budget must be greater than 0';
        if (!data.budget_max?.toString().trim()) errors.budget_max = 'Maximum budget is required';
        else if (parseFloat(data.budget_max) <= 0) errors.budget_max = 'Maximum budget must be greater than 0';
        if (data.budget_min && data.budget_max) { const mn = parseFloat(data.budget_min), mx = parseFloat(data.budget_max); if (mn >= mx) errors.budget_max = 'Max must be greater than min'; }
        if (!data.budget_type?.trim()) errors.budget_type = 'Budget type is required';
        if (!data.deadline?.toString().trim()) errors.deadline = 'Deadline is required';
        if (Object.keys(errors).length > 0) { alert('Please fill in all required fields:\n\n' + Object.entries(errors).map(([, m]) => `• ${m}`).join('\n')); return; }
        put(route('marketplace.projects.update', project.id), {
            onError: (errors) => { if (errors && typeof errors === 'object') { const msgs = Object.values(errors).flat(); if (msgs.length > 0) alert('Errors:\n\n' + msgs.join('\n')); } },
        });
    };

    const addSkill = (s) => { if (s && !data.skills.find(sk => sk.id === s.id)) setData('skills', [...data.skills, s]); };
    const removeSkill = (i) => setData('skills', data.skills.filter((_, idx) => idx !== i));

    // Glass tokens
    const glassCard = 'bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6';
    const glassInput = 'w-full h-11 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 px-3 text-sm focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 outline-none transition-all';

    return (
        <MarketplaceLayout>
            <Head title="Edit Project" />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                            <Briefcase className="h-5 w-5 text-emerald-400" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Edit Project</h1>
                    </div>
                    <p className="text-sm text-white/30">Update your project details to attract the right freelancers</p>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    {/* Title */}
                    <div className={glassCard}>
                        <label className="text-xs font-bold text-white/40 uppercase tracking-wider block mb-2">Project Title *</label>
                        <input value={data.title} onChange={(e) => setData('title', e.target.value)} placeholder="e.g., Build a modern e-commerce website" className={glassInput} />
                        {errors.title && <p className="text-red-400 text-xs mt-1.5">{errors.title}</p>}
                    </div>

                    {/* Description */}
                    <div className={glassCard}>
                        <label className="text-xs font-bold text-white/40 uppercase tracking-wider block mb-2">Description *</label>
                        <textarea value={data.description} onChange={(e) => setData('description', e.target.value)} placeholder="Describe your project requirements in detail..."
                            className="w-full min-h-[150px] rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 p-3 text-sm resize-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 outline-none transition-all" />
                        {errors.description && <p className="text-red-400 text-xs mt-1.5">{errors.description}</p>}
                    </div>

                    {/* Budget */}
                    <div className={glassCard}>
                        <div className="flex items-center gap-2 mb-4">
                            <DollarSign className="h-4 w-4 text-emerald-400" />
                            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Budget *</label>
                        </div>
                        <div className="mb-4">
                            <label className="text-[10px] text-white/20 mb-2 block uppercase tracking-wider font-bold">Budget Type</label>
                            <div className="flex gap-2">
                                {['fixed', 'hourly', 'milestone'].map((type) => (
                                    <button key={type} type="button" onClick={() => setData('budget_type', type)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${data.budget_type === type
                                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                                            : 'bg-white/[0.02] text-white/30 border-white/[0.06] hover:bg-white/[0.05]'
                                            }`}>
                                        {type === 'fixed' ? 'Fixed Price' : type === 'hourly' ? 'Hourly' : 'Milestone'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] text-white/20 block mb-1.5 uppercase tracking-wider font-bold">Min Budget ($) *</label>
                                <input type="number" value={data.budget_min} onChange={(e) => setData('budget_min', e.target.value)} placeholder="1000" className={glassInput} />
                            </div>
                            <div>
                                <label className="text-[10px] text-white/20 block mb-1.5 uppercase tracking-wider font-bold">Max Budget ($) *</label>
                                <input type="number" value={data.budget_max} onChange={(e) => setData('budget_max', e.target.value)} placeholder="5000" className={glassInput} />
                            </div>
                        </div>
                        {errors.budget_min && <p className="text-red-400 text-xs mt-1.5">{errors.budget_min}</p>}
                        {errors.budget_max && <p className="text-red-400 text-xs mt-1.5">{errors.budget_max}</p>}
                    </div>

                    {/* Deadline */}
                    <div className={glassCard}>
                        <div className="flex items-center gap-2 mb-4">
                            <Calendar className="h-4 w-4 text-indigo-400" />
                            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Deadline *</label>
                        </div>
                        <select value={data.deadline} onChange={(e) => setData('deadline', e.target.value)}
                            className="max-w-xs h-11 rounded-xl bg-white/5 border border-white/10 text-white px-3 text-sm focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all appearance-none cursor-pointer">
                            <option value="" className="bg-[#0f172a] text-white/40">Select deadline...</option>
                            <option value="flexible" className="bg-[#0f172a] text-white">Flexible</option>
                            <option value="1_week" className="bg-[#0f172a] text-white">Within 1 week</option>
                            <option value="2_weeks" className="bg-[#0f172a] text-white">Within 2 weeks</option>
                            <option value="1_month" className="bg-[#0f172a] text-white">Within 1 month</option>
                            <option value="3_months" className="bg-[#0f172a] text-white">Within 3 months</option>
                            <option value="6_months" className="bg-[#0f172a] text-white">Within 6 months</option>
                        </select>
                        {errors.deadline && <p className="text-red-400 text-xs mt-1.5">{errors.deadline}</p>}
                    </div>

                    {/* Skills Required */}
                    <div className={glassCard}>
                        <MultiCombobox
                            label="Skills Required *"
                            selectedItems={data.skills}
                            onAdd={addSkill}
                            onRemove={removeSkill}
                            onSearch={(q) => {
                                if (!q || q.length < 2) { setSkillOptions([]); return; }
                                setIsSkillsLoading(true);
                                axios.get(`/api/skills?q=${q}`).then(resp => setSkillOptions(resp.data)).finally(() => setIsSkillsLoading(false));
                            }}
                            options={skillOptions}
                            isLoading={isSkillsLoading}
                            placeholder="Search skills (e.g. React, Laravel)..."
                        />

                        {errors.skills && <p className="text-red-400 text-xs mt-1.5">{errors.skills}</p>}
                    </div>

                    {/* Submit */}
                    <div className="flex items-center justify-end gap-3 pt-5 border-t border-white/[0.06]">
                        <Button type="button" onClick={() => window.history.back()}
                            className="rounded-xl bg-white/5 border border-white/10 text-white/40 hover:bg-white/10 hover:text-white text-xs font-bold transition-all">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}
                            className="h-11 px-8 rounded-xl bg-emerald-600/80 backdrop-blur-xl border border-emerald-500/30 hover:bg-emerald-500/80 text-white font-bold hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all">
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                                    Updating...
                                </span>
                            ) : 'Update Project'}
                        </Button>
                    </div>
                </form>
            </div>
        </MarketplaceLayout>
    );
}
