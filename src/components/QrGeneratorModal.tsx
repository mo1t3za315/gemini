import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, QrCode, Copy, Check, Download, Sparkles } from 'lucide-react';

interface QrGeneratorModalProps {
  onClose: () => void;
}

export const QrGeneratorModal: React.FC<QrGeneratorModalProps> = ({ onClose }) => {
  const [inputText, setInputText] = useState('vless://550e8400-e29b-41d4-a716-446655440000@server.example.com:443?type=ws&security=tls#Sample-Config');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!inputText.trim()) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(inputText.trim(), {
      width: 320,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR error', err));
  }, [inputText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qrcode-custom-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 p-0.5 shadow-md shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <QrCode className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">تولیدکننده بارکد QR اختصاصی</h3>
              <p className="text-xs text-slate-400">ساخت QR برای هر نوع لینک کانفیگ یا متن دلخواه</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-center">
          <div className="space-y-1.5 text-right">
            <label className="text-xs text-slate-300 font-medium block">
              لینک کانفیگ یا متن دلخواه:
            </label>
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="vless://... یا هر متن دیگری را اینجا وارد کنید"
              className="w-full bg-slate-950 border border-slate-700/80 focus:border-cyan-500 rounded-xl p-3 font-mono text-xs text-white outline-none resize-none"
              dir="ltr"
            />
          </div>

          <div className="bg-white p-4 rounded-2xl inline-block shadow-xl border-4 border-slate-800">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" className="w-48 h-48 mx-auto block" />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">
                متن وارد کنید
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                copied ? 'bg-emerald-600 text-white' : 'bg-cyan-600 hover:bg-cyan-500 text-white'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'کپی شد!' : 'کپی متن'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>دانلود QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
