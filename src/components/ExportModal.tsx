import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { X, Copy, Check, Download, FileText, Share2, Layers } from 'lucide-react';

interface ExportModalProps {
  configs: ParsedConfig[];
  filteredConfigs: ParsedConfig[];
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  configs,
  filteredConfigs,
  onClose,
}) => {
  const [useFilteredOnly, setUseFilteredOnly] = useState(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const targetList = useFilteredOnly ? filteredConfigs : configs;

  // Generate Base64 subscription
  const rawLinks = targetList.map((c) => c.raw).join('\n');
  const base64Sub = typeof btoa !== 'undefined' ? btoa(unescape(encodeURIComponent(rawLinks))) : '';

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // fallback
    }
  };

  const downloadFile = (content: string, filename: string, type = 'text/plain') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              خروجی و اشتراک‌گذاری کانفیگ‌ها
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
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Target Selector */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
            <span className="text-xs text-slate-300 font-medium">محدوده خروجی:</span>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setUseFilteredOnly(false)}
                className={`px-3 py-1.5 rounded-xl font-medium transition ${
                  !useFilteredOnly
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                تمام {configs.length} کانفیگ
              </button>
              <button
                onClick={() => setUseFilteredOnly(true)}
                className={`px-3 py-1.5 rounded-xl font-medium transition ${
                  useFilteredOnly
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                فقط فیلتر شده‌ها ({filteredConfigs.length})
              </button>
            </div>
          </div>

          {/* Option 1: Base64 Subscription */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>لینک سابسکریپشن کلاینت (Base64)</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    استاندارد v2rayNG & Streisand
                  </span>
                </h4>
                <p className="text-xs text-slate-400">
                  این متن را مستقیماً در بخش Subscription کلاینت وارد کنید.
                </p>
              </div>
              <button
                onClick={() => copyToClipboard(base64Sub, 'b64')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  copiedType === 'b64'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {copiedType === 'b64' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedType === 'b64' ? 'کپی شد!' : 'کپی سابسکریپشن'}</span>
              </button>
            </div>

            <textarea
              readOnly
              value={base64Sub.substring(0, 300) + '...'}
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-xs text-slate-400 outline-none resize-none"
              dir="ltr"
            />
          </div>

          {/* Option 2: Raw Links */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">متن خام تمام کانفیگ‌ها (Raw URLs)</h4>
                <p className="text-xs text-slate-400">
                  مجموعه لینک‌های vless://, vmess://, trojan:// در خطوط مجزا
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(rawLinks, 'raw')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    copiedType === 'raw'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  {copiedType === 'raw' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedType === 'raw' ? 'کپی شد' : 'کپی متن'}</span>
                </button>

                <button
                  onClick={() => downloadFile(rawLinks, `configs-${Date.now()}.txt`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                  title="دانلود فایل متنی txt"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>دانلود TXT</span>
                </button>
              </div>
            </div>

            <textarea
              readOnly
              value={rawLinks.split('\n').slice(0, 4).join('\n') + '\n...'}
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-xs text-slate-400 outline-none resize-none"
              dir="ltr"
            />
          </div>

          {/* Option 3: Download JSON */}
          <div className="flex items-center justify-between p-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl">
            <div>
              <span className="text-xs font-bold text-white block">دانلود ساختار کامل JSON</span>
              <span className="text-[11px] text-slate-400">شامل مشخصات دیکود شده، پینگ، آدرس و متادیتا</span>
            </div>
            <button
              onClick={() => downloadFile(JSON.stringify(targetList, null, 2), `configs-data-${Date.now()}.json`, 'application/json')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>دانلود JSON</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
