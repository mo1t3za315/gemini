import React from 'react';
import { 
  Radio, 
  RefreshCw, 
  Share2, 
  Sparkles, 
  Volume2, 
  Palette, 
  PlusCircle, 
  ShieldCheck,
  Server
} from 'lucide-react';

interface HeaderProps {
  onRefresh: () => void;
  isLoading: boolean;
  onOpenChat: () => void;
  onOpenTTS: () => void;
  onOpenImageGen: () => void;
  onOpenExport: () => void;
  onOpenAddSource: () => void;
  totalCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onRefresh,
  isLoading,
  onOpenChat,
  onOpenTTS,
  onOpenImageGen,
  onOpenExport,
  onOpenAddSource,
  totalCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-cyan-500 p-0.5 shadow-lg shadow-indigo-500/25">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  کانفیگ‌هاب <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">ConfigHub</span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                سامانه تجمیع، پایش و استخراج کانفیگ‌های عمومی V2Ray و ابزارهای هوش مصنوعی
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            {/* Custom Sub Button */}
            <button
              onClick={onOpenAddSource}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition shadow-sm"
              title="افزودن سورس یا لینک ساب دلخواه"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">افزودن سورس</span>
            </button>

            {/* Export Sub Button */}
            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition shadow-sm"
              title="خروجی لینک سابسکریپشن Base64 برای کلاینت‌ها"
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden md:inline">خروجی ساب</span>
            </button>

            {/* TTS Audio Guide */}
            <button
              onClick={onOpenTTS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-medium border border-amber-500/30 transition shadow-sm"
              title="راهنمای صوتی و دستیار صوتی Gemini Flash TTS"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">راهنمای صوتی</span>
            </button>

            {/* Image Generator */}
            <button
              onClick={onOpenImageGen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-medium border border-purple-500/30 transition shadow-sm"
              title="تولید کاور و آرت هوش مصنوعی در کیفیت‌های 1K, 2K, 4K"
            >
              <Palette className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden lg:inline">طراحی آرت نود</span>
            </button>

            {/* AI Advisor Chatbot */}
            <button
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition"
              title="چت‌بات هوش مصنوعی جیمینای برای عیب‌یابی و انتخاب کانفیگ"
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
              <span>مشاور هوشمند</span>
            </button>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition disabled:opacity-50"
              title="بروزرسانی زنده کانفیگ‌ها"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
