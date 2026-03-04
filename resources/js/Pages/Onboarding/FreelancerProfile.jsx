import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Code, ArrowRight, Plus, X, Sparkles, Github, Linkedin, Globe, Camera, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import CountryTimezoneSelector from '@/components/Forms/CountryTimezoneSelector';
import Combobox, { MultiCombobox } from '@/components/ui/Combobox';
import axios from 'axios';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

export default function FreelancerProfileOnboarding({ profile }) {
    const [avatarPreview, setAvatarPreview] = useState(profile?.avatar || null);
    const fileInputRef = useRef(null);
    const storageKey = profile?.user?.id ? `freelancer_onboarding_data_user_${profile.user.id}` : 'freelancer_onboarding_data';

    // Autocomplete states
    const [roleOptions, setRoleOptions] = useState([]);
    const [isRolesLoading, setIsRolesLoading] = useState(false);
    const [skillOptions, setSkillOptions] = useState([]);
    const [isSkillsLoading, setIsSkillsLoading] = useState(false);

    const { data, setData, post, processing, errors, reset, transform } = useForm({
        professional_role_id: profile?.professional_role_id || '', bio: profile?.bio || '', skills: Array.isArray(profile?.skills) ? profile?.skills : [],
        rate_min: profile?.rate_min || '', rate_max: profile?.rate_max || '',
        rate_currency: profile?.rate_currency || 'USD', availability: profile?.availability || 'available',
        country: profile?.country || '', timezone: profile?.timezone || '',
        portfolio_links: profile?.portfolio_links || [],
        github_link: profile?.github_link || '', linkedin_link: profile?.linkedin_link || '',
        website_link: profile?.website_link || '', avatar: null, cv: null,
    });

    const [cvFileName, setCvFileName] = useState('');
    const cvInputRef = useRef(null);

    useEffect(() => {
        if (typeof window !== 'undefined') localStorage.removeItem('freelancer_onboarding_data');
        const savedData = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                Object.keys(parsed).forEach(key => { if (key !== 'avatar') setData(key, parsed[key]); });
                setAvatarPreview(parsed.avatarPreview || null);
            } catch (error) { console.warn('Failed to load saved form data:', error); }
        }
    }, [storageKey]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const dataToSave = { ...data, avatarPreview };
        localStorage.setItem(storageKey, JSON.stringify(dataToSave));
    }, [data, avatarPreview, storageKey]);

    const handleAvatarChange = (e) => { const file = e.target.files[0]; if (file) { setData('avatar', file); setAvatarPreview(URL.createObjectURL(file)); } };
    const handleCvChange = (e) => { const file = e.target.files[0]; if (file) { setData('cv', file); setCvFileName(file.name); } };
    const isValidUrl = (url) => { try { new URL(url); return true; } catch { return false; } };

    const searchRoles = async (q) => {
        if (!q || q.length < 2) {
            setRoleOptions([]);
            return;
        }
        setIsRolesLoading(true);
        try {
            const resp = await axios.get(`/api/professional-roles?q=${q}`);
            setRoleOptions(resp.data);
        } catch (e) { console.error('Search roles failed', e); }
        finally { setIsRolesLoading(false); }
    };

    const searchSkills = async (q) => {
        if (!q || q.length < 2) {
            setSkillOptions([]);
            return;
        }
        setIsSkillsLoading(true);
        try {
            const resp = await axios.get(`/api/skills?q=${q}`);
            setSkillOptions(resp.data);
        } catch (e) { console.error('Search skills failed', e); }
        finally { setIsSkillsLoading(false); }
    };

    const submit = (e) => {
        e.preventDefault();
        const ve = {};
        if (!data.professional_role_id) ve.professional_role_id = 'Professional title is required';
        if (!data.bio?.trim()) ve.bio = 'Bio is required';
        else if (data.bio.trim().length < 50) ve.bio = 'Bio must be at least 50 characters';
        if (!data.skills?.length) ve.skills = 'At least one skill is required';
        if (!data.country?.trim()) ve.country = 'Country is required';
        if (!data.timezone?.trim()) ve.timezone = 'Timezone is required';
        if (!data.availability?.trim()) ve.availability = 'Availability status is required';
        if (data.rate_min !== '' && data.rate_min !== null && data.rate_min !== undefined) { const v = parseFloat(data.rate_min); if (isNaN(v) || v < 0) ve.rate_min = 'Min rate must be 0 or greater'; }
        if (data.rate_max !== '' && data.rate_max !== null && data.rate_max !== undefined) { const v = parseFloat(data.rate_max); if (isNaN(v) || v < 0) ve.rate_max = 'Max rate must be 0 or greater'; }
        if (data.rate_min && data.rate_max && data.rate_min !== '' && data.rate_max !== '') { if (parseFloat(data.rate_min) >= parseFloat(data.rate_max)) ve.rate_max = 'Max rate must be greater than min rate'; }
        if (data.portfolio_links?.length > 0) {
            data.portfolio_links.forEach((link, i) => {
                if (link.title?.trim() && !link.url?.trim()) ve[`pl_${i}_url`] = 'URL required';
                if (link.url?.trim() && !link.title?.trim()) ve[`pl_${i}_title`] = 'Title required';
                if (link.url?.trim() && !isValidUrl(link.url)) ve[`pl_${i}_url`] = 'Invalid URL';
            });
        }
        if (!data.github_link?.trim()) ve.github_link = 'GitHub profile is required';
        else if (!isValidUrl(data.github_link)) ve.github_link = 'Please enter a valid GitHub URL';
        if (!data.linkedin_link?.trim()) ve.linkedin_link = 'LinkedIn profile is required';
        else if (!isValidUrl(data.linkedin_link)) ve.linkedin_link = 'Please enter a valid LinkedIn URL';
        if (!data.cv) ve.cv = 'Your CV (resume) is required';
        else if (data.cv instanceof File) { const ext = data.cv.name.split('.').pop().toLowerCase(); if (!['pdf', 'png', 'jpg', 'jpeg'].includes(ext)) ve.cv = 'CV must be PDF, PNG, or JPG'; }
        if (data.website_link?.trim() && !isValidUrl(data.website_link)) ve.website_link = 'Invalid website URL';
        if (Object.keys(ve).length > 0) { alert('Please fix:\\n\\n' + Object.values(ve).map(m => `• ${m}`).join('\\n')); return; }

        transform((data) => ({
            ...data,
            skills: JSON.stringify(data.skills.map(s => typeof s === 'object' && s !== null ? s.id : s)),
            portfolio_links: JSON.stringify(data.portfolio_links)
        }));

        post(route('onboarding.profile.save'), {
            forceFormData: true,
            onError: (errors) => { if (errors && typeof errors === 'object') { const msgs = Object.values(errors).flat(); if (msgs.length > 0) alert('Errors:\\n\\n' + msgs.join('\\n')); } },
            onSuccess: () => {
                if (typeof window !== 'undefined') localStorage.removeItem(storageKey);
                window.location.href = route('home');
            }
        });
    };

    const addSkill = (s) => { if (s && !data.skills.includes(s)) setData('skills', [...data.skills, s]); };
    const removeSkill = (i) => setData('skills', data.skills.filter((_, idx) => idx !== i));
    const addPortfolioLink = () => setData('portfolio_links', [...data.portfolio_links, { title: '', url: '' }]);
    const updatePortfolioLink = (i, field, val) => { const u = [...data.portfolio_links]; u[i] = { ...u[i], [field]: val }; setData('portfolio_links', u); };
    const removePortfolioLink = (i) => setData('portfolio_links', data.portfolio_links.filter((_, idx) => idx !== i));

    /* ── shared input class ── */
    const inputCls = "h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all";
    const labelCls = "text-sm font-medium text-white/70";

    return (
        <>
            <Head title="Set Up Your Freelancer Profile" />
            <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
                {/* atmospheric background */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.12)_0%,_transparent_70%)]" />
                    <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-24 -right-24 w-[400px] h-[400px] bg-indigo-600/8 rounded-full blur-[120px]" />
                    <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -bottom-32 -left-32 w-[450px] h-[450px] bg-purple-600/6 rounded-full blur-[140px]" />
                </div>

                <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
                    className="relative z-10 w-full max-w-2xl"
                >
                    {/* Header */}
                    <motion.div variants={fadeUp} className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 mb-4">
                            <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                <Code className="h-5 w-5 text-indigo-400" />
                            </div>
                            <span className="text-2xl font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Set up your freelancer profile</h1>
                        <p className="text-white/50">Tell clients about yourself. You can always edit this later.</p>
                    </motion.div>

                    {/* Form Card */}
                    <motion.form variants={fadeUp} onSubmit={submit}
                        className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-8 space-y-6"
                    >
                        {/* Avatar */}
                        <div className="flex items-center space-x-6">
                            <div className="relative">
                                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-[#0B0F14] shadow-[0_0_20px_rgba(99,102,241,0.3)] overflow-hidden">
                                    {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="h-20 w-20 rounded-full object-cover" /> : <span>{profile?.user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>}
                                </div>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition-colors shadow-lg">
                                    <Camera className="h-4 w-4" />
                                </button>
                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                            </div>
                            <div>
                                <Label className={labelCls}>Profile Photo</Label>
                                <p className="text-sm text-white/40 mt-1">Add a professional headshot. JPG, PNG up to 2MB.</p>
                                {errors.avatar && <p className="text-red-400 text-xs mt-1">{errors.avatar}</p>}
                            </div>
                        </div>

                        {/* Title */}
                        <div>
                            <Combobox
                                label="Professional Title *"
                                value={roleOptions.find(r => r.id === data.professional_role_id) || null}
                                onChange={(val) => setData('professional_role_id', val?.id || '')}
                                onSearch={searchRoles}
                                options={roleOptions}
                                isLoading={isRolesLoading}
                                placeholder="e.g. Full-Stack Developer, UI/UX Designer"
                                emptyMessage="No roles found."
                                allowCustom={false}
                            />
                            {errors.professional_role_id && <p className="text-red-400 text-xs mt-1">{errors.professional_role_id}</p>}
                        </div>

                        {/* Bio */}
                        <div>
                            <Label className={labelCls}>Bio</Label>
                            <Textarea value={data.bio} onChange={(e) => setData('bio', e.target.value)} placeholder="Tell clients about your experience, expertise..." rows={4}
                                className="mt-1.5 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
                        </div>

                        {/* Skills */}
                        <div className="pt-2">
                            <MultiCombobox
                                label="Skills *"
                                selectedItems={data.skills}
                                onAdd={addSkill}
                                onRemove={removeSkill}
                                onSearch={searchSkills}
                                options={skillOptions}
                                isLoading={isSkillsLoading}
                                placeholder="Search or add skills (e.g. React, Laravel)..."
                            />
                            {errors.skills && <p className="text-red-400 text-xs mt-1">{errors.skills}</p>}
                        </div>

                        {/* Rate */}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label className={labelCls}>Min Rate ($/hr)</Label>
                                <Input type="number" value={data.rate_min} onChange={(e) => setData('rate_min', e.target.value)} placeholder="25" className={`mt-1.5 ${inputCls}`} />
                            </div>
                            <div>
                                <Label className={labelCls}>Max Rate ($/hr)</Label>
                                <Input type="number" value={data.rate_max} onChange={(e) => setData('rate_max', e.target.value)} placeholder="100" className={`mt-1.5 ${inputCls}`} />
                            </div>
                            <div>
                                <Label className={labelCls}>Currency</Label>
                                <select value={data.rate_currency} onChange={(e) => setData('rate_currency', e.target.value)}
                                    className="mt-1.5 w-full h-11 rounded-xl border border-white/10 bg-white/5 text-white px-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all">
                                    <option value="USD" className="bg-[#1a1f2e] text-white">USD</option>
                                    <option value="EUR" className="bg-[#1a1f2e] text-white">EUR</option>
                                    <option value="MMK" className="bg-[#1a1f2e] text-white">MMK</option>
                                </select>
                            </div>
                        </div>

                        {/* Availability */}
                        <div>
                            <Label className={labelCls}>Availability *</Label>
                            <select value={data.availability} onChange={(e) => setData('availability', e.target.value)}
                                className="mt-1.5 w-full h-11 rounded-xl border border-white/10 bg-white/5 text-white px-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all">
                                <option value="available" className="bg-[#1a1f2e] text-white">Available</option>
                                <option value="limited" className="bg-[#1a1f2e] text-white">Limited</option>
                                <option value="unavailable" className="bg-[#1a1f2e] text-white">Unavailable</option>
                            </select>
                        </div>

                        {/* Location */}
                        <div>
                            <Label className={labelCls}>Location & Timezone</Label>
                            <CountryTimezoneSelector value={{ country: data.country, timezone: data.timezone }}
                                onChange={(v) => { setData('country', v.country); setData('timezone', v.timezone); }} className="mt-1.5" />
                            {errors.country && <p className="text-red-400 text-xs mt-1">{errors.country}</p>}
                            {errors.timezone && <p className="text-red-400 text-xs mt-1">{errors.timezone}</p>}
                        </div>

                        {/* Portfolio */}
                        <div>
                            <Label className={`${labelCls} mb-3 block`}>Portfolio Links <span className="text-white/30 font-normal">(Optional)</span></Label>
                            <div className="space-y-3 mb-3">
                                {data.portfolio_links.map((link, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <Globe className="h-4 w-4 text-white/30 flex-shrink-0" />
                                        <Input value={link.title} onChange={(e) => updatePortfolioLink(i, 'title', e.target.value)} placeholder="Title" className={`text-sm h-9 flex-1 ${inputCls}`} />
                                        <Input value={link.url} onChange={(e) => updatePortfolioLink(i, 'url', e.target.value)} placeholder="https://..." className={`text-sm h-9 flex-[2] ${inputCls}`} />
                                        <button type="button" onClick={() => removePortfolioLink(i)} className="p-1.5 text-white/30 hover:text-red-400 transition-colors"><X className="h-4 w-4" /></button>
                                    </div>
                                ))}
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addPortfolioLink} className="rounded-xl border-white/10 text-white/60 hover:bg-white/5 hover:text-white">
                                <Plus className="h-3.5 w-3.5 mr-1" />Add Link
                            </Button>
                        </div>

                        {/* Social Links */}
                        <div>
                            <Label className={`${labelCls} mb-3 block`}>Social Links</Label>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Github className="h-4 w-4 text-white/30 flex-shrink-0" />
                                    <Input value={data.github_link} onChange={(e) => setData('github_link', e.target.value)} placeholder="https://github.com/username" className={`text-sm h-10 ${inputCls}`} />
                                    <span className="text-red-400 text-xs">*</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Linkedin className="h-4 w-4 text-white/30 flex-shrink-0" />
                                    <Input value={data.linkedin_link} onChange={(e) => setData('linkedin_link', e.target.value)} placeholder="https://linkedin.com/in/username" className={`text-sm h-10 ${inputCls}`} />
                                    <span className="text-red-400 text-xs">*</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Globe className="h-4 w-4 text-white/30 flex-shrink-0" />
                                    <Input value={data.website_link} onChange={(e) => setData('website_link', e.target.value)} placeholder="https://myportfolio.com" className={`text-sm h-10 ${inputCls}`} />
                                </div>
                            </div>
                            <p className="text-xs text-white/30 mt-2">* GitHub and LinkedIn profiles are required</p>
                        </div>

                        {/* CV Upload */}
                        <div className="pt-4 border-t border-white/10">
                            <Label className={`${labelCls} mb-2 block`}>Upload CV (Resume) *</Label>
                            <div onClick={() => cvInputRef.current?.click()}
                                className={`cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition-all ${errors.cv ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 hover:border-indigo-500/30 hover:bg-white/[0.03]'}`}>
                                <Input ref={cvInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleCvChange} className="hidden" />
                                <Upload className={`h-8 w-8 mx-auto mb-2 ${errors.cv ? 'text-red-400' : 'text-white/30'}`} />
                                <p className={`text-sm ${errors.cv ? 'text-red-400' : 'text-white/50'}`}>
                                    {cvFileName ? `Selected: ${cvFileName}` : 'Click to upload your CV (PDF, PNG, JPG)'}
                                </p>
                                <p className="text-xs text-white/25 mt-1">Maximum file size: 5MB</p>
                            </div>
                            {errors.cv && <p className="text-red-400 text-xs mt-2 font-medium">{errors.cv}</p>}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-4 border-t border-white/10">
                            <Link href={route('onboarding.skip')} method="post" as="button" className="text-sm text-white/30 hover:text-white/60 transition-colors">
                                Skip for now
                            </Link>
                            <Button type="submit" disabled={processing}
                                className="h-11 px-8 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-medium hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:scale-[1.02] transition-all duration-300 border-0">
                                <Sparkles className="h-4 w-4 mr-2" />{processing ? 'Saving...' : 'Complete Setup'}
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </motion.form>
                </motion.div>
            </div>
        </>
    );
}
