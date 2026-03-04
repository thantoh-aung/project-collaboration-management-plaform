import { Head, Link } from '@inertiajs/react';
import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Lock, Mail, Users, Briefcase, BarChart3, ArrowRight, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

export default function Login({ status, error, flash, invitation }) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: invitation?.email || '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <>
            <Head title="Sign In - CollabTool" />
            <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center p-4 md:p-8 relative overflow-hidden">

                {/* ── atmospheric background ── */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.12)_0%,_transparent_70%)]" />
                    <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-24 -right-24 w-[400px] h-[400px] bg-indigo-600/8 rounded-full blur-[120px]" />
                    <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -bottom-32 -left-32 w-[450px] h-[450px] bg-purple-600/6 rounded-full blur-[140px]" />
                </div>

                {/* ── centered container card ── */}
                <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
                    className="relative z-10 w-full max-w-4xl bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden"
                >
                    <div className="grid lg:grid-cols-[40%_60%] min-h-[520px]">

                        {/* ── LEFT: branding ── */}
                        <div className="hidden lg:flex flex-col justify-center p-10 relative overflow-hidden bg-gradient-to-br from-indigo-600/20 to-purple-600/10 border-r border-white/[0.06]">
                            {/* inner glow */}
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(99,102,241,0.15)_0%,_transparent_60%)] pointer-events-none" />

                            <div className="relative z-10">
                                <motion.div variants={fadeUp} custom={0} className="flex items-center gap-3 mb-8">
                                    <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                        <Users className="h-5 w-5 text-indigo-400" />
                                    </div>
                                    <span className="text-xl font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                                </motion.div>

                                <motion.h2 variants={fadeUp} custom={1} className="text-2xl font-bold text-white mb-3 leading-tight">
                                    Manage Projects Like Never Before
                                </motion.h2>
                                <motion.p variants={fadeUp} custom={2} className="text-white/60 text-sm mb-8 leading-relaxed">
                                    Collaborate with your team, track time, manage tasks, and deliver projects on time.
                                </motion.p>

                                <div className="space-y-4">
                                    {[
                                        { icon: Briefcase, title: 'Project Management', desc: 'Organize and track all your projects' },
                                        { icon: BarChart3, title: 'Time Tracking', desc: 'Monitor time and generate reports' },
                                        { icon: Users, title: 'Team Collaboration', desc: 'Work seamlessly with your team' },
                                    ].map((item, i) => (
                                        <motion.div key={i} variants={fadeUp} custom={3 + i} className="flex items-center gap-3">
                                            <div className="h-9 w-9 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <item.icon className="h-4 w-4 text-indigo-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                                                <p className="text-xs text-white/40">{item.desc}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ── RIGHT: login form ── */}
                        <div className="flex flex-col justify-center p-8 md:p-10">
                            {/* mobile logo */}
                            <motion.div variants={fadeUp} custom={0} className="lg:hidden flex items-center gap-2 mb-6">
                                <div className="h-9 w-9 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="h-4 w-4 text-indigo-400" />
                                </div>
                                <span className="text-lg font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                            </motion.div>

                            <motion.div variants={fadeUp} custom={1}>
                                <h2 className="text-2xl font-bold text-white mb-1">Welcome Back</h2>
                                <p className="text-white/50 text-sm mb-6">Sign in to your account to continue</p>
                            </motion.div>

                            {/* alerts */}
                            {status && (
                                <motion.div variants={fadeUp} className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                                    <p className="text-emerald-400 text-sm">{status}</p>
                                </motion.div>
                            )}
                            {error && (
                                <motion.div variants={fadeUp} className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <p className="text-red-400 text-sm">{error}</p>
                                </motion.div>
                            )}
                            {flash?.info && (
                                <motion.div variants={fadeUp} className="mb-5 p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                                    <p className="text-indigo-400 text-sm">{flash.info}</p>
                                </motion.div>
                            )}
                            {invitation && (
                                <motion.div variants={fadeUp} className="mb-5 p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                                    <div className="flex items-start gap-3">
                                        <Users className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-blue-400 text-sm font-medium mb-0.5">
                                                You've been invited to join {invitation.workspace?.name}
                                            </p>
                                            <p className="text-blue-400/70 text-xs">
                                                Sign in with your existing account, or create a new one below.
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* form */}
                            <motion.form variants={fadeUp} custom={2} onSubmit={submit} className="space-y-5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className="text-sm font-medium text-white/70">Email address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                        <Input
                                            id="email" type="email" value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="Enter your email"
                                            disabled={!!invitation}
                                            className="pl-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-white/[0.02] disabled:text-white/30 transition-all"
                                        />
                                    </div>
                                    {errors.email && <p className="text-sm text-red-400 mt-1">{errors.email}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className="text-sm font-medium text-white/70">Password</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Enter your password"
                                            className="pl-10 pr-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {errors.password && <p className="text-sm text-red-400 mt-1">{errors.password}</p>}
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="rounded border-white/20 bg-white/5 text-indigo-500 focus:ring-indigo-500/30 focus:ring-2" />
                                        <span className="text-sm text-white/50">Remember me</span>
                                    </label>
                                    <Link href={route('password.request')} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                                        Forgot password?
                                    </Link>
                                </div>

                                <Button type="submit" disabled={processing}
                                    className="w-full h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:scale-[1.02] transition-all duration-300 border-0">
                                    {processing ? 'Signing in...' : 'Sign In'}
                                    {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                                </Button>
                            </motion.form>

                            <motion.div variants={fadeUp} custom={3} className="mt-6 text-center">
                                <p className="text-sm text-white/40">
                                    Don't have an account?{' '}
                                    <Link href={route('register')} className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors">Sign up</Link>
                                </p>
                            </motion.div>

                            <motion.div variants={fadeUp} custom={4} className="mt-8 flex items-center justify-center gap-4 text-xs text-white/25">
                                <Link href="#" className="hover:text-white/50 transition-colors">Privacy Policy</Link>
                                <span>•</span>
                                <Link href="#" className="hover:text-white/50 transition-colors">Terms of Service</Link>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
