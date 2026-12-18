import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatRole, ChatModel, ParsedConfig } from '../types';
import { 
  X, 
  Send, 
  Sparkles, 
  Loader2, 
  Bot, 
  User, 
  Trash2, 
  Volume2, 
  Check, 
  Copy, 
  ShieldAlert, 
  Zap, 
  BrainCircuit,
  MessageSquare
} from 'lucide-react';

interface GeminiChatModalProps {
  onClose: () => void;
  initialConfigToAnalyze?: ParsedConfig | null;
  onPlayTTS?: (text: string) => void;
}

export const GeminiChatModal: React.FC<GeminiChatModalProps> = ({
  onClose,
  initialConfigToAnalyze,
  onPlayTTS,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: 'سلام! من دستیار هوشمند و مشاور شبکه ConfigHub هستم. می‌تونید درباره عملکرد پروتکل‌های VLESS Reality، رفع خطای اتصال، بهینه‌سازی پینگ یا تحلیل کانفیگ‌ها از من بپرسید.',
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.5-flash',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<ChatRole>('network_expert');
  const [selectedModel, setSelectedModel] = useState<ChatModel>('gemini-3.5-flash');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // If a config was passed for analysis, insert a prompt automatically
  useEffect(() => {
    if (initialConfigToAnalyze) {
      const prompt = `لطفاً این کانفیگ را تحلیل کن:
- پروتکل: ${initialConfigToAnalyze.protocol.toUpperCase()}
- نام: ${initialConfigToAnalyze.name}
- هاست: ${initialConfigToAnalyze.server}
- پورت: ${initialConfigToAnalyze.port}
- امنیت: ${initialConfigToAnalyze.security || 'none'}
- شبکه انتقال: ${initialConfigToAnalyze.transport}
- SNI: ${initialConfigToAnalyze.sni || 'ندارد'}
آیا این کانفیگ برای اپراتورهای ایران پایدار است؟ نکات مهم در تنظیمات کلاینت را بگو.`;
      setInput(prompt);
    }
  }, [initialConfigToAnalyze]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          role: selectedRole,
          model: selectedModel,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || 'خطا در ارتباط با مدل هوش مصنوعی');
      }

      const botMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ خطا: ${err.message || 'مشکلی رخ داد. لطفاً مجدداً تلاش کنید.'}`,
        timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const quickPrompts = [
    'تفاوت VLESS Reality با VMess چیه؟',
    'چرا پینگ سبزه ولی سایت‌ها باز نمی‌شن؟',
    'بهترین تنظیمات کلاینت v2rayNG چیه؟',
    'چطور نشت DNS (DNS Leak) رو مهار کنیم؟',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full h-[88vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 p-0.5 shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  مشاور هوشمند شبکه و پروکسی جیمینای
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
                  Gemini Multi-turn
                </span>
              </div>
              <p className="text-xs text-slate-400">
                پاسخ به سوالات فنی، تحلیل نودها و رفع خطاهای اتصال
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMessages([messages[0]])}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
              title="پاک کردن تاریخچه چت"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Roles and Models selector bar */}
        <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          {/* Role selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-medium">نقش دستیار:</span>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as ChatRole)}
              className="bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-lg px-2.5 py-1 text-slate-200 outline-none cursor-pointer"
            >
              <option value="network_expert">کارشناس عمومی و راهنمای کانفیگ</option>
              <option value="bypass_specialist">متخصص پروتکل و بای‌پاس (Reality/Hy2)</option>
              <option value="troubleshooter">عیب‌یاب و رفع خطای قطعی اینترنت</option>
              <option value="security_architect">معمار امنیت، رمزنگاری و DNS</option>
            </select>
          </div>

          {/* Model selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-medium">مدل هوش مصنوعی:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as ChatModel)}
              className="bg-slate-900 border border-slate-700/80 focus:border-indigo-500 rounded-lg px-2.5 py-1 text-slate-200 font-mono text-[11px] outline-none cursor-pointer"
            >
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (سریع و سبک)</option>
              <option value="gemini-3.5-flash">gemini-3.5-flash (متعادل و عمومی)</option>
              <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (پیچیده و استدلال عمیق)</option>
            </select>
          </div>
        </div>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-xs font-bold ${
                    isUser
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'bg-slate-800 border border-slate-700 text-cyan-400'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-950/80 border border-slate-800/90 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {/* Content */}
                  <div className="whitespace-pre-wrap break-words">{m.content}</div>

                  {/* Message Meta & Action Footer */}
                  <div
                    className={`mt-2 pt-1.5 flex items-center justify-between gap-3 text-[11px] ${
                      isUser ? 'text-indigo-200 border-t border-indigo-500/40' : 'text-slate-400 border-t border-slate-800/80'
                    }`}
                  >
                    <span>{m.timestamp}</span>

                    <div className="flex items-center gap-1.5">
                      {!isUser && m.modelUsed && (
                        <span className="font-mono text-[10px] text-slate-500">
                          {m.modelUsed}
                        </span>
                      )}

                      {/* Copy message button */}
                      <button
                        onClick={() => handleCopyMessage(m.id, m.content)}
                        className="p-1 hover:text-white transition"
                        title="کپی متن"
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Speak aloud button */}
                      {!isUser && onPlayTTS && (
                        <button
                          onClick={() => onPlayTTS(m.content)}
                          className="p-1 hover:text-amber-400 transition"
                          title="خواندن صوتی این پاسخ با Gemini Flash TTS"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 items-center text-slate-400 text-xs py-2">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <span>جیمینای در حال استدلال و نوشتن پاسخ...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        {messages.length <= 2 && (
          <div className="px-4 py-2 border-t border-slate-800/60 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            <span className="text-[11px] text-slate-400 shrink-0">پیشنهادات:</span>
            {quickPrompts.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-[11px] text-slate-300 hover:text-white transition whitespace-nowrap"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-slate-950/90 border-t border-slate-800 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="سوال، خطا یا درخواست بررسی کانفیگ خود را بنویسید..."
              disabled={loading}
              className="flex-1 bg-slate-900 border border-slate-700/80 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 outline-none transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition disabled:opacity-50 shrink-0 flex items-center gap-1.5"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">ارسال</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
