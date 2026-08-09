import { Head, Link, router, usePage } from '@inertiajs/react';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import { MessageSquare, Clock, CheckCircle2, ArrowRight, Search, Users, Briefcase, Trash2 } from 'lucide-react';
import ProfileDrawer from '@/components/Marketplace/ProfileDrawer';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

const statusMap = {
    open: { label: 'Active', color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20', icon: MessageSquare },
    converted_to_workspace: { label: 'Converted', color: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20', icon: CheckCircle2 },
};

export default function ChatList({ chats }) {
    const { auth } = usePage().props;
    const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [chatsState, setChatsState] = useState(chats || []);

    useEffect(() => {
        const handleMessagesRead = (event) => {
            const { chatId, chatType, unreadCount } = event.detail;
            setChatsState(prevChats => prevChats.map(chat =>
                (chat.id === chatId && chat.chat_type === chatType) ? { ...chat, unread_count: unreadCount } : chat
            ));
        };
        window.addEventListener('messagesRead', handleMessagesRead);
        return () => window.removeEventListener('messagesRead', handleMessagesRead);
    }, []);

    useEffect(() => { setChatsState(chats || []); }, [chats]);

    const filteredChats = chatsState?.filter(chat => {
        const otherUser = chat.other_user;
        const matchesSearch = !searchQuery ||
            otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            chat.messages?.[0]?.body?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = activeFilter === 'all' || chat.category === activeFilter;
        return matchesSearch && matchesFilter;
    }) || [];

    const totalUnread = chatsState?.reduce((sum, chat) => sum + (chat.unread_count || 0), 0) || 0;

    const openProfileDrawer = (userId) => {
        setSelectedUserId(userId);
        setProfileDrawerOpen(true);
    };

    const deleteChat = (chatId, e) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this chat?')) {
            router.delete(route('chats.delete', chatId), {
                onSuccess: (page) => {
                    if (page.props.redirect) window.location.href = page.props.redirect;
                    else window.location.reload();
                },
                onError: (errors) => alert('Error deleting chat: ' + (errors.message || 'Unknown error')),
            });
        }
    };

    return (
        <MarketplaceLayout>
            <Head title="Messages" />

            <div className="min-h-screen">
                {/* ── Header ── */}
                <div className="border-b border-white/[0.06] bg-white/[0.02] backdrop-blur-xl sticky top-0 z-40">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white tracking-tight">Messages</h1>
                                <p className="text-white/30 text-sm mt-1">Connect with clients and freelancers</p>
                            </div>
                            <div className="hidden lg:flex items-center gap-3">
                                <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-4 py-2.5 rounded-xl flex items-center gap-3 backdrop-blur-sm">
                                    <MessageSquare className="h-4 w-4" />
                                    <div>
                                        <p className="text-[10px] text-indigo-400/50 uppercase tracking-wider font-bold">Chats</p>
                                        <p className="text-lg font-bold leading-none">{chats?.length || 0}</p>
                                    </div>
                                </div>
                                {totalUnread > 0 && (
                                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2.5 rounded-xl flex items-center gap-3 backdrop-blur-sm">
                                        <div className="h-2 w-2 bg-red-400 rounded-full animate-pulse"></div>
                                        <div>
                                            <p className="text-[10px] text-red-400/50 uppercase tracking-wider font-bold">Unread</p>
                                            <p className="text-lg font-bold leading-none">{totalUnread}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Search & Filters ── */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
                            <input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full pl-10 h-11 bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/20 rounded-xl text-sm focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 transition-all outline-none backdrop-blur-sm"
                            />
                        </div>
                        <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl p-1 border border-white/[0.06]">
                            {[
                                { key: 'all', label: 'All Messages' },
                                { key: 'collaborator', label: 'Collaborators' },
                            ].map((filter) => {
                                const count = filter.key === 'all'
                                    ? chatsState?.length
                                    : chatsState?.filter(c => c.category === filter.key).length;
                                return (
                                    <button
                                        key={filter.key}
                                        onClick={() => setActiveFilter(filter.key)}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeFilter === filter.key
                                                ? 'bg-white/[0.08] text-white shadow-sm'
                                                : 'text-white/30 hover:text-white/50'
                                            }`}
                                    >
                                        {filter.label}
                                        {count > 0 && (
                                            <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] ${activeFilter === filter.key
                                                    ? 'bg-indigo-500/20 text-indigo-400'
                                                    : 'bg-white/[0.06] text-white/20'
                                                }`}>
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* ── Chat List ── */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                    {filteredChats.length > 0 ? (
                        <div className="grid gap-3">
                            {filteredChats.map((chat) => {
                                const status = statusMap[chat.status] || statusMap.open;
                                const StatusIcon = status.icon;
                                const otherUser = chat.other_user;
                                const lastMessage = chat.messages?.[0];
                                const jobTitle = otherUser?.job_title;

                                return (
                                    <Link
                                        key={`${chat.chat_type}-${chat.id}`}
                                        href={chat.chat_type === 'collaboration'
                                            ? route('collaborations.show', chat.id)
                                            : route('chats.show', chat.id)}
                                        className="group bg-white/[0.03] backdrop-blur-sm rounded-xl border border-white/[0.06] hover:border-indigo-500/30 hover:bg-white/[0.05] transition-all duration-300 overflow-hidden"
                                    >
                                        <div className="p-5">
                                            <div className="flex items-start gap-4">
                                                {/* Avatar */}
                                                <div className="relative">
                                                    <div
                                                        className="h-12 w-12 rounded-full bg-indigo-500/15 flex items-center justify-center text-white font-bold text-base flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-indigo-400/30 transition-all group-hover:scale-105 overflow-hidden border border-indigo-500/20"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            openProfileDrawer(otherUser.id);
                                                        }}
                                                    >
                                                        {otherUser?.avatar_url ? (
                                                            <img src={`${otherUser.avatar_url}?t=${Date.now()}`} alt={otherUser.name} className="h-12 w-12 rounded-full object-cover" />
                                                        ) : (
                                                            otherUser?.name?.charAt(0)?.toUpperCase() || '?'
                                                        )}
                                                    </div>
                                                    {chat.unread_count > 0 && (
                                                        <div className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg shadow-red-500/30">
                                                            {chat.unread_count > 99 ? '99+' : chat.unread_count}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between mb-1.5">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                                                                    {otherUser?.name || 'Unknown User'}
                                                                </h3>
                                                                {jobTitle && (
                                                                    <span className="text-[11px] text-white/20 font-medium">{jobTitle}</span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${status.color}`}>
                                                                    <StatusIcon className="h-2.5 w-2.5" />
                                                                    {status.label}
                                                                </span>
                                                                {chat.status === 'converted_to_workspace' && (
                                                                    <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400/60 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                                                                        <Briefcase className="h-2.5 w-2.5" />
                                                                        Workspace
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col items-end gap-2 ml-4">
                                                            <button
                                                                onClick={(e) => deleteChat(chat.id, e)}
                                                                className="p-1.5 rounded-lg text-white/10 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                                                title="Delete chat"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                            {chat.last_message_at && (
                                                                <span className="text-[10px] text-white/15 flex items-center gap-1">
                                                                    <Clock className="h-2.5 w-2.5" />
                                                                    {new Date(chat.last_message_at).toLocaleDateString(undefined, {
                                                                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                                    })}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p className="text-white/25 text-xs leading-relaxed line-clamp-1 mt-1">
                                                        {lastMessage ? (
                                                            <span className={chat.unread_count > 0 ? 'font-bold text-white/50' : ''}>
                                                                {lastMessage.body}
                                                            </span>
                                                        ) : (
                                                            <span className="text-white/10 italic">No messages yet</span>
                                                        )}
                                                    </p>
                                                </div>

                                                {/* Arrow */}
                                                <div className="flex items-center self-center">
                                                    <ArrowRight className="h-4 w-4 text-white/5 group-hover:text-indigo-400/50 group-hover:translate-x-1 transition-all" />
                                                </div>
                                            </div>
                                        </div>

                                        {chat.status === 'converted_to_workspace' && (
                                            <div className="bg-indigo-500/5 px-5 py-2.5 border-t border-indigo-500/10">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-xs text-indigo-400/60">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        <span className="font-bold">Workspace Created</span>
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            window.location.href = route('dashboard');
                                                        }}
                                                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                                                    >
                                                        Go to Workspace →
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-12 max-w-2xl mx-auto">
                                <div className="h-20 w-20 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
                                    <MessageSquare className="h-10 w-10 text-indigo-400/40" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">
                                    {searchQuery ? 'No conversations found' : 'No conversations yet'}
                                </h3>
                                <p className="text-white/25 text-sm mb-8 max-w-md mx-auto">
                                    {searchQuery
                                        ? 'Try adjusting your search or filters.'
                                        : 'Browse the marketplace to find talented freelancers and start meaningful conversations.'}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    {searchQuery && (
                                        <Button onClick={() => setSearchQuery('')} variant="ghost" className="rounded-xl text-white/30 hover:text-white hover:bg-white/[0.06]">
                                            Clear Search
                                        </Button>
                                    )}
                                    <Link href={route('home')}>
                                        <Button className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/20">
                                            <Search className="h-4 w-4 mr-2" />
                                            Browse Marketplace
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ProfileDrawer
                isOpen={profileDrawerOpen}
                onClose={() => { setProfileDrawerOpen(false); setSelectedUserId(null); }}
                userId={selectedUserId}
            />
        </MarketplaceLayout>
    );
}
