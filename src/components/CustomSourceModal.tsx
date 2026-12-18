import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { X, Plus, Link as LinkIcon, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface CustomSourceModalProps {
  onClose: () => void;
  onConfigsAdded: (newConfigs: ParsedConfig[]) => void;
}

export const CustomSourceModal: React.FC<CustomSourceModalProps> = ({
  onClose,
  onConfigsAdded,
}) => {
  const [subUrl, setSubUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const presets = [
    {
      name: 'مجموعه TVC Xray (نرمال و پرسرعت)',
      url: 'https://raw.githubusercontent.com/yebekhe/TVC/main/subscriptions/xray/normal/mix',
    },
    {
      name: 'کانفیگ‌های عمومی Barry-Far Sub1',
      url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub1.txt',
    },
    {
      name: 'نودهای روزانه FreeFQ v2',
      url: 'https://raw.githubusercontent.com/freefq/free/master/v2',
    },
    {
      name: 'کانفیگ‌های مخلوط Barreto',
      url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub2.txt',
    },
  ];

  const handleFetch = async (targetUrl = subUrl) => {
    if (!targetUrl.trim()) {
      setError('لطفاً آدرس لینک ساب یا گیت‌هاب را وارد کنید.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessCount(null);

    try {
      const res = await fetch('/api/fetch-custom-sub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl.trim() }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'خطا در دریافت اطلاعات سورس');
      }

      if (data.configs.length === 0) {
        throw new Error('هیچ کانفیگ معتبری در این لینک یافت نشد.');
      }

      setSuccessCount(data.configs.length);
      onConfigsAdded(data.configs);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'درخواست با خطا مواجه شد');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">
              افزودن سورس یا لینک ساب دلخواه
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            می‌توانید هر لینک سابسکریپشن عمومی (Base64 یا خطی) یا لینک Raw گیت‌هاب را وارد کنید تا استخراج و به لیست زنده اضافه شود.
          </p>

          {/* Input & Fetch */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              آدرس سابسکریپشن یا لینک خام (URL):
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={subUrl}
                onChange={(e) => setSubUrl(e.target.value)}
                placeholder="https://raw.githubusercontent.com/.../sub.txt"
                className="flex-1 bg-slate-950 border border-slate-700/80 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none"
                dir="ltr"
              />
              <button
                onClick={() => handleFetch()}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                <span>استخراج</span>
              </button>
            </div>
          </div>

          {/* Status feedback */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successCount !== null && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>با موفقیت {successCount} کانفیگ استخراج و به داشبورد اضافه شد!</span>
            </div>
          )}

          {/* Preset Suggestions */}
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block mb-2">
              سورس‌های عمومی پیشنهادی (کلیک برای دریافت مستقیم):
            </span>
            <div className="space-y-1.5">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setSubUrl(p.url);
                    handleFetch(p.url);
                  }}
                  disabled={loading}
                  className="w-full text-right p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800 border border-slate-800/80 text-xs text-slate-300 hover:text-white transition flex items-center justify-between group"
                >
                  <span className="font-medium group-hover:text-cyan-300">{p.name}</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-400 font-mono" dir="ltr">
                    دریافت
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
