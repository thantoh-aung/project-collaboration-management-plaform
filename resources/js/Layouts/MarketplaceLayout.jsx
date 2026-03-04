import { Link, usePage } from '@inertiajs/react';
import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Bell, Search, User, Users, LogOut, Settings, ChevronDown, Code, Menu, X, Home, Briefcase, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import AiChatbot from '@/components/AiChatbot';
import ProfileDrawer from '@/components/Marketplace/ProfileDrawer';
import { useProfile } from '@/context/ProfileContext';

export default function MarketplaceLayout({ children }) {
    const { auth, unread_message_count } = usePage().props;
    const { isOpen, userId, closeProfile } = useProfile();
    const user = auth?.user;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [localUnreadCount, setLocalUnreadCount] = useState(unread_message_count || 0);
    const [avatarKey, setAvatarKey] = useState(0);

    // Listen for messagesRead event to update notification count
    useEffect(() => {
        const handleMessagesRead = (event) => {
            const { chatId, unreadCount } = event.detail;
            setLocalUnreadCount(prevCount => {
                return Math.max(0, prevCount - 1);
            });
        };

        window.addEventListener('messagesRead', handleMessagesRead);
        return () => {
            window.removeEventListener('messagesRead', handleMessagesRead);
        };
    }, []);

    // Update local count when prop changes
    useEffect(() => {
        setLocalUnreadCount(unread_message_count || 0);
    }, [unread_message_count]);

    // Update avatar key when user avatar changes to force image refresh
    useEffect(() => {
        if (user?.avatar_url) {
            setAvatarKey(prev => prev + 1);
        }
    }, [user?.avatar_url]);

    const isFreelancer = user?.usage_type === 'freelancer';
    const isClient = user?.usage_type === 'client';

    // ─── Dynamic Notification Bell ────────────────────────────
    const NotificationBell = () => {
        const [notifs, setNotifs] = useState([]);
        const [unread, setUnread] = useState(0);
        const [open, setOpen] = useState(false);

        const fetchNotifs = useCallback(async () => {
            try {
                const res = await fetch('/api/notifications', { headers: { 'Accept': 'application/json' } });
                if (res.ok) {
                    const data = await res.json();
                    setNotifs(data.notifications || []);
                    setUnread(data.unread_count || 0);
                }
            } catch (e) { /* silent */ }
        }, []);

        useEffect(() => {
            fetchNotifs();
            const interval = setInterval(fetchNotifs, 30000); // poll every 30s
            return () => clearInterval(interval);
        }, [fetchNotifs]);

        const markRead = async (id) => {
            setNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
            setUnread(prev => Math.max(0, prev - 1));
            try { await fetch(`/api/notifications/${id}/read`, { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' } }); } catch (e) { }
        };

        const markAllRead = async () => {
            setNotifs(prev => prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
            setUnread(0);
            try { await fetch('/api/notifications/mark-all-read', { method: 'POST', headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' } }); } catch (e) { }
        };

        const timeAgo = (ts) => {
            if (!ts) return '';
            const diff = Date.now() - new Date(ts).getTime();
            const m = Math.floor(diff / 60000);
            if (m < 1) return 'Just now';
            if (m < 60) return `${m}m ago`;
            const h = Math.floor(m / 60);
            if (h < 24) return `${h}h ago`;
            return `${Math.floor(h / 24)}d ago`;
        };

        return (
            <DropdownMenu open={open} onOpenChange={setOpen}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5">
                        <Bell className="h-5 w-5" />
                        {unread > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-[0_0_6px_rgba(239,68,68,0.5)]">
                                {unread > 9 ? '9+' : unread}
                            </span>
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto bg-[#0B0F14]/95 border-white/10 shadow-2xl backdrop-blur-xl">
                    <DropdownMenuLabel className="flex items-center justify-between text-white">
                        <span>Notifications</span>
                        {unread > 0 && (
                            <button onClick={(e) => { e.stopPropagation(); markAllRead(); }} className="text-xs text-indigo-400 hover:underline font-normal">
                                Mark all read
                            </button>
                        )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {notifs.length === 0 ? (
                        <div className="p-6 text-center text-sm text-white/40">
                            <Bell className="h-6 w-6 mx-auto mb-2 opacity-40" />
                            No notifications
                        </div>
                    ) : (
                        notifs.slice(0, 8).map((n) => (
                            <DropdownMenuItem
                                key={n.id}
                                className={cn("cursor-pointer", !n.read_at && "bg-indigo-500/10")}
                                onClick={() => {
                                    if (!n.read_at) markRead(n.id);
                                    const d = typeof n.data === 'string' ? JSON.parse(n.data) : (n.data || {});
                                    if (d.project_id) window.location.href = `/projects/${d.project_id}/tasks`;
                                }}
                            >
                                <div className="flex items-start gap-3 w-full">
                                    <div className={cn("h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
                                        n.type === 'comment_added' ? 'bg-blue-500/15 text-blue-400' : n.type === 'attachment_added' ? 'bg-emerald-500/15 text-emerald-400' : n.type === 'status_changed' ? 'bg-orange-500/15 text-orange-400' : 'bg-indigo-500/15 text-indigo-400'
                                    )}>
                                        {n.type === 'comment_added' ? <MessageSquare className="h-4 w-4" /> :
                                            n.type === 'status_changed' ? <CheckSquare className="h-4 w-4" /> :
                                                <CheckSquare className="h-4 w-4" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{n.title}</p>
                                        <p className="text-xs text-white/50 truncate">{n.message}</p>
                                        <p className="text-[10px] text-white/30 mt-0.5">{timeAgo(n.created_at)}</p>
                                    </div>
                                    {!n.read_at && <div className="w-2 h-2 bg-indigo-400 rounded-full mt-1.5 flex-shrink-0 shadow-[0_0_4px_rgba(99,102,241,0.6)]" />}
                                </div>
                            </DropdownMenuItem>
                        ))
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="justify-center">
                        <a href="/notifications" className="text-sm text-indigo-400 hover:underline">View all notifications</a>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    };

    return (
        <div className="min-h-screen bg-[#0B0F14] bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-[#0B0F14] to-[#0B0F14] text-white flex flex-col selection:bg-indigo-500/30">
            {/* Navbar */}
            <nav className="bg-[#0B0F14]/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-50 flex-shrink-0 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-14">
                        {/* Left: Logo + Nav */}
                        <div className="flex items-center gap-8">
                            <Link href={route('home')} className="flex items-center gap-2">
                                <div className="h-8 w-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(99,102,241,0.4)]">
                                    <Code className="h-4 w-4 text-white" />
                                </div>
                                <span className="text-lg font-bold text-white hidden sm:block">CollabTool</span>
                            </Link>

                            <div className="hidden md:flex items-center gap-1">
                                <Link href={route('home')} className="px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-indigo-400 hover:bg-white/5 transition-all duration-200">
                                    <Home className="h-4 w-4 inline mr-1.5" />Marketplace
                                </Link>

                                <Link href={route('chats.index')} className="relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-indigo-400 hover:bg-white/5 transition-all duration-200">
                                    <MessageSquare className="h-4 w-4" />
                                    <span>Messages</span>
                                    {localUnreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                                            {localUnreadCount > 99 ? '99+' : localUnreadCount}
                                        </span>
                                    )}
                                </Link>
                                <Link href={route('workspaces.select')} className="px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-indigo-400 hover:bg-white/5 transition-all duration-200">
                                    <Briefcase className="h-4 w-4 inline mr-1.5" />Workspaces
                                </Link>
                            </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-3">
                            <NotificationBell />

                            {/* Profile Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                                >
                                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium overflow-hidden border border-white/10">
                                        {user?.avatar_url ? (
                                            <img
                                                key={`avatar-${user.id}-${avatarKey}`}
                                                src={`${user.avatar_url}?v=${avatarKey}`}
                                                alt={user.name}
                                                className="h-8 w-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            user?.name?.charAt(0)?.toUpperCase() || 'U'
                                        )}
                                    </div>
                                    <span className="text-sm font-medium text-white hidden sm:block">{user?.name}</span>
                                    <ChevronDown className="h-4 w-4 text-white/40 hidden sm:block" />
                                </button>

                                {profileMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setProfileMenuOpen(false)} />
                                        <div className="absolute right-0 mt-2 w-56 bg-[#0F1420]/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-[0_8px_32px_rgba(0,0,0,0.5)] z-50 py-1">
                                            <div className="px-4 py-3 border-b border-white/10">
                                                <p className="text-sm font-medium text-white">{user?.name}</p>
                                                <p className="text-xs text-white/50">{user?.email}</p>
                                                <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400">
                                                    {user?.usage_type?.replace('_', ' ')}
                                                </span>
                                            </div>

                                            {isFreelancer && (
                                                <Link href={route('profile')} className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-indigo-400 transition-colors" onClick={() => setProfileMenuOpen(false)}>
                                                    <Briefcase className="h-4 w-4" />My Freelancer Profile
                                                </Link>
                                            )}
                                            {isClient && (
                                                <Link href={route('client-profile')} className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-indigo-400 transition-colors" onClick={() => setProfileMenuOpen(false)}>
                                                    <User className="h-4 w-4" />My Client Profile
                                                </Link>
                                            )}

                                            <div className="border-t border-white/10 mt-1">
                                                <Link href={route('logout')} method="delete" as="button" className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full transition-colors" onClick={() => setProfileMenuOpen(false)}>
                                                    <LogOut className="h-4 w-4" />Sign Out
                                                </Link>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Mobile menu button */}
                            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-lg text-white/60 hover:bg-white/5">
                                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-white/10 bg-[#0B0F14]/95 backdrop-blur-md px-4 py-3 space-y-1">
                        <Link href={route('home')} className="block px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white">Marketplace</Link>
                        <Link href={route('chats.index')} className="relative flex items-center px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white">
                            <span>Messages</span>
                            {localUnreadCount > 0 && (
                                <span className="ml-2 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium shadow-[0_0_6px_rgba(239,68,68,0.5)]">
                                    {localUnreadCount > 99 ? '99+' : localUnreadCount}
                                </span>
                            )}
                        </Link>
                        <Link href={route('workspaces.select')} className="block px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white">Workspaces</Link>
                    </div>
                )}
            </nav>

            {/* Page Content */}
            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="bg-[#0B0F14]/80 backdrop-blur-md border-t border-white/10 mt-8 flex-shrink-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-[0_0_8px_rgba(99,102,241,0.3)]">
                                <Code className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-sm font-semibold text-white">CollabTool</span>
                        </div>
                        <p className="text-xs text-white/40">&copy; {new Date().getFullYear()} CollabTool. All rights reserved.</p>
                    </div>
                </div>
            </footer>

            {/* AI Chatbot - Available on all marketplace pages */}
            <AiChatbot />

            {/* Profile Drawer */}
            <ProfileDrawer
                isOpen={isOpen}
                onClose={closeProfile}
                userId={userId}
            />
        </div>
    );
}
