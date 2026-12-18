import React, { useState } from 'react';
import { ParsedConfig } from '../types';
import { X, Copy, Check, Download, FileCode } from 'lucide-react';

interface ClashConverterModalProps {
  configs: ParsedConfig[];
  onClose: () => void;
}

export const ClashConverterModal: React.FC<ClashConverterModalProps> = ({
  configs,
  onClose,
}) => {
  const [format, setFormat] = useState<'clash' | 'singbox'>('clash');
  const [copied, setCopied] = useState(false);

  // Generate Clash YAML snippet
  const generateClashYaml = () => {
    let yaml = `port: 7890\nallow-lan: true\nmode: rule\nlog-level: info\nproxies:\n`;
    configs.slice(0, 20).forEach((c, idx) => {
      yaml += `  - name: "${c.name.replace(/"/g, '')}"\n`;
      yaml += `    type: ${c.protocol === 'vless' ? 'vless' : c.protocol === 'vmess' ? 'vmess' : 'trojan'}\n`;
      yaml += `    server: ${c.server}\n`;
      yaml += `    port: ${c.port}\n`;
      if (c.uuidOrPassword) {
        yaml += `    uuid: ${c.uuidOrPassword}\n`;
      }
      yaml += `    network: ${c.transport || 'tcp'}\n`;
      yaml += `    tls: ${c.security && c.security !== 'none' ? 'true' : 'false'}\n`;
      if (c.sni) {
        yaml += `    servername: ${c.sni}\n`;
      }
      if (c.protocol === 'vless' && c.security?.toLowerCase().includes('reality')) {
        yaml += `    reality-opts: { pbk: "public-key-placeholder", sid: "" }\n`;
      }
    });
    return yaml;
  };

  // Generate Sing-box JSON snippet
  const generateSingBoxJson = () => {
    const outbounds = configs.slice(0, 20).map((c) => ({
      tag: c.name,
      type: c.protocol,
      server: c.server,
      server_port: c.port,
      uuid: c.uuidOrPassword || '',
      packet_encoding: 'xudp',
    }));
    return JSON.stringify({ log: { level: 'info' }, outbounds }, null, 2);
  };

  const content = format === 'clash' ? generateClashYaml() : generateSingBoxJson();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: format === 'clash' ? 'text/yaml' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = format === 'clash' ? 'config-clash.yaml' : 'config-singbox.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-500 p-0.5 shadow-md shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <FileCode className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">مبدل پیشرفته به Clash و Sing-box</h3>
              <p className="text-xs text-slate-400">تبدیل کانفیگ‌ها به فرمت‌های YAML و JSON استاندارد</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setFormat('clash')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${format === 'clash' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Clash YAML
              </button>
              <button
                onClick={() => setFormat('singbox')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${format === 'singbox' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Sing-box JSON
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-200'}`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copied ? 'کپی شد!' : 'کپی خروجی'}</span>
              </button>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>دانلود فایل</span>
              </button>
            </div>
          </div>

          <textarea
            readOnly
            value={content}
            rows={12}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs text-slate-300 outline-none resize-none"
            dir="ltr"
          />
        </div>
      </div>
    </div>
  );
};
