import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import MarketplaceLayout from '@/layouts/MarketplaceLayout';
import FreelancerCard from '@/components/Marketplace/FreelancerCard';
import ProjectCard from '@/components/Marketplace/ProjectCard';
import FreelancerDrawer from '@/components/Marketplace/FreelancerDrawer';
import ProjectDrawer from '@/components/Marketplace/ProjectDrawer';
import { Users, Briefcase, TrendingUp, Shield, Zap, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home({ freelancers, projects, filters, activeTab }) {
    const { auth } = usePage().props;
    const [tab, setTab] = useState(activeTab || 'freelancers');
    const [search, setSearch] = useState(filters?.search || '');
    const [isSearching, setIsSearching] = useState(false);
    const [drawerFreelancer, setDrawerFreelancer] = useState(null);
    const [drawerProject, setDrawerProject] = useState(null);

    const debounceRef = useRef(null);

    const debouncedSearch = (searchTerm) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (searchTerm !== '') setIsSearching(true);
        debounceRef.current = setTimeout(() => {
            router.get(route('home'), {
                tab,
                search: searchTerm || undefined
            }, {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setIsSearching(true),
                onFinish: () => setIsSearching(false),
            });
        }, 300);
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        debouncedSearch(value);
    };

    const handleFreelancerClick = (profile) => setDrawerFreelancer(profile.slug);
    const handleProjectClick = (project) => setDrawerProject(project.id);

    const hasFreelancers = freelancers?.data?.length > 0;
    const hasProjects = projects?.data?.length > 0;
    const isClient = auth?.user?.usage_type === 'client';
    const isFreelancer = auth?.user?.usage_type === 'freelancer';

    const switchTab = (newTab) => {
        setTab(newTab);
        router.get(route('home'), { tab: newTab, search: search || undefined }, { preserveState: true, preserveScroll: true });
    };

    const handleSearch = () => {
        router.get(route('home'), { tab, search: search || undefined }, { preserveState: true, preserveScroll: true });
    };

    const renderPagination = (paginatedData, paramName) => {
        if (!paginatedData || paginatedData.last_page <= 1) return null;
        return (
            <div className="flex items-center justify-center gap-2 mt-10">
                {paginatedData.links.map((link, i) => {
                    if (!link.url) return null;
                    return (
                        <a
                            key={i}
                            href={link.url}
                            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${link.active
                                ? 'bg-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]'
                                : 'bg-white/5 border border-white/10 text-white/60 hover:border-indigo-500/30 hover:text-white'
                                }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    );
                })}
            </div>
        );
    };

    return (
        <MarketplaceLayout>
            <Head title="Marketplace" />

            {/* Hero — Glass Container */}
            <div className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.3)]">
                        {/* Layered glow: indigo center + edge highlight */}
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.15)_0%,_transparent_60%)] pointer-events-none" />
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.08)_0%,_transparent_50%)] pointer-events-none" />

                        <div className="text-center max-w-2xl mx-auto relative z-10">
                            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-white">
                                {isClient ? 'Find the perfect freelancer' : isFreelancer ? 'Discover new projects' : 'Marketplace'}
                            </h1>
                            <p className="text-white/50 mb-6">
                                Browse talent, discover projects, and start collaborating — all in one place.
                            </p>
                            <div className="flex items-center justify-center gap-6 text-xs font-bold text-white/30 uppercase tracking-wider">
                                <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-full px-3 py-1.5 backdrop-blur-sm"><Shield className="h-3.5 w-3.5 text-indigo-400" />Verified</div>
                                <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-full px-3 py-1.5 backdrop-blur-sm"><Zap className="h-3.5 w-3.5 text-amber-400" />Direct Chat</div>
                                <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] rounded-full px-3 py-1.5 backdrop-blur-sm"><TrendingUp className="h-3.5 w-3.5 text-emerald-400" />Workspace</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                {/* Search + Actions */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                        <div className="relative">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-white/20" />
                            <input
                                value={search}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                placeholder={tab === 'freelancers' ? 'Search freelancers by name, skill...' : 'Search projects by title, description...'}
                                className={`w-full pl-11 pr-10 h-12 bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] text-white rounded-xl text-sm placeholder-white/20 focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 outline-none transition-all ${isSearching ? 'border-indigo-500/40' : ''}`}
                            />
                            {isSearching && (
                                <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                                    <div className="animate-spin h-4 w-4 border-2 border-indigo-400/60 border-t-transparent rounded-full"></div>
                                </div>
                            )}
                        </div>
                    </div>
                    <Button onClick={handleSearch} className="h-12 px-6 rounded-xl bg-indigo-600/80 backdrop-blur-xl border border-indigo-500/30 hover:bg-indigo-500/80 text-white font-bold text-sm hover:shadow-[0_0_30px_rgba(99,102,241,0.35)] active:scale-[0.98] transition-all">
                        <Search className="h-4 w-4 mr-1.5" />
                        Search
                    </Button>
                    {isClient && (
                        <Link href={route('marketplace.projects.create')}>
                            <Button className="h-12 px-5 rounded-xl bg-emerald-600/80 backdrop-blur-xl border border-emerald-500/30 hover:bg-emerald-500/80 text-white font-bold text-sm hover:shadow-[0_0_30px_rgba(16,185,129,0.35)] active:scale-[0.98] transition-all">
                                <Plus className="h-4 w-4 mr-1.5" /> Post Project
                            </Button>
                        </Link>
                    )}
                </div>

                {/* Tabs — Glass pill-style toggle */}
                {(() => {
                    const tabs = isFreelancer
                        ? [
                            { key: 'projects', label: 'Projects', icon: Briefcase },
                            { key: 'freelancers', label: 'Freelancers', icon: Users },
                        ]
                        : [
                            { key: 'freelancers', label: 'Freelancers', icon: Users },
                            { key: 'projects', label: 'Projects', icon: Briefcase },
                        ];
                    return (
                        <div className="flex items-center gap-1 bg-white/[0.03] backdrop-blur-2xl rounded-2xl p-1.5 mb-8 max-w-sm border border-white/[0.06] shadow-[0_0_40px_rgba(0,0,0,0.2)]">
                            {tabs.map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    onClick={() => switchTab(key)}
                                    className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${tab === key
                                        ? 'bg-indigo-600/80 backdrop-blur-xl text-white shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-indigo-500/40'
                                        : 'text-white/30 hover:text-white/60 hover:bg-white/[0.04]'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" /> {label}
                                </button>
                            ))}
                        </div>
                    );
                })()}

                {/* Freelancers Tab */}
                {tab === 'freelancers' && (
                    <>
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h2 className="text-lg font-semibold text-white">Freelancers</h2>
                                <p className="text-sm text-white/50">{freelancers?.total || 0} freelancer{freelancers?.total !== 1 ? 's' : ''} found</p>
                            </div>
                        </div>

                        {hasFreelancers ? (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                    {freelancers.data.map((profile) => (
                                        <FreelancerCard
                                            key={profile.id}
                                            profile={profile}
                                            onClick={handleFreelancerClick}
                                        />
                                    ))}
                                </div>
                                {renderPagination(freelancers, 'freelancer_page')}
                            </>
                        ) : (
                            <div className="text-center py-20">
                                <Users className="h-16 w-16 text-white/20 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-white mb-2">No freelancers found</h3>
                                <p className="text-sm text-white/50 max-w-md mx-auto">
                                    {search ? 'Try adjusting your search to find more results.' : 'No freelancers have published their profiles yet.'}
                                </p>
                            </div>
                        )}
                    </>
                )}

                {/* Projects Tab */}
                {tab === 'projects' && (
                    <>
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h2 className="text-lg font-semibold text-white">Open Projects</h2>
                                <p className="text-sm text-white/50">{projects?.total || 0} project{projects?.total !== 1 ? 's' : ''} available</p>
                            </div>
                        </div>

                        {hasProjects ? (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                    {projects.data.map((project) => (
                                        <ProjectCard
                                            key={project.id}
                                            project={project}
                                            onClick={handleProjectClick}
                                        />
                                    ))}
                                </div>
                                {renderPagination(projects, 'project_page')}
                            </>
                        ) : (
                            <div className="text-center py-20">
                                <Briefcase className="h-16 w-16 text-white/20 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-white mb-2">No projects yet</h3>
                                <p className="text-sm text-white/50 max-w-md mx-auto">
                                    {search ? 'Try adjusting your search.' : 'No projects have been posted yet. Check back soon!'}
                                </p>
                                {isClient && (
                                    <Link href={route('marketplace.projects.create')} className="mt-4 inline-block">
                                        <Button className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all">
                                            <Plus className="h-4 w-4 mr-1.5" /> Post the First Project
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Profile Drawers */}
            {drawerFreelancer && (
                <FreelancerDrawer
                    slug={drawerFreelancer}
                    onClose={() => {
                        setDrawerFreelancer(null);
                    }}
                />
            )}
            {drawerProject && (
                <ProjectDrawer
                    projectId={drawerProject}
                    onClose={() => {
                        setDrawerProject(null);
                    }}
                />
            )}
        </MarketplaceLayout>
    );
}
