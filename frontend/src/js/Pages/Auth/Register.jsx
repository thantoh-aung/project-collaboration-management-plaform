import { Head, Link } from '@inertiajs/react';
import { useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Lock, Mail, User, Users, CheckCircle, Search, Code, ArrowRight, ArrowLeft, Shield, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }),
};

const usageTypes = [
    {
        value: 'client',
        label: 'Client',
        description: 'I want to hire freelancers for my projects',
        icon: Search,
        accent: 'indigo',
    },
    {
        value: 'freelancer',
        label: 'Freelancer',
        description: 'I want to offer my services and find clients',
        icon: Code,
        accent: 'emerald',
    },
];

export default function Register({ invitation, flash }) {
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [passwordFeedback, setPasswordFeedback] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        email: invitation?.email || '',
        password: '',
        password_confirmation: '',
        job_title: '',
        usage_type: invitation ? 'freelancer' : '',
    });

    const checkPasswordStrength = (password) => {
        let strength = 0;
        const feedback = [];
        if (password.length >= 8) { strength += 20; } else { feedback.push('At least 8 characters'); }
        if (/[a-z]/.test(password)) { strength += 20; } else { feedback.push('One lowercase letter'); }
        if (/[A-Z]/.test(password)) { strength += 20; } else { feedback.push('One uppercase letter'); }
        if (/\d/.test(password)) { strength += 20; } else { feedback.push('One number'); }
        if (/[@$!%*?&]/.test(password)) { strength += 20; } else { feedback.push('One special character (@$!%*?&)'); }
        setPasswordStrength(strength);
        setPasswordFeedback(feedback);
    };

    useEffect(() => {
        if (data.password) checkPasswordStrength(data.password);
        else { setPasswordStrength(0); setPasswordFeedback([]); }
    }, [data.password]);

    useEffect(() => {
        window.axios.get('/sanctum/csrf-cookie').then(() => { });
        const interval = setInterval(() => { window.axios.get('/sanctum/csrf-cookie').then(() => { }); }, 2 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const submit = (e) => { e.preventDefault(); post(route('register')); };

    const strengthColor = passwordStrength <= 40 ? 'red' : passwordStrength <= 60 ? 'amber' : passwordStrength <= 80 ? 'indigo' : 'emerald';
    const strengthLabel = passwordStrength <= 40 ? 'Weak' : passwordStrength <= 60 ? 'Fair' : passwordStrength <= 80 ? 'Good' : 'Strong';

    return (
        <>
            <Head title="Sign Up - CollabTool" />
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
                    <div className="grid lg:grid-cols-[40%_60%]">

                        {/* ── LEFT: branding ── */}
                        <div className="hidden lg:flex flex-col justify-center p-10 relative overflow-hidden bg-gradient-to-br from-indigo-600/20 to-purple-600/10 border-r border-white/[0.06]">
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(99,102,241,0.15)_0%,_transparent_60%)] pointer-events-none" />

                            <div className="relative z-10">
                                <motion.div variants={fadeUp} custom={0} className="flex items-center gap-3 mb-8">
                                    <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                        <Users className="h-5 w-5 text-indigo-400" />
                                    </div>
                                    <span className="text-xl font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                                </motion.div>

                                <motion.blockquote variants={fadeUp} custom={1} className="text-xl font-light text-white/80 italic mb-4 leading-snug">
                                    "Simplified Collaboration for Modern Teams"
                                </motion.blockquote>
                                <motion.p variants={fadeUp} custom={2} className="text-white/50 text-sm mb-8 leading-relaxed">
                                    Experience the future of project management with our intuitive platform.
                                </motion.p>

                                <div className="space-y-3">
                                    {['Unlimited projects', 'Real-time collaboration', 'Advanced time tracking', 'No credit card required'].map((item, i) => (
                                        <motion.div key={i} variants={fadeUp} custom={3 + i} className="flex items-center gap-2.5">
                                            <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                                            <span className="text-sm text-white/50">{item}</span>
                                        </motion.div>
                                    ))}
                                </div>

                                <motion.div variants={fadeUp} custom={7} className="mt-8 p-4 bg-white/5 border border-white/10 rounded-xl">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="flex -space-x-2">
                                            <div className="h-7 w-7 rounded-full bg-indigo-500/40 border-2 border-[#0B0F14]" />
                                            <div className="h-7 w-7 rounded-full bg-purple-500/40 border-2 border-[#0B0F14]" />
                                            <div className="h-7 w-7 rounded-full bg-emerald-500/40 border-2 border-[#0B0F14]" />
                                        </div>
                                        <span className="text-xs text-white/40">Join 10,000+ teams</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <svg key={star} className="h-3.5 w-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                        <span className="text-xs text-white/40 ml-1">4.9/5 rating</span>
                                    </div>
                                </motion.div>
                            </div>
                        </div>

                        {/* ── RIGHT: registration form ── */}
                        <div className="flex flex-col justify-center p-8 md:p-10">
                            {/* mobile logo */}
                            <motion.div variants={fadeUp} custom={0} className="lg:hidden flex items-center gap-2 mb-6">
                                <div className="h-9 w-9 bg-indigo-500/20 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="h-4 w-4 text-indigo-400" />
                                </div>
                                <span className="text-lg font-bold text-white">Collab<span className="text-indigo-400">Tool</span></span>
                            </motion.div>

                            <motion.div variants={fadeUp} custom={1}>
                                {invitation ? (
                                    <>
                                        <h2 className="text-2xl font-bold text-white mb-1">Join Your Team</h2>
                                        <p className="text-white/50 text-sm mb-6">
                                            Invited to <span className="font-medium text-indigo-400">{invitation.workspace?.name}</span>. Registering as <span className="font-medium text-indigo-400">Freelancer</span>.
                                        </p>
                                    </>
                                ) : step === 1 ? (
                                    <>
                                        <h2 className="text-2xl font-bold text-white mb-1">How will you use CollabTool?</h2>
                                        <p className="text-white/50 text-sm mb-6">Choose your role to get started</p>
                                    </>
                                ) : (
                                    <>
                                        <h2 className="text-2xl font-bold text-white mb-1">Create Your Account</h2>
                                        <p className="text-white/50 text-sm mb-6">
                                            Signing up as <span className="font-medium text-indigo-400 capitalize">{data.usage_type?.replace('_', ' ')}</span>
                                            <button onClick={() => setStep(1)} className="ml-2 text-xs text-white/30 hover:text-indigo-400 underline transition-colors">Change</button>
                                        </p>
                                    </>
                                )}
                            </motion.div>

                            {/* step indicators */}
                            {!invitation && (
                                <motion.div variants={fadeUp} custom={2} className="flex items-center gap-2 mb-6">
                                    <div className={`h-1.5 w-10 rounded-full transition-all ${step >= 1 ? 'bg-indigo-500' : 'bg-white/10'}`} />
                                    <div className={`h-1.5 w-10 rounded-full transition-all ${step >= 2 ? 'bg-indigo-500' : 'bg-white/10'}`} />
                                </motion.div>
                            )}

                            {/* alerts */}
                            {flash?.info && (
                                <div className="mb-5 p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                                    <p className="text-indigo-400 text-sm">{flash.info}</p>
                                </div>
                            )}
                            {errors.usage_type && (
                                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <p className="text-red-400 text-sm">{errors.usage_type}</p>
                                </div>
                            )}

                            {/* ── Step 1: Choose role ── */}
                            {!invitation && step === 1 && (
                                <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-4">
                                    {usageTypes.map((type) => {
                                        const Icon = type.icon;
                                        const isSelected = data.usage_type === type.value;
                                        const isIndigo = type.accent === 'indigo';
                                        return (
                                            <motion.button
                                                key={type.value}
                                                variants={fadeUp}
                                                type="button"
                                                onClick={() => { setData('usage_type', type.value); setStep(2); }}
                                                className={`w-full p-5 rounded-xl border-2 text-left transition-all duration-300 group ${isSelected
                                                    ? `border-${isIndigo ? 'indigo' : 'emerald'}-500/40 bg-${isIndigo ? 'indigo' : 'emerald'}-500/10`
                                                    : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${isIndigo ? 'bg-indigo-500/20 border border-indigo-500/20' : 'bg-emerald-500/20 border border-emerald-500/20'}`}>
                                                        <Icon className={`h-6 w-6 ${isIndigo ? 'text-indigo-400' : 'text-emerald-400'}`} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-white text-lg">{type.label}</h3>
                                                        <p className="text-sm text-white/40 mt-0.5">{type.description}</p>
                                                    </div>
                                                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${isSelected ? `border-${isIndigo ? 'indigo' : 'emerald'}-500` : 'border-white/20'}`}>
                                                        {isSelected && <div className={`h-2.5 w-2.5 rounded-full ${isIndigo ? 'bg-indigo-500' : 'bg-emerald-500'}`} />}
                                                    </div>
                                                </div>
                                            </motion.button>
                                        );
                                    })}

                                    <div className="mt-6 text-center">
                                        <p className="text-sm text-white/40">
                                            Already have an account?{' '}
                                            <Link href={route('login')} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">Sign in here</Link>
                                        </p>
                                    </div>
                                </motion.div>
                            )}

                            {/* ── Step 2: Registration form ── */}
                            {(step === 2 || invitation) && (
                                <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.06 } } }}>
                                    <motion.form variants={fadeUp} onSubmit={submit} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="first_name" className="text-sm font-medium text-white/70">First Name</Label>
                                                <div className="relative">
                                                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                                    <Input id="first_name" type="text" value={data.first_name}
                                                        onChange={(e) => setData('first_name', e.target.value)} placeholder="John"
                                                        className="pl-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
                                                </div>
                                                {errors.first_name && <p className="text-red-400 text-xs">{errors.first_name}</p>}
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="last_name" className="text-sm font-medium text-white/70">Last Name</Label>
                                                <div className="relative">
                                                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                                    <Input id="last_name" type="text" value={data.last_name}
                                                        onChange={(e) => setData('last_name', e.target.value)} placeholder="Doe"
                                                        className="pl-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
                                                </div>
                                                {errors.last_name && <p className="text-red-400 text-xs">{errors.last_name}</p>}
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="email" className="text-sm font-medium text-white/70">Email</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                                <Input id="email" type="email" value={data.email}
                                                    onChange={(e) => setData('email', e.target.value)} placeholder="john@company.com"
                                                    disabled={!!invitation}
                                                    className="pl-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-white/[0.02] disabled:text-white/30 transition-all" />
                                            </div>
                                            {errors.email && <p className="text-red-400 text-xs">{errors.email}</p>}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="password" className="text-sm font-medium text-white/70">Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                                <Input id="password" type={showPassword ? 'text' : 'password'} value={data.password}
                                                    onChange={(e) => setData('password', e.target.value)} placeholder="••••••••"
                                                    className="pl-10 pr-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
                                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>

                                            {/* Password Strength */}
                                            {data.password && (
                                                <div className="mt-2">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-xs text-white/30">Password Strength</span>
                                                        <span className={`text-xs font-medium ${strengthColor === 'red' ? 'text-red-400' :
                                                                strengthColor === 'amber' ? 'text-amber-400' :
                                                                    strengthColor === 'indigo' ? 'text-indigo-400' : 'text-emerald-400'
                                                            }`}>{strengthLabel}</span>
                                                    </div>
                                                    <div className="w-full bg-white/10 rounded-full h-1.5">
                                                        <div className={`h-1.5 rounded-full transition-all duration-300 ${strengthColor === 'red' ? 'bg-red-500' :
                                                                strengthColor === 'amber' ? 'bg-amber-500' :
                                                                    strengthColor === 'indigo' ? 'bg-indigo-500' : 'bg-emerald-500'
                                                            }`} style={{ width: `${passwordStrength}%` }} />
                                                    </div>
                                                    {passwordFeedback.length > 0 && (
                                                        <div className="mt-2 text-xs text-white/30">
                                                            <p className="font-medium mb-1 text-white/40">Password must contain:</p>
                                                            <ul className="space-y-0.5">
                                                                {passwordFeedback.map((item, index) => (
                                                                    <li key={index} className="flex items-center gap-1.5">
                                                                        <div className="w-1 h-1 bg-white/30 rounded-full" />{item}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="password_confirmation" className="text-sm font-medium text-white/70">Confirm Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                                                <Input id="password_confirmation" type={showConfirmPassword ? 'text' : 'password'}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)} placeholder="••••••••"
                                                    className="pl-10 pr-10 h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder-white/30 focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
                                                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                            {errors.password_confirmation && <p className="text-red-400 text-xs">{errors.password_confirmation}</p>}
                                        </div>

                                        <div className="flex items-center gap-3 pt-1">
                                            {!invitation && (
                                                <Button type="button" variant="ghost" onClick={() => setStep(1)}
                                                    className="text-white/40 hover:text-white hover:bg-white/5 rounded-xl h-11 px-4">
                                                    <ArrowLeft className="h-4 w-4 mr-1" /> Back
                                                </Button>
                                            )}
                                            <Button type="submit" disabled={processing}
                                                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:scale-[1.02] transition-all duration-300 border-0">
                                                {processing ? 'Creating account...' : 'Create Free Account'}
                                                {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </motion.form>

                                    <motion.div variants={fadeUp} className="mt-5 text-center">
                                        <p className="text-sm text-white/40">
                                            Already have an account?{' '}
                                            <Link href={route('login')} className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">Sign in here</Link>
                                        </p>
                                    </motion.div>
                                </motion.div>
                            )}

                            {/* trust badges */}
                            <motion.div variants={fadeUp} custom={5} className="mt-6 flex items-center justify-center gap-3 flex-wrap">
                                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                                    <Shield className="h-3 w-3 mr-1" /> SSL Secured
                                </Badge>
                                <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[10px]">
                                    <CheckCircle className="h-3 w-3 mr-1" /> GDPR Compliant
                                </Badge>
                                <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 text-[10px]">
                                    <Zap className="h-3 w-3 mr-1" /> Free to Start
                                </Badge>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
