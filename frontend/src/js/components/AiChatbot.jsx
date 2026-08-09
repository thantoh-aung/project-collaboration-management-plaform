import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useWorkspace } from '@/Context/WorkspaceContext';
import axios from 'axios';

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('aiChatHistory');
    if (saved) { const parsed = JSON.parse(saved); return parsed.map(m => ({ ...m, timestamp: new Date(m.timestamp) })); }
    return [{ role: 'assistant', content: 'Hi! I\'m your AI assistant. I can help you with tasks, projects, and answer questions about the system. How can I help you today?', timestamp: new Date() }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { userRole } = useWorkspace();

  useEffect(() => { localStorage.setItem('aiChatHistory', JSON.stringify(messages)); }, [messages]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const clearChatHistory = () => {
    const def = { role: 'assistant', content: 'Hi! I\'m your AI assistant. I can help you with tasks, projects, and answer questions about the system. How can I help you today?', timestamp: new Date() };
    setMessages([def]); localStorage.setItem('aiChatHistory', JSON.stringify([def]));
  };


  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const content = input.trim();
    setMessages(p => [...p, { role: 'user', content, timestamp: new Date() }]);
    setInput(''); setIsLoading(true);
    try {
      await axios.get('/sanctum/csrf-cookie');
      const res = await axios.post('/marketplace/api/ai/chat', { message: input.trim(), conversation_history: messages.slice(-10) });
      setMessages(p => [...p, { role: 'assistant', content: res.data.message, timestamp: new Date() }]);
    } catch (error) {
      let msg = 'Sorry, I encountered an error. Please try again.';
      if (error.response?.data?.message) { msg = error.response.data.message; if (msg.includes('CSRF token mismatch')) msg = 'Session expired. Please refresh.'; }
      else if (error.message) msg = `Error: ${error.message}`;
      setMessages(p => [...p, { role: 'assistant', content: msg, timestamp: new Date() }]);
    } finally { setIsLoading(false); }
  };

  const handleKeyPress = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };
  const quickQuestions = ["How do I create a task?", "How do I assign a task?", "What are the user roles?", "How do I add comments?"];

  return (
    <>
      {/* Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-6 h-14 w-14 rounded-full shadow-2xl shadow-indigo-500/30 z-50 bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center transition-all duration-300 hover:scale-110 border border-indigo-400/30"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-[380px] h-[600px] z-50 flex flex-col rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/60"
          style={{ background: 'rgba(11, 15, 20, 0.97)', backdropFilter: 'blur(24px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(99,102,241,0.05) 100%)' }}
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Sparkles className="h-4 w-4 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">AI Assistant</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-[11px] text-white/40 font-medium">Always here to help</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={clearChatHistory}
                className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors text-white/40 hover:text-white"
                title="Clear chat"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors text-white/40 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar className="h-7 w-7 flex-shrink-0">
                    <AvatarFallback className={msg.role === 'user'
                      ? 'bg-indigo-500/30 text-indigo-300 text-xs font-bold border border-indigo-500/30'
                      : 'bg-white/10 text-white/60 text-xs font-bold border border-white/10'
                    }>
                      {msg.role === 'user' ? 'U' : 'AI'}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`rounded-xl px-3 py-2 text-sm ${msg.role === 'user'
                    ? 'bg-indigo-600/80 text-white border border-indigo-500/30 shadow-lg shadow-indigo-500/10'
                    : 'bg-white/[0.05] text-white/90 border border-white/[0.08]'
                    }`}>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    <span className={`text-[10px] mt-1 block ${msg.role === 'user' ? 'text-indigo-300/60' : 'text-white/30'}`}>
                      {msg.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-2 max-w-[85%]">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-white/10 text-white/60 text-xs border border-white/10">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions */}
          {messages.length === 1 && (
            <div className="px-4 py-3 border-t border-white/[0.06]">
              <p className="text-[11px] text-white/30 font-medium mb-2 uppercase tracking-wider">Quick questions</p>
              <div className="flex flex-wrap gap-1.5">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.08] hover:border-indigo-500/30 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="px-4 py-3 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                disabled={isLoading}
                className="flex-1 h-9 px-3 text-sm rounded-lg bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 focus:outline-none focus:border-indigo-500/40 focus:bg-white/[0.06] transition-all"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="h-9 w-9 rounded-lg flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
              >
                {isLoading ? <Loader2 className="h-4 w-4 text-white animate-spin" /> : <Send className="h-4 w-4 text-white" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
