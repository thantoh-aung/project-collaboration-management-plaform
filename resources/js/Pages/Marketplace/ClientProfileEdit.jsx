import { Head, useForm } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import MarketplaceLayout from '@/layouts/MarketplaceLayout';
import { Button } from '@/components/ui/button';
import { Save, Building, Globe, Camera } from 'lucide-react';
import CountryTimezoneSelector from '@/components/Forms/CountryTimezoneSelector';
import Combobox from '@/components/ui/Combobox';
import axios from 'axios';

export default function ClientProfileEdit({ profile, user }) {
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || null);
    const [industryOptions, setIndustryOptions] = useState([]);
    const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const refresh = async () => { if (window.axios) try { await window.axios.get('/sanctum/csrf-cookie'); } catch { } };
        refresh();
        const i = setInterval(refresh, 5 * 60 * 1000);
        return () => clearInterval(i);
    }, []);

    const { data, setData, post, processing, errors } = useForm({
        company_name: profile?.company_name || '',
        industry_id: profile?.industry_id || '',
        industry: profile?.industry ? { id: profile.industry.id, name: profile.industry.name } : null,
        country: profile?.country || '', timezone: profile?.timezone || '',
        website: profile?.website || '', avatar: null,
    });

    const handleAvatarChange = (e) => { const f = e.target.files[0]; if (f) { setData('avatar', f); setAvatarPreview(URL.createObjectURL(f)); } };

    const submit = async (e) => {
        e.preventDefault();
        try { await window.axios.get('/sanctum/csrf-cookie'); } catch { }
        const ve = {};
        if (!data.company_name?.trim()) ve.company_name = 'Company name is required';
        if (!data.industry_id) ve.industry_id = 'Industry is required';
        if (!data.country?.trim()) ve.country = 'Country is required';
        if (!data.timezone?.trim()) ve.timezone = 'Timezone is required';
        if (Object.keys(ve).length > 0) { alert('Fix errors:\n' + Object.values(ve).map(m => `• ${m}`).join('\n')); return; }
        // We must use POST with _method=PUT for Laravel to handle file uploads correctly
        post(route('client-profile.update'), {
            forceFormData: true, _method: 'PUT',
            onError: async (errors) => {
                if (errors?.message?.includes('419') || errors?.error?.includes('419')) {
                    try { await window.axios.get('/sanctum/csrf-cookie'); setTimeout(() => post(route('client-profile.update'), { forceFormData: true, _method: 'PUT' }), 1000); } catch { alert('Session expired. Please refresh.'); }
                    return;
                }
                if (errors.error) alert(errors.error);
            },
        });
    };

    const glassInput = "h-11 w-full px-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all backdrop-blur-sm";

    return (
        <MarketplaceLayout>
            <Head title="My Client Profile" />
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white">My Client Profile</h1>
                    <p className="text-sm text-white/30 mt-1">This information helps freelancers understand who you are.</p>
                </div>

                <form onSubmit={submit} className="bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.06] shadow-[0_0_60px_rgba(0,0,0,0.2)] p-8 space-y-6">
                    {/* Avatar */}
                    <div>
                        <label className="text-xs font-bold text-white/30 uppercase tracking-wider">Profile Photo</label>
                        <div className="flex items-center gap-5 mt-3">
                            <div className="relative group">
                                <div className="h-20 w-20 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-white font-bold text-2xl overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                                    {avatarPreview ? <img src={avatarPreview} alt="Profile" className="h-20 w-20 rounded-full object-cover" /> : user?.name?.charAt(0)?.toUpperCase() || 'C'}
                                </div>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="h-5 w-5 text-white" /></button>
                                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg,image/webp" onChange={handleAvatarChange} className="hidden" />
                            </div>
                            <div>
                                <Button type="button" variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} className="rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06]"><Camera className="h-3.5 w-3.5 mr-1.5" /> Upload Photo</Button>
                                <p className="text-[10px] text-white/20 mt-1.5">JPG, PNG or WebP. Max 2MB.</p>
                                {errors.avatar && <p className="text-red-400 text-xs mt-1">{errors.avatar}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Company Name */}
                    <div>
                        <label className="text-xs font-bold text-white/30 uppercase tracking-wider">Company Name *</label>
                        <div className="relative mt-1.5">
                            <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/15" />
                            <input value={data.company_name} onChange={(e) => setData('company_name', e.target.value)} placeholder="e.g. Acme Inc." className={`pl-10 ${glassInput}`} />
                        </div>
                        {errors.company_name && <p className="text-red-400 text-xs mt-1">{errors.company_name}</p>}
                    </div>

                    {/* Industry */}
                    <div>
                        <label className="text-xs font-bold text-white/30 uppercase tracking-wider">Industry *</label>
                        <div className="mt-1.5">
                            <Combobox
                                selectedItem={data.industry}
                                onSelect={(industry) => {
                                    setData(prev => ({
                                        ...prev,
                                        industry: industry,
                                        industry_id: industry?.id || ''
                                    }));
                                }}
                                onSearch={(q) => {
                                    if (!q || q.length < 2) { setIndustryOptions([]); return; }
                                    setIsLoadingIndustries(true);
                                    axios.get(`/api/industries?q=${q}`).then(resp => setIndustryOptions(resp.data)).finally(() => setIsLoadingIndustries(false));
                                }}
                                options={industryOptions}
                                isLoading={isLoadingIndustries}
                                placeholder="Search industry..."
                                className="bg-white/5 border-white/10"
                            />
                        </div>
                        {errors.industry_id && <p className="text-red-400 text-xs mt-1">{errors.industry_id}</p>}
                    </div>

                    {/* Country/Timezone */}
                    <CountryTimezoneSelector value={{ country: data.country, timezone: data.timezone }} onChange={(v) => { setData('country', v.country); setData('timezone', v.timezone); }} disabled={processing} />

                    {/* Website */}
                    <div>
                        <label className="text-xs font-bold text-white/30 uppercase tracking-wider">Website (Optional)</label>
                        <div className="relative mt-1.5">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/15" />
                            <input value={data.website} onChange={(e) => setData('website', e.target.value)} placeholder="https://yourcompany.com" className={`pl-10 ${glassInput}`} />
                        </div>
                        {errors.website && <p className="text-red-400 text-xs mt-1">{errors.website}</p>}
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end pt-4 border-t border-white/[0.06]">
                        <Button type="submit" disabled={processing} className="h-12 px-8 rounded-xl bg-indigo-600/80 backdrop-blur-xl border border-indigo-500/30 hover:bg-indigo-500/80 text-white font-bold hover:shadow-[0_0_25px_rgba(99,102,241,0.3)] active:scale-[0.98] transition-all">
                            <Save className="h-4 w-4 mr-2" />{processing ? 'Saving...' : 'Save Profile'}
                        </Button>
                    </div>
                </form>
            </div>
        </MarketplaceLayout>
    );
}
