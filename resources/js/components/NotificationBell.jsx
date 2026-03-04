import React, { useState, useCallback, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Bell, MessageSquare, CheckSquare, Briefcase, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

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
        try {
            await fetch(`/api/notifications/${id}/read`, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
        } catch (e) { }
    };

    const markAllRead = async () => {
        setNotifs(prev => prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
        setUnread(0);
        try {
            await fetch('/api/notifications/mark-all-read', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
        } catch (e) { }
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
                <Button variant="ghost" size="icon" className="relative text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]">
                    <Bell className="h-5 w-5" />
                    {unread > 0 && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            {unread > 9 ? '9+' : unread}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 bg-white border border-[#E2E8F0] z-50 p-0 overflow-hidden">
                <div className="p-3 border-b border-[#F1F5F9] bg-[#F8FAFC]">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#0F172A]">Notifications</span>
                        <button
                            onClick={(e) => { e.stopPropagation(); markAllRead(); }}
                            className={cn(
                                "text-xs font-semibold px-2 py-1 rounded transition-colors",
                                unread > 0 ? "text-[#4F46E5] hover:bg-indigo-50" : "text-[#94A3B8] cursor-not-allowed"
                            )}
                            disabled={unread === 0}
                        >
                            Mark all as read
                        </button>
                    </div>
                </div>
                <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                    {notifs.length === 0 ? (
                        <div className="p-6 text-center text-sm text-[#94A3B8]">
                            <Bell className="h-6 w-6 mx-auto mb-2 opacity-40" />
                            No notifications
                        </div>
                    ) : (
                        notifs.map((n) => (
                            <div
                                key={n.id}
                                className={cn(
                                    "group flex items-start gap-3 px-4 py-3 border-b border-[#F1F5F9] last:border-0 hover:bg-[#F8FAFC] transition-colors relative",
                                    !n.read_at && "bg-[rgba(79,70,229,0.04)]"
                                )}
                            >
                                <div
                                    className="flex-shrink-0 cursor-pointer"
                                    onClick={() => {
                                        if (!n.read_at) markRead(n.id);
                                        const d = typeof n.data === 'string' ? JSON.parse(n.data) : (n.data || {});
                                        if (d.type === 'proposal_submitted' && d.project_id) {
                                            window.location.href = `/marketplace?project_id=${d.project_id}&tab=applicants&proposal_id=${d.proposal_id}`;
                                            return;
                                        }
                                        if (d.project_id) window.location.href = `/projects/${d.project_id}/tasks`;
                                        if (d.workspace_id) window.location.href = `/workspaces/${d.workspace_id}`;
                                        if (d.collaboration_id) window.location.href = `/marketplace/collaborations/${d.collaboration_id}`;
                                    }}
                                >
                                    <div className={cn("h-8 w-8 rounded-full flex items-center justify-center",
                                        n.type === 'comment_added' ? 'bg-blue-50 text-blue-600' :
                                            n.type === 'attachment_added' ? 'bg-emerald-50 text-emerald-600' :
                                                n.type === 'status_changed' ? 'bg-orange-50 text-orange-600' :
                                                    n.type === 'workspace_created' ? 'bg-purple-50 text-purple-600' :
                                                        n.type === 'collaboration_started' ? 'bg-pink-50 text-pink-600' :
                                                            'bg-indigo-50 text-indigo-600'
                                    )}>
                                        {n.type === 'comment_added' ? <MessageSquare className="h-4 w-4" /> :
                                            n.type === 'workspace_created' ? <Briefcase className="h-4 w-4" /> :
                                                n.type === 'collaboration_started' ? <Users className="h-4 w-4" /> :
                                                    <CheckSquare className="h-4 w-4" />}
                                    </div>
                                </div>

                                <div
                                    className="flex-1 min-w-0 text-left cursor-pointer"
                                    onClick={() => {
                                        if (!n.read_at) markRead(n.id);
                                        const d = typeof n.data === 'string' ? JSON.parse(n.data) : (n.data || {});
                                        if (d.type === 'proposal_submitted' && d.project_id) {
                                            window.location.href = `/marketplace?project_id=${d.project_id}&tab=applicants&proposal_id=${d.proposal_id}`;
                                            return;
                                        }
                                        if (d.project_id) window.location.href = `/projects/${d.project_id}/tasks`;
                                        if (d.workspace_id) window.location.href = `/workspaces/${d.workspace_id}`;
                                        if (d.collaboration_id) window.location.href = `/marketplace/collaborations/${d.collaboration_id}`;
                                    }}
                                >
                                    <p className="text-sm font-semibold text-[#0F172A] truncate">{n.title || 'Notification'}</p>
                                    <p className="text-xs text-[#64748B] line-clamp-2 mt-0.5">{n.message || n.data?.message || 'New notification'}</p>
                                    <p className="text-[10px] text-[#94A3B8] mt-1">{timeAgo(n.created_at)}</p>
                                </div>

                                <div className="flex flex-col items-center justify-center gap-2 flex-shrink-0 min-w-[24px]">
                                    {!n.read_at && (
                                        <>
                                            <div className="w-2 h-2 bg-[#4F46E5] rounded-full mt-1.5" />
                                            <button
                                                onClick={(e) => { e.stopPropagation(); markRead(n.id); }}
                                                className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#4F46E5] hover:bg-white border border-transparent hover:border-[#E2E8F0] transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                                                title="Mark as read"
                                            >
                                                <CheckSquare className="h-4 w-4" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu >
    );
};

export default NotificationBell;
