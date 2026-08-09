import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, ArrowRight, Sparkles, Building, Globe, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import CountryTimezoneSelector from '@/components/Forms/CountryTimezoneSelector';
import Combobox from '@/components/ui/Combobox';
import axios from 'axios';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

export default function ClientProfileOnboarding({ profile, user }) {
    const [avatarPreview, setAvatarPreview] = useState(profile?.avatar || null);
    const fileInputRef = useRef(null);

    // Autocomplete states
    const [industryOptions, setIndustryOptions] = useState([]);
    const [isIndustriesLoading, setIsIndustriesLoading] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        company_name: profile?.company_name || '', industry_id: profile?.industry_id || '',
        country: profile?.country || '', timezone: profile?.timezone || '',
        website: profile?.website || '', avatar: null,
    });
    const storageKey = user?.id ? `client_onboarding_data_user_${user.id}` : 'client_onboarding_data';

    useEffect(() => {
        if (typeof window !== 'undefined') localStorage.removeItem('client_onboarding_data');
        const savedData = localStorage.getItem(storageKey);
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                Object.keys(parsed).forEach(key => { if (key !== 'avatar') setData(key, parsed[key]); });
                setAvatarPreview(parsed.avatarPreview || null);
            } catch (error) { console.warn('Failed to load saved form data:', error); }
        }
    }, [storageKey]);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify({ ...data, avatarPreview }));
    }, [data, avatarPreview, storageKey]);

    const handleAvatarChange = (e) => { const file = e.target.files[0]; if (file) { setData('avatar', file); setAvatarPreview(URL.createObjectURL(file)); } };
    const isValidUrl = (url) => { try { new URL(url); return true; } catch { return false; } };

    const searchIndustries = async (q) => {
        if (!q || q.length < 2) {
            setIndustryOptions([]);
            return;
        }
        setIsIndustriesLoading(true);
        try {
            const resp = await axios.get(`/api/industries?q=${q}`);
            setIndustryOptions(resp.data);
        } catch (e) { console.error('Search industries failed', e); }
        finally { setIsIndustriesLoading(false); }
    };

    const submit = (e) => {
        e.preventDefault();
        const ve = {};
        if (!data.company_name?.trim()) ve.company_name = 'Company name is required';
        if (!data.industry_id) ve.industry_id = 'Industry is required';
        if (!data.country?.trim()) ve.country = 'Country is required';
        if (!data.timezone?.trim()) ve.timezone = 'Timezone is required';
        if (data.website?.trim() && !isValidUrl(data.website)) ve.website = 'Please enter a valid website URL';
        if (Object.keys(ve).length > 0) { alert('Please fill in all required fields:\n\n' + Object.values(ve).map(m => `• ${m}`).join('\n')); return; }
        post(route('onboarding.profile.save'), {
            forceFormData: true,
            onError: (errors) => { if (errors && typeof errors === 'object') { const first = Object.values(errors)[0]; if (first) alert('Please fix: ' + first); } else if (errors === '419') alert('Session expired. Please try again.'); },
            onSuccess: () => {
                localStorage.removeItem(storageKey);
                window.location.href = route('dashboard');
            },
            preserveState: false
        });
    };

    const inputCls = "h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all";
    const labelCls = "text-sm font-medium text-white/70";

    return (
        <>
            <Head title="Set Up Your Client Profile" />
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
                    className="relative z-10 w-full max-w-lg"
                >
                    {/* Header */}
                    <motion.div variants={fadeUp} className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 mb-4">
                            <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                <Search className="h-5 w-5 text-indigo-400" />
                            </div>
                            <span className="text-2xl font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">Set up your client profile</h1>
                        <p className="text-white/50">Help freelancers understand who you are. You can edit this later.</p>
                    </motion.div>

                    {/* Form Card */}
                    <motion.form variants={fadeUp} onSubmit={submit}
                        className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-8 space-y-6"
                    >
                        {/* Avatar */}
                        <div className="flex items-center space-x-6">
                            <div className="relative">
                                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-[#0B0F14] shadow-[0_0_20px_rgba(99,102,241,0.3)] overflow-hidden">
                                    {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="h-20 w-20 rounded-full object-cover" /> : <span>{profile?.user?.name?.charAt(0)?.toUpperCase() || 'C'}</span>}
                                </div>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition-colors shadow-lg">
                                    <Camera className="h-4 w-4" />
                                </button>
                                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                            </div>
                            <div>
                                <Label className={labelCls}>Profile Photo</Label>
                                <p className="text-sm text-white/40 mt-1">Add a company logo or headshot. JPG, PNG up to 2MB.</p>
                                {errors.avatar && <p className="text-red-400 text-xs mt-1">{errors.avatar}</p>}
                            </div>
                        </div>

                        {/* Company Name */}
                        <div>
                            <Label className={labelCls}>Company Name *</Label>
                            <div className="relative mt-1.5">
                                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                <Input value={data.company_name} onChange={(e) => setData('company_name', e.target.value)} placeholder="e.g. Acme Inc." className={`pl-10 ${inputCls}`} />
                            </div>
                            {errors.company_name && <p className="text-red-400 text-xs mt-1">{errors.company_name}</p>}
                        </div>

                        {/* Industry */}
                        <div>
                            <Combobox
                                label="Industry *"
                                value={industryOptions.find(i => i.id === data.industry_id) || null}
                                onChange={(val) => setData('industry_id', val?.id || '')}
                                onSearch={searchIndustries}
                                options={industryOptions}
                                isLoading={isIndustriesLoading}
                                placeholder="e.g. Technology, Healthcare"
                                emptyMessage="No industries found."
                                allowCustom={false}
                            />
                            {errors.industry_id && <p className="text-red-400 text-xs mt-1">{errors.industry_id}</p>}
                        </div>

                        {/* Location */}
                        <div>
                            <Label className={labelCls}>Location & Timezone</Label>
                            <CountryTimezoneSelector value={{ country: data.country, timezone: data.timezone }}
                                onChange={(v) => { setData('country', v.country); setData('timezone', v.timezone); }} className="mt-1.5" />
                            {errors.country && <p className="text-red-400 text-xs mt-1">{errors.country}</p>}
                            {errors.timezone && <p className="text-red-400 text-xs mt-1">{errors.timezone}</p>}
                        </div>

                        {/* Website */}
                        <div>
                            <Label className={labelCls}>Website</Label>
                            <div className="relative mt-1.5">
                                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                <Input value={data.website} onChange={(e) => setData('website', e.target.value)} placeholder="https://yourcompany.com" className={`pl-10 ${inputCls}`} />
                            </div>
                            {errors.website && <p className="text-red-400 text-xs mt-1">{errors.website}</p>}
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
