import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Volume2, 
  Play, 
  Pause, 
  Download, 
  Loader2, 
  Sparkles, 
  Mic, 
  RotateCcw,
  FileAudio
} from 'lucide-react';

interface AudioGuideModalProps {
  onClose: () => void;
  initialText?: string;
}

export const AudioGuideModal: React.FC<AudioGuideModalProps> = ({
  onClose,
  initialText,
}) => {
  const [text, setText] = useState(
    initialText ||
      'سلام و درود! برای اتصال به کانفیگ‌های VLESS و Reality در گوشی همراه، ابتدا لینک کانفیگ را از لیست کپی کنید. سپس در برنامه v2rayNG یا Streisand، روی دکمه افزودن بزنید و گزینه ورود از کلیپ‌بورد را انتخاب نمایید. سرورهای با پینگ زیر هشتاد میلی‌ثانیه بالاترین سرعت را ارائه می‌دهند.'
  );
  const [voice, setVoice] = useState('Kore');
  const [style, setStyle] = useState('Clear, friendly and articulate tech assistant');
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (initialText) {
      setText(initialText);
      generateSpeech(initialText);
    }
  }, [initialText]);

  const presetTopics = [
    {
      title: 'راهنمای کامل اتصال در v2rayNG',
      text: 'برای اتصال به کانفیگ‌های عمومی، ابتدا برنامه v2rayNG را باز کنید. روی علامت مثبت بالای صفحه بزنید و Import config from clipboard را انتخاب کنید. سپس روی دکمه دایره‌ای اتصال در پایین بزنید تا ترافیک شما از طریق تونل امن رمزنگاری شود.',
    },
    {
      title: 'چرا پروتکل VLESS Reality بهتر است؟',
      text: 'پروتکل VLESS Reality اثر انگشت تی‌ال‌اس را شبیه‌سازی می‌کند و مستقیماً خود را پشت دامنه‌های معتبر جهانی پنهان می‌کند. به همین دلیل سیستم‌های فیلترینگ نمی‌توانند آن را از وب‌گردی عادی تفکیک کنند و قطعی بسیار کمتری دارد.',
    },
    {
      title: 'رفع خطای وصل بودن پینگ ولی قطعی اینترنت',
      text: 'اگر در تست اتصال، پینگ سبز دریافت می‌کنید اما هیچ سایتی باز نمی‌شود، معمولاً مشکل از نشت DNS یا تداخل MTU است. در تنظیمات کلاینت، گزینه Enable Sniffing را روشن کنید و دی‌ان‌اس را روی وان‌دات‌وان یا هشت‌دات‌هشت بگذارید.',
    },
  ];

  const generateSpeech = async (customText?: string) => {
    const promptText = customText || text;
    if (!promptText.trim()) {
      setError('متن راهنما نمی‌تواند خالی باشد.');
      return;
    }

    setLoading(true);
    setError(null);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);

    try {
      const res = await fetch('/api/gemini/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: promptText,
          voice,
          style,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.audioBase64) {
        throw new Error(data.error || 'خطا در تولید صدای هوش مصنوعی');
      }

      // Format as audio WAV data URI
      const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      setAudioUrl(url);

      // Initialize audio
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setAudioProgress(0);
      };

      audio.ontimeupdate = () => {
        if (audio.duration) {
          setAudioProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      await audio.play();
      setIsPlaying(true);
    } catch (err: any) {
      setError(err.message || 'خطا در تبدیل متن به گفتار');
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `gemini-tts-${Date.now()}.wav`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 p-0.5 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Volume2 className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  دستیار صوتی و راهنمای گویا
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                  gemini-3.8-flash-tts
                </span>
              </div>
              <p className="text-xs text-slate-400">
                تبدیل متن، آموزش‌ها و جزییات کانفیگ به گفتار طبیعی با جیمینای
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Preset Buttons */}
          <div>
            <span className="text-xs text-slate-400 font-medium block mb-2">
              موضوعات پیشنهادی راهنما:
            </span>
            <div className="flex gap-2 flex-wrap">
              {presetTopics.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setText(p.text);
                    generateSpeech(p.text);
                  }}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 hover:text-white transition"
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-300 font-medium block">
              متن مورد نظر برای خوانش صوتی:
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="متن دلخواه یا توضیحات کانفیگ را بنویسید..."
              className="w-full bg-slate-950 border border-slate-700/80 focus:border-amber-500 rounded-xl p-3 text-xs sm:text-sm text-slate-200 placeholder-slate-500 outline-none leading-relaxed resize-none"
            />
          </div>

          {/* Voice options */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block mb-1">گوینده (Voice Persona):</span>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-slate-200 outline-none"
              >
                <option value="Kore">Kore (گوینده گرم و هوشمند)</option>
                <option value="Puck">Puck (گوینده پرانرژی و رسا)</option>
                <option value="Charon">Charon (گوینده عمیق و جدی)</option>
                <option value="Fenrir">Fenrir (گوینده مقتدر)</option>
                <option value="Zephyr">Zephyr (گوینده آرام و شفاف)</option>
              </select>
            </div>

            <div>
              <span className="text-slate-400 block mb-1">لحن و استایل (Voice Style):</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-slate-200 outline-none"
              >
                <option value="Clear, friendly and articulate tech assistant">فنی، دوستانه و شفاف</option>
                <option value="Calm, educational and patient">آموزشی، شمرده و صبور</option>
                <option value="Professional news broadcast tone">حرفه‌ای و رسمی</option>
              </select>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              ⚠️ {error}
            </div>
          )}

          {/* Audio Player Container */}
          {audioUrl && (
            <div className="bg-slate-950 border border-amber-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="w-12 h-12 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 transition"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>

                  <div>
                    <span className="text-xs font-bold text-white block">
                      پخش صدای تولید شده (Gemini Flash TTS)
                    </span>
                    <span className="text-[11px] text-amber-400 font-mono">
                      {isPlaying ? 'در حال پخش...' : 'آماده پخش'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleDownload}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition flex items-center gap-1.5"
                  title="دانلود فایل صوتی WAV"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">دانلود WAV</span>
                </button>
              </div>

              {/* Progress Bar & Waveform representation */}
              <div className="space-y-1.5">
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-orange-400 h-full transition-all duration-100"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>WAV 24kHz Mono</span>
                  <span>گوینده: {voice}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={() => generateSpeech()}
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال تولید صوت با gemini-3.8-flash-tts...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>تولید و خوانش صوت با Gemini TTS</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
