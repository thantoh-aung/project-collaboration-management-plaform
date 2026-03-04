import { Head, Link, usePage, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import MarketplaceLayout from '@/layouts/MarketplaceLayout';
import ChatBubble from '@/components/Marketplace/ChatBubble';
import { useProfile } from '@/context/ProfileContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Send, Paperclip, Rocket, Lock, Trash2, Mic, Square, X, Briefcase } from 'lucide-react';
import axios from 'axios';

const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default function ChatPage({ chat, messages: initialMessages, currentUserId }) {
    const { auth } = usePage().props;

    const [messages, setMessages] = useState(initialMessages || []);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [uploading, setUploading] = useState(false);
    const { openProfile } = useProfile();
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioBlob, setAudioBlob] = useState(null);
    const [selectedImages, setSelectedImages] = useState([]);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const recordingIntervalRef = useRef(null);

    const openProfileDrawer = (userId) => openProfile(userId);

    const deleteWorkspace = () => {
        if (!chat.workspace) return;
        if (confirm('Are you sure you want to delete this workspace? This will permanently delete all projects, tasks, and data.')) {
            window.axios.delete(`/workspaces/${chat.workspace.id}`)
                .then(response => {
                    if (response.data?.redirect) window.location.href = response.data.redirect;
                    else window.location.reload();
                })
                .catch(error => {
                    let errorMessage = 'Unknown error occurred';
                    if (error.response?.data?.message) errorMessage = error.response.data.message;
                    else if (error.message) errorMessage = error.message;
                    alert('Error deleting workspace: ' + errorMessage);
                });
        }
    };

    const deleteChat = () => {
        if (confirm('Are you sure you want to delete this chat?')) {
            router.delete(route('chats.delete', chat.id), {
                onSuccess: (page) => {
                    if (page.props.redirect) window.location.href = page.props.redirect;
                    else router.visit(route('chats.index'));
                },
                onError: (errors) => alert('Error deleting chat: ' + (errors.message || 'Unknown error')),
            });
        }
    };

    const isFreelancer = chat.freelancer_id === currentUserId;
    const isOpen = chat.status !== 'closed';
    const otherUser = isFreelancer ? chat.client : chat.freelancer;

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    useEffect(() => {
        if (chat && currentUserId) markMessagesAsRead();
    }, [chat?.id, currentUserId]);

    const markMessagesAsRead = async () => {
        try {
            await axios.post(route('chats.mark-read', chat.id));
            window.dispatchEvent(new CustomEvent('messagesRead', { detail: { chatId: chat.id, chatType: 'pre_project', unreadCount: 0 } }));
        } catch (error) { /* silently fail */ }
    };

    useEffect(() => {
        return () => selectedImages.forEach(img => { if (img.preview) URL.revokeObjectURL(img.preview); });
    }, [selectedImages]);

    useEffect(() => {
        return () => {
            if (isRecording && mediaRecorderRef.current) mediaRecorderRef.current.stop();
            if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
        };
    }, [isRecording]);

    const sendMessage = async () => {
        const body = newMessage.trim();
        if (!body || sending) return;
        setSending(true);
        setNewMessage('');
        try {
            const { data } = await axios.post(route('chats.message', chat.id), { body });
            setMessages(prev => [...prev, data]);
        } catch (err) {
            setNewMessage(body);
        } finally {
            setSending(false);
        }
    };

    const uploadFile = async (file) => {
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const { data } = await axios.post(route('chats.upload', chat.id), formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setMessages(prev => [...prev, data]);
        } catch (err) { /* silently fail */ }
        finally { setUploading(false); }
    };

    const handleImageSelect = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        const imageFiles = files.filter(file => file.type?.startsWith('image/'));
        const nonImageFiles = files.filter(file => !file.type?.startsWith('image/'));
        for (const file of nonImageFiles) await uploadFile(file);
        if (imageFiles.length > 0) {
            const newImages = imageFiles.map(file => ({ file, preview: URL.createObjectURL(file) }));
            setSelectedImages(prev => [...prev, ...newImages]);
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSendImages = async () => {
        if (selectedImages.length === 0 || uploading) return;
        setUploading(true);
        const formData = new FormData();
        selectedImages.forEach((img) => formData.append(`images[]`, img.file));
        try {
            const { data } = await axios.post(route('chats.upload-multiple', chat.id), formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (Array.isArray(data)) setMessages(prev => [...prev, ...data]);
            else setMessages(prev => [...prev, data]);
        } catch (err) { /* silently fail */ }
        finally {
            setUploading(false);
            selectedImages.forEach(img => { if (img.preview) URL.revokeObjectURL(img.preview); });
            setSelectedImages([]);
        }
    };

    const handleRemoveSelectedImage = (indexToRemove) => {
        setSelectedImages(prev => {
            const removedImage = prev[indexToRemove];
            if (removedImage?.preview) URL.revokeObjectURL(removedImage.preview);
            return prev.filter((_, index) => index !== indexToRemove);
        });
    };

    const handleRemoveAllImages = () => {
        selectedImages.forEach(img => { if (img.preview) URL.revokeObjectURL(img.preview); });
        setSelectedImages([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            const audioChunks = [];
            mediaRecorder.ondataavailable = (event) => audioChunks.push(event.data);
            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunks, { type: 'audio/webm' });
                setAudioBlob(blob);
                stream.getTracks().forEach(track => track.stop());
            };
            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            recordingIntervalRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        } catch (err) { alert('Could not access microphone. Please check your permissions.'); }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
        }
    };

    const sendVoiceMessage = async () => {
        if (!audioBlob) return;
        setSending(true);
        const formData = new FormData();
        formData.append('voice', audioBlob, `voice_${Date.now()}.webm`);
        try {
            const { data } = await axios.post(route('chats.voice', chat.id), formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setMessages(prev => [...prev, data]);
            setAudioBlob(null);
            setRecordingTime(0);
        } catch (err) { /* silently fail */ }
        finally { setSending(false); }
    };

    const cancelRecording = () => { setAudioBlob(null); setRecordingTime(0); };

    return (
        <MarketplaceLayout>
            <Head title={`Chat with ${otherUser?.name}`} />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="bg-[#0B0F14]/90 backdrop-blur-2xl rounded-2xl border border-white/[0.06] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.5)]" style={{ height: 'calc(100vh - 140px)' }}>

                    {/* ── Chat Header ── */}
                    <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.03]">
                        <div className="flex items-center gap-3">
                                <button
                                    onClick={() => router.visit(route('chats.index'))}
                                className="p-2 rounded-xl hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                            <div
                                className="h-10 w-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-white font-bold flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-indigo-400/40 transition-all overflow-hidden border border-indigo-500/30"
                                onClick={() => openProfileDrawer(otherUser.id)}
                            >
                                {otherUser?.avatar_url ? (
                                    <img src={`${otherUser.avatar_url}?t=${Date.now()}`} alt={otherUser.name} className="h-10 w-10 rounded-full object-cover" />
                                ) : (
                                    otherUser?.name?.charAt(0)?.toUpperCase() || '?'
                                )}
                            </div>
                            <div>
                                <h2 className="font-bold text-white text-sm tracking-tight">{otherUser?.name}</h2>
                                <p className="text-[11px] text-white/30">
                                    {isFreelancer
                                        ? (otherUser?.job_title || chat.client?.client_profile?.company_name || 'Client')
                                        : (otherUser?.job_title || chat.freelancer?.freelancer_profile?.title || 'Freelancer')
                                    }
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={deleteChat}
                                className="p-2 rounded-xl text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete conversation"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* ── Workspace Banner ── */}
                    {chat.status === 'converted_to_workspace' && (
                        <div className="px-5 py-2.5 text-sm font-medium flex items-center gap-2 bg-indigo-500/10 text-indigo-400 border-b border-indigo-500/10">
                            <Rocket className="h-4 w-4" />
                            <span className="text-white/40 font-normal text-xs">Workspace created!</span>
                            <div className="ml-auto flex items-center gap-3">
                                {chat.workspace?.owner_id === auth?.user?.id && (
                                    <button
                                        onClick={deleteWorkspace}
                                        className="text-red-400 hover:text-red-300 font-medium text-xs flex items-center gap-1 hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                        Delete
                                    </button>
                                )}
                                <button
                                    onClick={() => router.visit(route('dashboard'))}
                                    className="text-indigo-400 hover:text-indigo-300 font-bold text-xs"
                                >
                                    Go to Workspace →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Messages ── */}
                    <div className="flex-1 overflow-y-auto px-5 py-4 custom-scrollbar">
                        {messages.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="h-16 w-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                                    <Send className="h-7 w-7 text-white/10" />
                                </div>
                                <p className="text-sm text-white/20 font-medium">No messages yet</p>
                                <p className="text-xs text-white/10 mt-1">Start the conversation!</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <ChatBubble
                                    key={msg.id}
                                    message={msg}
                                    isOwn={msg.sender_id === currentUserId}
                                    openProfileDrawer={openProfileDrawer}
                                />
                            ))
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* ── Input Area ── */}
                    {isOpen ? (
                        <div className="px-5 py-3.5 border-t border-white/[0.06] bg-white/[0.02]">
                            {/* Selected Images Preview */}
                            {selectedImages.length > 0 && (
                                <div className="mb-3 rounded-xl border border-white/[0.08] p-3 bg-white/[0.03]">
                                    <div className="grid grid-cols-2 gap-2 mb-3">
                                        {selectedImages.map((img, index) => (
                                            <div key={index} className="relative group rounded-lg overflow-hidden">
                                                <img src={img.preview} alt={img.file.name} className="w-full h-32 object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveSelectedImage(index)}
                                                    className="absolute top-1.5 right-1.5 bg-black/60 backdrop-blur-sm text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button type="button" onClick={handleSendImages} disabled={uploading || sending || isRecording} className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs">
                                            {uploading ? `Sending ${selectedImages.length}...` : `Send ${selectedImages.length} ${selectedImages.length === 1 ? 'image' : 'images'}`}
                                        </Button>
                                        <Button type="button" variant="ghost" onClick={handleRemoveAllImages} disabled={uploading || sending} className="h-9 px-4 rounded-xl text-white/30 hover:text-white hover:bg-white/[0.06] text-xs">
                                            Remove All
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Voice Recording Preview */}
                            {audioBlob && !isRecording && (
                                <div className="mb-3 p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-indigo-500/30 rounded-full flex items-center justify-center border border-indigo-500/30">
                                                <Mic className="h-4 w-4 text-indigo-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white">Voice Message</p>
                                                <p className="text-xs text-indigo-400/60">{formatTime(recordingTime)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={sendVoiceMessage} disabled={sending} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition-colors">
                                                {sending ? 'Sending...' : 'Send'}
                                            </button>
                                            <button onClick={cancelRecording} className="p-1.5 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Recording Indicator */}
                            {isRecording && (
                                <div className="mb-3 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-red-500/30 rounded-full flex items-center justify-center animate-pulse border border-red-500/30">
                                                <Mic className="h-4 w-4 text-red-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white">Recording...</p>
                                                <p className="text-xs text-red-400/60">{formatTime(recordingTime)}</p>
                                            </div>
                                        </div>
                                        <button onClick={stopRecording} className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors border border-red-500/20">
                                            <Square className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Message Input */}
                            <div className="flex items-center gap-2">
                                <input type="file" ref={fileInputRef} onChange={handleImageSelect} className="hidden" multiple accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar,.xls,.xlsx,.ppt,.pptx" />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading || isRecording || selectedImages.length > 0}
                                    className="p-2.5 rounded-xl text-white/20 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors disabled:opacity-30"
                                >
                                    <Paperclip className="h-5 w-5" />
                                </button>
                                {!isRecording && !audioBlob && (
                                    <button
                                        type="button"
                                        onClick={startRecording}
                                        disabled={sending || uploading}
                                        className="p-2.5 rounded-xl text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                                        title="Record voice message"
                                    >
                                        <Mic className="h-5 w-5" />
                                    </button>
                                )}
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                                    placeholder="Type a message..."
                                    className="flex-1 h-11 px-4 rounded-xl border border-white/[0.08] bg-white/[0.04] text-sm text-white placeholder-white/20 focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 transition-all outline-none backdrop-blur-sm"
                                    disabled={sending || isRecording || uploading}
                                />
                                <Button
                                    onClick={sendMessage}
                                    disabled={!newMessage.trim() || sending || isRecording}
                                    className="h-11 w-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 p-0 shadow-lg shadow-indigo-600/20 disabled:opacity-30 active:scale-95 transition-all"
                                >
                                    <Send className="h-4.5 w-4.5" />
                                </Button>
                            </div>
                            {uploading && <p className="text-xs text-indigo-400/60 mt-1.5 ml-12">Uploading file...</p>}
                        </div>
                    ) : (
                        <div className="px-5 py-5 border-t border-white/[0.06] bg-white/[0.02] text-center">
                            <Lock className="h-6 w-6 text-white/10 mx-auto mb-2" />
                            <p className="text-sm text-white/20 font-medium">This conversation has been closed.</p>
                        </div>
                    )}
                </div>
            </div>
        </MarketplaceLayout>
    );
}
