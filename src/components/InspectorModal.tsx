import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { X, Copy, Check, Code, Shield, Network, Server, Key } from 'lucide-react';

interface InspectorModalProps {
  config: ParsedConfig | null;
  onClose: () => void;
}

export const InspectorModal: React.FC<InspectorModalProps> = ({ config, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'table' | 'json'>('table');

  if (!config) return null;

  const handleCopyRaw = async () => {
    try {
      await navigator.clipboard.writeText(config.raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const fields = [
    { label: 'پروتکل (Protocol)', value: config.protocol.toUpperCase(), icon: Network },
    { label: 'نام نمایشی (Remark)', value: config.name, icon: Server },
    { label: 'آدرس هاست / سرور (Host/Address)', value: config.server, isCode: true },
    { label: 'پورت ارتباطی (Port)', value: config.port.toString(), isCode: true },
    { label: 'کشور و منطقه (Location)', value: `${config.countryName} (${config.countryCode})` },
    { label: 'نوع انتقال (Transport / Network)', value: config.transport || 'tcp', isCode: true },
    { label: 'امنیت و رمزنگاری (Security)', value: config.security || 'none', isCode: true },
    { label: 'نام سرور فرضی (SNI / ServerName)', value: config.sni || '(تنظیم نشده)', isCode: true },
    { label: 'مسیر / سرویس (Path / ServiceName)', value: config.path || '(پیش‌فرض)', isCode: true },
    { label: 'شناسه کاربری / پسورد (UUID / Password)', value: config.uuidOrPassword || '(مخفی یا درون لینک)', isCode: true },
    { label: 'منبع استخراج (Source)', value: config.source },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {config.protocol}
            </span>
            <h3 className="text-base font-bold text-white truncate max-w-[340px]">
              مشخصات و کالبدشکافی فنی کانفیگ
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between px-6 pt-4 shrink-0">
          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTab === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              جدول پارامترها
            </button>
            <button
              onClick={() => setActiveTab('json')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTab === 'json' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              کد خام و JSON
            </button>
          </div>

          <button
            onClick={handleCopyRaw}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              copied ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{copied ? 'کپی شد!' : 'کپی لینک خام'}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {activeTab === 'table' ? (
            <div className="border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800 bg-slate-950/40">
              {fields.map((f, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 gap-1 hover:bg-slate-800/30 transition text-xs">
                  <span className="text-slate-400 font-medium">{f.label}</span>
                  <span 
                    className={`${f.isCode ? 'font-mono text-cyan-300' : 'text-slate-200'} truncate max-w-[320px]`}
                    dir={f.isCode ? 'ltr' : 'rtl'}
                  >
                    {f.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-400 mb-1.5 font-medium">لینک خام (Raw URI):</div>
                <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap break-all" dir="ltr">
                  {config.raw}
                </pre>
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1.5 font-medium">پارامترهای دیکود شده (Decoded Object):</div>
                <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-emerald-400 overflow-x-auto max-h-60" dir="ltr">
                  {JSON.stringify(config.details, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
