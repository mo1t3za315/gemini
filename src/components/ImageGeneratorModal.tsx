import React, { useState } from 'react';
import { ImageSize, AspectRatio } from '../types';
import { 
  X, 
  Palette, 
  Sparkles, 
  Loader2, 
  Download, 
  Sliders, 
  Check, 
  Layers, 
  ExternalLink,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface ImageGeneratorModalProps {
  onClose: () => void;
}

export const ImageGeneratorModal: React.FC<ImageGeneratorModalProps> = ({ onClose }) => {
  const [prompt, setPrompt] = useState(
    'A futuristic cyberpunk server node shield badge with glowing neon blue and cyan fiber optic circuits, dark titanium background, volumetric lighting, high tech security emblem, 8k resolution octane render'
  );
  // Affordance for user to specify image size (1K, 2K, and 4K) as required
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [loading, setLoading] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      title: 'سپر امنیت سایبرپانک نود',
      prompt: 'A futuristic cyber shield badge with glowing neon cyan and purple circuits, high tech proxy node emblem, dark sleek background, digital security symbol, 3d render',
    },
    {
      title: 'تونل پرسرعت فیبر نوری',
      prompt: 'Hyper-speed glowing fiber optic tunnel with electric blue neon light beams, data streaming at light speed, sleek dark aesthetic, hyper-detailed tech wallpaper',
    },
    {
      title: 'گیت‌وی کوانتومی و کره زمین',
      prompt: 'Holographic glowing earth interconnected with encrypted laser beams and orbital satellite nodes, deep space matrix grid, futuristic global network concept',
    },
    {
      title: 'محفظه قفل و والپیپر متالیک',
      prompt: 'Minimalist sleek titanium vault lock with glowing emerald green laser core, ultra secure privacy and uncrackable encryption aesthetics, studio lighting',
    },
  ];

  const handleGenerate = async (customPrompt?: string) => {
    const textPrompt = customPrompt || prompt;
    if (!textPrompt.trim()) {
      setError('متن توصیفی برای تولید تصویر نمی‌تواند خالی باشد.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textPrompt,
          imageSize, // '1K' | '2K' | '4K' affordance
          aspectRatio,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.imageUrl) {
        throw new Error(data.error || 'خطا در تولید تصویر با هوش مصنوعی');
      }

      setGeneratedImageUrl(data.imageUrl);
      setQuotaNotice(data.note || null);
    } catch (err: any) {
      setError(err.message || 'خطا در ارتباط با مدل gemini-3-pro-image-preview');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    const a = document.createElement('a');
    a.href = generatedImageUrl;
    a.download = `node-art-${imageSize}-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-500 to-pink-500 p-0.5 shadow-md shadow-purple-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Palette className="w-5 h-5 text-purple-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  تولید آرت و کاور باکیفیت پروکسی و نود
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono">
                  gemini-3-pro-image-preview
                </span>
              </div>
              <p className="text-xs text-slate-400">
                طراحی نشان‌های سایبری، کاور سرورها و پس‌زمینه‌های امنیتی با رزولوشن‌های 1K, 2K, 4K
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Preset Buttons */}
          <div>
            <span className="text-xs text-slate-400 font-medium block mb-2">
              الگوها و موضوعات محبوب:
            </span>
            <div className="flex gap-2 flex-wrap">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPrompt(p.prompt);
                    handleGenerate(p.prompt);
                  }}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 hover:text-white transition"
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt textarea */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-medium block">
              توصیف تصویر مورد نظر (انگلیسی یا فارسی):
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="توصیف جزئیات کاور یا نشان مورد نظر خود را بنویسید..."
              className="w-full bg-slate-950 border border-slate-700/80 focus:border-purple-500 rounded-xl p-3 text-xs sm:text-sm text-slate-200 placeholder-slate-500 outline-none leading-relaxed resize-none"
            />
          </div>

          {/* Controls: Image Size Affordance (1K, 2K, 4K) & Aspect Ratio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            {/* Image Size Affordance */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-purple-400" />
                  <span>کیفیت و رزولوشن تصویر (Image Size):</span>
                </span>
                <span className="text-[10px] text-purple-400 font-mono font-bold">
                  {imageSize}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setImageSize(size)}
                    className={`py-2 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center gap-0.5 border ${
                      imageSize === size
                        ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/30'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                    }`}
                  >
                    <span>{size}</span>
                    <span className="text-[9px] opacity-80 font-normal">
                      {size === '1K' ? 'استاندارد' : size === '2K' ? 'کیفیت بالا' : 'فوق‌العاده 4K'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>نسبت ابعاد (Aspect Ratio):</span>
                </span>
                <span className="text-[10px] text-cyan-400 font-mono font-bold">
                  {aspectRatio}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '1:1', label: 'مربع (1:1)' },
                  { id: '16:9', label: 'عریض (16:9)' },
                  { id: '9:16', label: 'استوری (9:16)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAspectRatio(item.id as AspectRatio)}
                    className={`py-2 rounded-xl text-xs font-bold transition border ${
                      aspectRatio === item.id
                        ? 'bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-600/30'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              ⚠️ {error}
            </div>
          )}

          {/* Generated Image Preview */}
          {generatedImageUrl && (
            <div className="bg-slate-950 border border-purple-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">تصویر تولید شده</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {imageSize} • {aspectRatio}
                  </span>
                </div>
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>دانلود فایل ({imageSize})</span>
                </button>
              </div>

              {quotaNotice && (
                <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs leading-relaxed">
                  💡 {quotaNotice}
                </div>
              )}

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center max-h-96">
                <img
                  src={generatedImageUrl}
                  alt="Generated Node Artwork"
                  className="w-full h-auto object-contain max-h-96 rounded-xl"
                />
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={() => handleGenerate()}
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-purple-600/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال پردازش و تولید تصویر با gemini-3-pro-image-preview ({imageSize})...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>تولید تصویر با کیفیت {imageSize}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
