import { Head, useForm, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { Button } from '@/components/ui/button';
import { Save, Eye, EyeOff, Plus, X, Globe, Trash2, Camera, Github, Linkedin, FileText, Upload, Briefcase, DollarSign, Calendar, Code, MapPin, Check, ExternalLink, User } from 'lucide-react';
import CountryTimezoneSelector from '@/components/Forms/CountryTimezoneSelector';
import Combobox, { MultiCombobox } from '@/components/ui/Combobox';
import axios from 'axios';

export default function MyProfile({ profile }) {
    const isPublished = profile?.status === 'published';
    const [newSkill, setNewSkill] = useState('');
    const [avatarPreview, setAvatarPreview] = useState(profile?.avatar || null);
    const [cvFileName, setCvFileName] = useState(null);
    const fileInputRef = useRef(null);
    const cvInputRef = useRef(null);

    useEffect(() => {
        const refreshCSRFToken = async () => {
            if (typeof window !== 'undefined' && window.axios) {
                try { await window.axios.get('/sanctum/csrf-cookie'); } catch (e) { }
            }
        };
        refreshCSRFToken();
        const interval = setInterval(refreshCSRFToken, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const [roleOptions, setRoleOptions] = useState([]);
    const [skillOptions, setSkillOptions] = useState([]);
    const [isLoadingRoles, setIsLoadingRoles] = useState(false);
    const [isLoadingSkills, setIsLoadingSkills] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        professional_role_id: profile.professional_role_id || '',
        professional_role: profile.professional_role ? { id: profile.professional_role.id, name: profile.professional_role.name } : null,
        bio: profile.bio || '',
        skills: profile.skills?.map(s => ({ id: s.id, name: s.name })) || [],
        portfolio_links: profile.portfolio_links || [],
        github_link: profile.github_link || '',
        linkedin_link: profile.linkedin_link || '',
        website_link: profile.website_link || '',
        rate_min: profile.rate_min || '',
        rate_max: profile.rate_max || '',
        rate_currency: profile.rate_currency || 'USD',
        availability: profile.availability || 'available',
        country: profile.country || '',
        timezone: profile.timezone || '',
        avatar: null,
        cv: null,
    });

    const isValidUrl = (url) => { try { new URL(url); return true; } catch { return false; } };

    const submit = async (e) => {
        e.preventDefault();
        try { await window.axios.get('/sanctum/csrf-cookie'); } catch { }
        const ve = {};
        if (!data.professional_role_id) ve.professional_role_id = 'Professional role is required';
        if (!data.bio?.trim()) ve.bio = 'Bio is required';
        else if (data.bio.trim().length < 50) ve.bio = 'Bio must be at least 50 characters';
        if (!data.skills?.length) ve.skills = 'At least one skill is required';
        if (!data.country?.trim()) ve.country = 'Country is required';
        if (!data.timezone?.trim()) ve.timezone = 'Timezone is required';
        if (!data.availability?.trim()) ve.availability = 'Availability status is required';
        if (data.rate_min !== '' && data.rate_min != null) { if (isNaN(parseFloat(data.rate_min)) || parseFloat(data.rate_min) < 0) ve.rate_min = 'Min rate must be 0+'; }
        if (data.rate_max !== '' && data.rate_max != null) { if (isNaN(parseFloat(data.rate_max)) || parseFloat(data.rate_max) < 0) ve.rate_max = 'Max rate must be 0+'; }
        if (data.rate_min && data.rate_max && parseFloat(data.rate_min) >= parseFloat(data.rate_max)) ve.rate_max = 'Max rate must exceed min';
        if (!data.github_link?.trim()) ve.github_link = 'GitHub profile is required';
        else if (!isValidUrl(data.github_link)) ve.github_link = 'Invalid GitHub URL';
        if (!data.linkedin_link?.trim()) ve.linkedin_link = 'LinkedIn profile is required';
        else if (!isValidUrl(data.linkedin_link)) ve.linkedin_link = 'Invalid LinkedIn URL';
        if (data.website_link?.trim() && !isValidUrl(data.website_link)) ve.website_link = 'Invalid website URL';
        if (Object.keys(ve).length > 0) { alert('Fix errors:\n' + Object.values(ve).map(m => `• ${m}`).join('\n')); return; }

        // Prepare simplified data for the backend
        const finalData = { ...data };
        finalData.skills = data.skills.map(s => s.id);
        finalData.portfolio_links = JSON.stringify(data.portfolio_links); // Stringify for FormData

        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onError: async (errors) => {
                if (errors?.message?.includes('419') || errors?.error?.includes('419')) {
                    try { await window.axios.get('/sanctum/csrf-cookie'); setTimeout(() => post(route('profile.update'), { forceFormData: true }), 1000); } catch { alert('Session expired. Please refresh.'); }
                    return;
                }
                if (errors.error) alert(errors.error);
            },
        });
    };

    const handleAvatarChange = (e) => { const f = e.target.files[0]; if (f) { setData('avatar', f); setAvatarPreview(URL.createObjectURL(f)); } };
    const handleCvChange = (e) => { const f = e.target.files[0]; if (f) { setData('cv', f); setCvFileName(f.name); } };
    const addSkill = (skill) => {
        if (skill && !data.skills.find(s => s.id === skill.id)) {
            setData('skills', [...data.skills, skill]);
        }
    };
    const removeSkill = (index) => setData('skills', data.skills.filter((_, i) => i !== index));
    const addPortfolioLink = () => setData('portfolio_links', [...data.portfolio_links, { title: '', url: '' }]);
    const updatePortfolioLink = (i, f, v) => { const u = [...data.portfolio_links]; u[i] = { ...u[i], [f]: v }; setData('portfolio_links', u); };
    const removePortfolioLink = (i) => setData('portfolio_links', data.portfolio_links.filter((_, idx) => idx !== i));
    const togglePublish = () => { if (isPublished) router.post(route('profile.unpublish')); else router.post(route('profile.publish')); };

    // Glass tokens
    const glassCard = 'bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6';
    const glassInput = 'w-full h-11 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 px-3 text-sm focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all';
    const glassLabel = 'text-xs font-bold text-white/40 uppercase tracking-wider';
    const glassSubLabel = 'text-[10px] text-white/20 uppercase tracking-wider font-bold';

    return (
        <MarketplaceLayout>
            <Head title="My Freelancer Profile" />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white">My Freelancer Profile</h1>
                        <p className="text-sm text-white/30 mt-1">{isPublished ? 'Your profile is live on marketplace.' : 'Your profile is in draft mode.'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center text-[10px] font-bold px-3 py-1 rounded-full border ${isPublished ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' : 'bg-white/[0.04] text-white/30 border-white/[0.08]'}`}>
                            {isPublished ? 'Published' : 'Draft'}
                        </span>
                        <Button onClick={togglePublish} className="rounded-xl bg-white/5 border border-white/10 text-white/40 hover:bg-white/10 hover:text-white text-xs font-bold transition-all">
                            {isPublished ? <><EyeOff className="h-3.5 w-3.5 mr-1.5" />Unpublish</> : <><Eye className="h-3.5 w-3.5 mr-1.5" />Publish</>}
                        </Button>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    {/* Avatar */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>Profile Photo</h2>
                        <div className="flex items-center gap-5">
                            <div className="relative group">
                                <div className="h-20 w-20 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-2xl overflow-hidden shadow-[0_0_15px_rgba(99,102,241,0.15)]">
                                    {avatarPreview ? <img src={avatarPreview} alt="Profile" className="h-20 w-20 rounded-full object-cover" /> : profile?.user?.name?.charAt(0)?.toUpperCase() || 'F'}
                                </div>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="h-5 w-5 text-white" /></button>
                                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" onChange={handleAvatarChange} className="hidden" />
                            </div>
                            <div>
                                <Button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-xl bg-white/5 border border-white/10 text-white/40 hover:bg-white/10 hover:text-white text-xs font-bold transition-all">
                                    <Camera className="h-3.5 w-3.5 mr-1.5" /> Upload Photo
                                </Button>
                                <p className="text-[10px] text-white/20 mt-1.5">JPG, PNG or WebP. Max 2MB.</p>
                                {errors.avatar && <p className="text-red-400 text-xs mt-1">{errors.avatar}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Basic Info */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>Basic Info</h2>
                        <div className="space-y-4">
                            {/* Professional Role */}
                            <div>
                                <label className={`${glassSubLabel} flex items-center gap-1.5`}><Briefcase className="h-3.5 w-3.5 text-white/30" /> Professional Role *</label>
                                <Combobox
                                    selectedItem={data.professional_role}
                                    onSelect={(role) => {
                                        setData(prev => ({
                                            ...prev,
                                            professional_role: role,
                                            professional_role_id: role?.id || ''
                                        }));
                                    }}
                                    onSearch={(q) => {
                                        if (!q || q.length < 2) { setRoleOptions([]); return; }
                                        setIsLoadingRoles(true);
                                        axios.get(`/api/professional-roles?q=${q}`).then(resp => setRoleOptions(resp.data)).finally(() => setIsLoadingRoles(false));
                                    }}
                                    options={roleOptions}
                                    isLoading={isLoadingRoles}
                                    placeholder="Search your professional title..."
                                    className="mt-1.5 bg-white/5 border-white/10"
                                />
                                {errors.professional_role_id && <p className="text-red-400 text-xs mt-1">{errors.professional_role_id}</p>}
                            </div>
                            <div>
                                <label className={glassSubLabel}>Bio *</label>
                                <textarea value={data.bio} onChange={(e) => setData('bio', e.target.value)} placeholder="Tell clients about yourself... (min 50 chars)" rows={5}
                                    className="mt-1.5 w-full rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 p-3 text-sm resize-none focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all" />
                                {errors.bio && <p className="text-red-400 text-xs mt-1">{errors.bio}</p>}
                                <p className="text-[10px] text-white/20 mt-1">{data.bio?.length || 0} / 50 minimum</p>
                            </div>
                            <CountryTimezoneSelector value={{ country: data.country, timezone: data.timezone }} onChange={(v) => { setData('country', v.country); setData('timezone', v.timezone); }} disabled={processing} />
                        </div>
                    </div>

                    {/* Skills */}
                    <div className={glassCard}>
                        <div className="flex items-center gap-2 mb-3">
                            <Code className="h-4 w-4 text-indigo-400" />
                            <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Skills *</label>
                        </div>
                        <MultiCombobox
                            selectedItems={data.skills}
                            onAdd={addSkill}
                            onRemove={removeSkill}
                            onSearch={(q) => {
                                if (!q || q.length < 2) { setSkillOptions([]); return; }
                                setIsLoadingSkills(true);
                                axios.get(`/api/skills?q=${q}`).then(resp => setSkillOptions(resp.data)).finally(() => setIsLoadingSkills(false));
                            }}
                            options={skillOptions}
                            isLoading={isLoadingSkills}
                            placeholder="Search skills..."
                            className="bg-white/5 border-white/10"
                        />
                        {errors.skills && <p className="text-red-400 text-xs mt-1">{errors.skills}</p>}
                    </div>

                    {/* Rate & Availability */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>Rate & Availability</h2>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div>
                                <label className={glassSubLabel}>Min Rate ($/hr)</label>
                                <input type="number" value={data.rate_min} onChange={(e) => setData('rate_min', e.target.value)} placeholder="25" className={`mt-1.5 ${glassInput}`} />
                            </div>
                            <div>
                                <label className={glassSubLabel}>Max Rate ($/hr)</label>
                                <input type="number" value={data.rate_max} onChange={(e) => setData('rate_max', e.target.value)} placeholder="100" className={`mt-1.5 ${glassInput}`} />
                            </div>
                            <div>
                                <label className={glassSubLabel}>Currency</label>
                                <select value={data.rate_currency} onChange={(e) => setData('rate_currency', e.target.value)}
                                    className={`mt-1.5 ${glassInput} cursor-pointer appearance-none`}>
                                    <option value="USD" className="bg-[#0f172a] text-white">USD</option>
                                    <option value="EUR" className="bg-[#0f172a] text-white">EUR</option>
                                    <option value="MMK" className="bg-[#0f172a] text-white">MMK</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className={glassSubLabel}>Availability *</label>
                            <select value={data.availability} onChange={(e) => setData('availability', e.target.value)}
                                className={`mt-1.5 ${glassInput} cursor-pointer appearance-none`}>
                                <option value="available" className="bg-[#0f172a] text-white">Available</option>
                                <option value="limited" className="bg-[#0f172a] text-white">Limited</option>
                                <option value="unavailable" className="bg-[#0f172a] text-white">Unavailable</option>
                            </select>
                        </div>
                    </div>

                    {/* Portfolio */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>Portfolio Links <span className="text-white/15 font-normal normal-case">(Optional)</span></h2>
                        <div className="space-y-3 mb-3">
                            {data.portfolio_links.map((link, i) => (
                                <div key={i} className="flex items-center gap-2">
                                    <Globe className="h-4 w-4 text-white/20 flex-shrink-0" />
                                    <input value={link.title} onChange={(e) => updatePortfolioLink(i, 'title', e.target.value)} placeholder="Title" className={`h-9 ${glassInput} flex-1`} />
                                    <input value={link.url} onChange={(e) => updatePortfolioLink(i, 'url', e.target.value)} placeholder="https://..." className={`h-9 ${glassInput} flex-[2]`} />
                                    <button type="button" onClick={() => removePortfolioLink(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors"><Trash2 className="h-4 w-4" /></button>
                                </div>
                            ))}
                        </div>
                        <Button type="button" onClick={addPortfolioLink} className="rounded-xl bg-white/5 border border-white/10 text-white/40 hover:bg-white/10 hover:text-white text-xs font-bold transition-all">
                            <Plus className="h-3.5 w-3.5 mr-1" />Add Link
                        </Button>
                    </div>

                    {/* Social */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>Social Links</h2>
                        <div className="space-y-4">
                            <div>
                                <label className={`${glassSubLabel} flex items-center gap-1.5`}><Github className="h-3.5 w-3.5 text-white/30" /> GitHub *</label>
                                <input value={data.github_link} onChange={(e) => setData('github_link', e.target.value)} placeholder="https://github.com/username" className={`mt-1.5 ${glassInput}`} />
                                {errors.github_link && <p className="text-red-400 text-xs mt-1">{errors.github_link}</p>}
                            </div>
                            <div>
                                <label className={`${glassSubLabel} flex items-center gap-1.5`}><Linkedin className="h-3.5 w-3.5 text-white/30" /> LinkedIn *</label>
                                <input value={data.linkedin_link} onChange={(e) => setData('linkedin_link', e.target.value)} placeholder="https://linkedin.com/in/username" className={`mt-1.5 ${glassInput}`} />
                                {errors.linkedin_link && <p className="text-red-400 text-xs mt-1">{errors.linkedin_link}</p>}
                            </div>
                            <div>
                                <label className={`${glassSubLabel} flex items-center gap-1.5`}><Globe className="h-3.5 w-3.5 text-white/30" /> Portfolio Website <span className="text-white/15 font-normal normal-case">(Optional)</span></label>
                                <input value={data.website_link} onChange={(e) => setData('website_link', e.target.value)} placeholder="https://myportfolio.com" className={`mt-1.5 ${glassInput}`} />
                                {errors.website_link && <p className="text-red-400 text-xs mt-1">{errors.website_link}</p>}
                            </div>
                        </div>
                    </div>

                    {/* CV Upload */}
                    <div className={glassCard}>
                        <h2 className={`${glassLabel} mb-4`}>
                            <span className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-indigo-400" /> Resume / CV
                            </span>
                        </h2>

                        {/* Show existing CV */}
                        {profile?.cv_path && !cvFileName && (
                            <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                                <FileText className="h-5 w-5 text-indigo-400" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-white/50 truncate">Current CV uploaded</p>
                                </div>
                                <a href={profile.cv_path} target="_blank" rel="noopener noreferrer"
                                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-wider transition-colors">
                                    View
                                </a>
                            </div>
                        )}

                        {/* New CV selected */}
                        {cvFileName && (
                            <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <FileText className="h-5 w-5 text-emerald-400" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-emerald-300 font-bold truncate">{cvFileName}</p>
                                    <p className="text-[10px] text-emerald-400/50">Ready to upload on save</p>
                                </div>
                                <button type="button" onClick={() => { setCvFileName(null); setData('cv', null); }} className="text-white/20 hover:text-red-400 transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}

                        <div className="flex items-center gap-3">
                            <Button type="button" onClick={() => cvInputRef.current?.click()}
                                className="rounded-xl bg-white/5 border border-white/10 text-white/40 hover:bg-white/10 hover:text-white text-xs font-bold transition-all">
                                <Upload className="h-3.5 w-3.5 mr-1.5" /> {profile?.cv_path ? 'Replace CV' : 'Upload CV'}
                            </Button>
                            <p className="text-[10px] text-white/20">PDF, DOC or DOCX. Max 5MB.</p>
                        </div>
                        <input ref={cvInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleCvChange} className="hidden" />
                        {errors.cv && <p className="text-red-400 text-xs mt-1">{errors.cv}</p>}
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end pt-4 border-t border-white/[0.06]">
                        <Button type="submit" disabled={processing}
                            className="h-11 px-8 rounded-xl bg-indigo-600/80 backdrop-blur-xl border border-indigo-500/30 hover:bg-indigo-500/80 text-white font-bold hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all">
                            <Save className="h-4 w-4 mr-2" />{processing ? 'Saving...' : 'Save Profile'}
                        </Button>
                    </div>
                </form>
            </div>
        </MarketplaceLayout>
    );
}
