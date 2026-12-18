import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { 
  Copy, 
  Check, 
  QrCode, 
  Info, 
  Activity, 
  ShieldCheck, 
  Sparkles, 
  Volume2, 
  Globe, 
  Cpu, 
  Wifi, 
  RefreshCw 
} from 'lucide-react';

interface ConfigCardProps {
  config: ParsedConfig;
  onOpenQr: (config: ParsedConfig) => void;
  onOpenInspect: (config: ParsedConfig) => void;
  onAskAI: (config: ParsedConfig) => void;
  onSpeakConfig: (config: ParsedConfig) => void;
}

export const ConfigCard: React.FC<ConfigCardProps> = ({
  config,
  onOpenQr,
  onOpenInspect,
  onAskAI,
  onSpeakConfig,
}) => {
  const [copied, setCopied] = useState(false);
  const [ping, setPing] = useState<number | undefined>(config.ping);
  const [isPinging, setIsPinging] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(config.raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleRePing = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPinging(true);
    try {
      const res = await fetch('/api/ping-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host: config.server, port: config.port }),
      });
      const data = await res.json();
      if (data.success && typeof data.ping === 'number') {
        setPing(data.ping);
      }
    } catch {
      // ignore
    } finally {
      setIsPinging(false);
    }
  };

  // Protocol style color badge
  const getProtocolBadge = () => {
    switch (config.protocol) {
      case 'vless':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'vmess':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'trojan':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'hysteria2':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'tuic':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      case 'shadowsocks':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  const getPingColor = (p?: number) => {
    if (!p) return 'text-slate-400';
    if (p < 80) return 'text-emerald-400';
    if (p < 150) return 'text-amber-400';
    return 'text-rose-400';
  };

  const isReality = config.security?.toLowerCase().includes('reality');

  return (
    <div className="group relative bg-slate-900/70 hover:bg-slate-900 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-4 sm:p-5 transition-all duration-200 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Protocol Badge */}
            <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider border ${getProtocolBadge()}`}>
              {config.protocol}
            </span>

            {/* Reality / TLS Badge */}
            {isReality ? (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-400" />
                Reality
              </span>
            ) : config.security && config.security !== 'none' ? (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                {config.security.toUpperCase()}
              </span>
            ) : null}

            {/* Transport Badge */}
            {config.transport && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800/80 text-slate-400 border border-slate-700/60 uppercase">
                {config.transport}
              </span>
            )}
          </div>

          {/* Ping badge + Re-test */}
          <button
            onClick={handleRePing}
            disabled={isPinging}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-xs transition"
            title="تست تاخیر و پینگ سرور"
          >
            <Activity className={`w-3.5 h-3.5 ${isPinging ? 'animate-pulse text-indigo-400' : getPingColor(ping)}`} />
            <span className={`font-mono font-bold ${getPingColor(ping)}`}>
              {isPinging ? '...' : ping ? `${ping}ms` : 'تست'}
            </span>
            <RefreshCw className={`w-3 h-3 text-slate-500 ${isPinging ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Remark / Title */}
        <h3 className="text-sm font-semibold text-white line-clamp-2 leading-relaxed mb-2.5 group-hover:text-indigo-300 transition" title={config.name}>
          {config.name}
        </h3>

        {/* Server & Port details */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 mb-3.5 space-y-1.5 text-xs text-slate-400">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 text-[11px]">سرور / هاست:</span>
            <span className="font-mono text-slate-200 truncate max-w-[200px]" dir="ltr">
              {config.server}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 text-[11px]">پورت / کشور:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-slate-300">:{config.port}</span>
              <span className="text-slate-300 flex items-center gap-1 font-medium">
                <span>{config.countryName}</span>
              </span>
            </div>
          </div>

          {config.sni && (
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/50">
              <span className="text-slate-500 text-[11px]">SNI:</span>
              <span className="font-mono text-slate-300 truncate max-w-[190px]" dir="ltr">
                {config.sni}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-1.5 flex-wrap">
        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
          }`}
          title="کپی مستقیم لینک کانفیگ جهت پیست در کلاینت"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>کپی شد!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>کپی کانفیگ</span>
            </>
          )}
        </button>

        {/* QR Code Button */}
        <button
          onClick={() => onOpenQr(config)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
          title="نمایش بارکد QR جهت اسکن در موبایل"
        >
          <QrCode className="w-4 h-4 text-cyan-400" />
        </button>

        {/* Inspect Details */}
        <button
          onClick={() => onOpenInspect(config)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
          title="مشاهده مشخصات فنی، UUID و دیکود کانفیگ"
        >
          <Info className="w-4 h-4 text-slate-300" />
        </button>

        {/* Ask AI */}
        <button
          onClick={() => onAskAI(config)}
          className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 transition"
          title="تحلیل و عیب‌یابی این کانفیگ با هوش مصنوعی Gemini"
        >
          <Sparkles className="w-4 h-4 text-indigo-400" />
        </button>

        {/* TTS Explainer */}
        <button
          onClick={() => onSpeakConfig(config)}
          className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition"
          title="توضیح صوتی این کانفیگ با Gemini Flash TTS"
        >
          <Volume2 className="w-4 h-4 text-amber-400" />
        </button>
      </div>
    </div>
  );
};
