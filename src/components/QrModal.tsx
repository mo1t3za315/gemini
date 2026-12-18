import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import { ParsedConfig } from '../types';
import { X, Copy, Check, Download, Smartphone, Laptop, CheckCircle2 } from 'lucide-react';

interface QrModalProps {
  config: ParsedConfig | null;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ config, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'windows'>('android');

  useEffect(() => {
    if (!config) return;
    QRCode.toDataURL(config.raw, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR code error', err));
  }, [config]);

  if (!config) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(config.raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qrcode-${config.protocol}-${config.name.substring(0, 15).replace(/\s+/g, '_')}.png`;
    a.click();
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
            <span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {config.protocol}
            </span>
            <h3 className="text-base font-bold text-white truncate max-w-[280px]">
              اسکن و بارکد QR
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
        <div className="p-6 text-center">
          <p className="text-xs text-slate-400 mb-4 line-clamp-1 font-medium">
            {config.name}
          </p>

          {/* QR Code Container */}
          <div className="bg-white p-4 rounded-2xl inline-block shadow-xl mb-4 border-4 border-slate-800">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" className="w-56 h-56 mx-auto block" />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-slate-800">
                در حال ساخت QR...
              </div>
            )}
          </div>

          {/* Quick Buttons */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <button
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'کپی شد!' : 'کپی لینک کانفیگ'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>دانلود تصویر QR</span>
            </button>
          </div>

          {/* Client Guides Tabs */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3.5 text-right">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2 mb-2.5">
              <span className="text-xs font-bold text-slate-300">راهنمای سریع اتصال:</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveTab('android')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                    activeTab === 'android' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  اندروید
                </button>
                <button
                  onClick={() => setActiveTab('ios')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                    activeTab === 'ios' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  iOS (آیفون)
                </button>
                <button
                  onClick={() => setActiveTab('windows')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                    activeTab === 'windows' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ویندوز
                </button>
              </div>
            </div>

            {activeTab === 'android' && (
              <div className="text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>در <b>v2rayNG</b> یا <b>NekoBox</b>، روی دکمه + بالای صفحه بزنید.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>گزینه <b>Scan QRcode</b> یا <b>Import config from clipboard</b> را انتخاب کنید.</span>
                </div>
              </div>
            )}

            {activeTab === 'ios' && (
              <div className="text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>در <b>Streisand</b>، <b>Shadowrocket</b> یا <b>Sing-box</b> روی آیکون اسکن بزنید.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>دوربین را روی بارکد بالا بگیرید تا سرور فوراً ذخیره شود.</span>
                </div>
              </div>
            )}

            {activeTab === 'windows' && (
              <div className="text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>دکمه <b>کپی کانفیگ</b> را بزنید. سپس در <b>v2rayN</b> کلید <code>Ctrl + V</code> را فشار دهید.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
