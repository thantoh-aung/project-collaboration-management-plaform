import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Zap, Rocket, Star, TrendingUp, Clock, CheckCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

/* ───────────── animation helpers ───────────── */
const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

/* ───────────── component ───────────── */
export default function Welcome() {
    const { auth } = usePage().props;

    const features = [
        { icon: Users, title: 'Talent Marketplace', description: 'Discover and connect with top freelancers. Browse profiles, compare skills, and find the perfect match.' },
        { icon: Rocket, title: 'Smart Workspaces', description: 'Collaborative project workspaces with task management, time tracking, and real-time communication.' },
        { icon: Clock, title: 'Time Tracking', description: 'Built-in time tracking with detailed dashboards and productivity analytics for accurate tasking and due date.' },
        { icon: TrendingUp, title: 'Quality Assurance', description: 'Built-in review system, milestone tracking, and quality checks to ensure every project ships right.' },
    ];

    const steps = [
        { step: 1, title: 'Discover Talent', description: 'Browse our marketplace of skilled freelancers. View profiles, portfolios, and reviews to find your perfect match.' },
        { step: 2, title: 'Create Agreement', description: 'Discuss project details, agree on terms, and establish milestones with clear communication and expectations.' },
        { step: 3, title: 'Execute & Deliver', description: 'Work in dedicated workspaces with task management, time tracking, and secure payment release upon completion.' },
    ];

    const stats = [
        { number: '10,000+', label: 'Active Users' },
        { number: '5,000+', label: 'Projects Completed' },
        { number: '99.9%', label: 'Uptime' },
        { number: '24/7', label: 'Support' },
    ];

    return (
        <>
            <Head title="Welcome — CollabTool" />

            <div className="min-h-screen bg-[#0B0F14] text-white overflow-hidden relative">
                {/* ── atmospheric background ── */}
                <div className="fixed inset-0 pointer-events-none">
                    {/* indigo hero glow */}
                    <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.15)_0%,_transparent_70%)]" />
                    {/* soft blobs */}
                    <motion.div
                        animate={{ y: [0, 18, 0], x: [0, -10, 0] }}
                        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-indigo-600/8 rounded-full blur-[120px]"
                    />
                    <motion.div
                        animate={{ y: [0, -14, 0], x: [0, 12, 0] }}
                        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute bottom-0 -left-40 w-[500px] h-[500px] bg-purple-600/6 rounded-full blur-[140px]"
                    />
                    <motion.div
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-violet-600/5 rounded-full blur-[100px]"
                    />
                </div>

                {/* ── sticky glass navbar ── */}
                <nav className="sticky top-0 z-50 bg-white/[0.03] backdrop-blur-xl border-b border-white/[0.06]">
                    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        <Link href="/" className="text-xl font-bold tracking-tight text-white">
                            Collab<span className="text-indigo-400">Tool</span>
                        </Link>
                        <div className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link href="/dashboard">
                                    <Button className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl px-5 h-9 hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all duration-300 hover:scale-[1.03]">
                                        Dashboard
                                    </Button>
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login">
                                        <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/5 text-sm rounded-xl h-9">
                                            Sign In
                                        </Button>
                                    </Link>
                                    <Link href="/register">
                                        <Button className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-xl px-5 h-9 hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all duration-300 hover:scale-[1.03]">
                                            Get Started
                                        </Button>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </nav>

                {/* ── content ── */}
                <div className="relative z-10">

                    {/* ━━━  HERO  ━━━ */}
                    <section className="max-w-5xl mx-auto px-6 pt-28 pb-24 text-center">
                        <motion.div initial="hidden" animate="visible" variants={stagger}>
                            {/* pill badge */}
                            <motion.div variants={fadeUp} custom={0} className="flex justify-center mb-8">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full">
                                    <Star className="h-3.5 w-3.5 text-amber-400" />
                                    <span className="text-white/60 text-sm font-medium">Trusted by 10,000+ teams worldwide</span>
                                </div>
                            </motion.div>

                            {/* heading */}
                            <motion.h1 variants={fadeUp} custom={1} className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.08] tracking-tight mb-6">
                                The Future of{' '}
                                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                                    Work Management
                                </span>
                            </motion.h1>

                            {/* subtitle */}
                            <motion.p variants={fadeUp} custom={2} className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed mb-12">
                                The modern freelancer-first platform that connects talent with opportunities
                                and streamlines every project from discovery to delivery.
                            </motion.p>

                            {/* CTA glass container */}
                            <motion.div variants={fadeUp} custom={3} className="flex justify-center">
                                <div className="inline-flex flex-col sm:flex-row gap-4 items-center justify-center bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-[0_8px_40px_rgba(0,0,0,0.3)]">
                                    <Link href="/login">
                                        <Button size="lg" className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-base px-8 h-12 rounded-xl hover:shadow-[0_0_30px_rgba(99,102,241,0.45)] transition-all duration-300 hover:scale-[1.03] border-0">
                                            Get Started <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </Link>
                                    <Link href="/register">
                                        <Button size="lg" variant="ghost" className="text-white/80 border border-white/20 bg-transparent hover:bg-white/10 text-base px-8 h-12 rounded-xl transition-all duration-300">
                                            Create Account
                                        </Button>
                                    </Link>
                                </div>
                            </motion.div>
                        </motion.div>
                    </section>

                    {/* ━━━  FEATURES  ━━━ */}
                    <section className="max-w-7xl mx-auto px-6 pb-28">
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger} className="text-center mb-16">
                            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4 text-white">Everything You Need to Succeed</motion.h2>
                            <motion.p variants={fadeUp} custom={1} className="text-white/50 text-lg">Powerful features designed for modern teams</motion.p>
                        </motion.div>

                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {features.map((f, i) => {
                                const Icon = f.icon;
                                return (
                                    <motion.div key={i} variants={fadeUp} custom={i}
                                        className="bg-white/[0.04] backdrop-blur-md border border-white/[0.07] rounded-2xl p-6 hover:border-indigo-500/25 hover:bg-white/[0.06] hover:-translate-y-1 transition-all duration-400 group"
                                    >
                                        <div className="w-14 h-14 mb-5 bg-indigo-500/15 border border-indigo-500/20 rounded-xl flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(99,102,241,0.2)] transition-all duration-300">
                                            <Icon className="h-6 w-6 text-indigo-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                                        <p className="text-white/50 text-sm leading-relaxed">{f.description}</p>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </section>

                    {/* ━━━  HOW IT WORKS  ━━━ */}
                    <section className="max-w-6xl mx-auto px-6 pb-28">
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger} className="text-center mb-16">
                            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4 text-white">How It Works</motion.h2>
                            <motion.p variants={fadeUp} custom={1} className="text-white/50 text-lg">Get started in three simple steps</motion.p>
                        </motion.div>

                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger} className="grid md:grid-cols-3 gap-10">
                            {steps.map((s, i) => (
                                <motion.div key={i} variants={fadeUp} custom={i} className="text-center group">
                                    <div className="w-20 h-20 mx-auto mb-6 bg-white/[0.04] backdrop-blur-md border border-white/[0.07] rounded-2xl flex items-center justify-center group-hover:border-indigo-500/30 group-hover:shadow-[0_0_25px_rgba(99,102,241,0.15)] transition-all duration-300">
                                        <span className="text-3xl font-bold bg-gradient-to-br from-indigo-400 to-purple-400 bg-clip-text text-transparent">{s.step}</span>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-3 text-white">{s.title}</h3>
                                    <p className="text-white/50 leading-relaxed">{s.description}</p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </section>

                    {/* ━━━  STATS  ━━━ */}
                    <section className="max-w-5xl mx-auto px-6 pb-28">
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger}
                            className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white/[0.03] backdrop-blur-md border border-white/[0.07] rounded-2xl p-8 md:p-10"
                        >
                            {stats.map((s, i) => (
                                <motion.div key={i} variants={fadeUp} custom={i} className="text-center">
                                    <div className="text-3xl md:text-4xl font-bold mb-1 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{s.number}</div>
                                    <div className="text-white/50 text-sm">{s.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </section>

                    {/* ━━━  CTA  ━━━ */}
                    <section className="max-w-5xl mx-auto px-6 pb-28">
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp}
                            className="relative text-center bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-3xl p-12 md:p-16 overflow-hidden"
                        >
                            {/* subtle glow behind */}
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.1)_0%,_transparent_70%)] pointer-events-none" />
                            <div className="relative z-10 max-w-3xl mx-auto">
                                <h2 className="text-3xl md:text-4xl font-bold mb-5 text-white">Ready to Transform Your Workflow?</h2>
                                <p className="text-lg text-white/60 mb-10 leading-relaxed">
                                    Join thousands of freelancers and clients already using our platform to streamline their projects and achieve remarkable results.
                                </p>
                                <Link href="/login">
                                    <Button size="lg" className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-base px-8 h-12 rounded-xl hover:shadow-[0_0_30px_rgba(99,102,241,0.45)] transition-all duration-300 hover:scale-[1.03] border-0">
                                        Get Started Now <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>
                    </section>

                    {/* ━━━  FOOTER  ━━━ */}
                    <footer className="border-t border-white/[0.06] py-10">
                        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                            <span className="text-white/30 text-sm">© {new Date().getFullYear()} CollabTool. All rights reserved.</span>
                            <div className="flex items-center gap-6 text-sm text-white/40">
                                <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
                                <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
                                <a href="#" className="hover:text-white/70 transition-colors">Contact</a>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}
