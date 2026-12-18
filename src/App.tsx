import React, { useEffect, useState, useMemo } from 'react';
import { 
  ParsedConfig, 
  ProtocolFilter, 
  SecurityFilter, 
  SortOption 
} from './types';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { ConfigCard } from './components/ConfigCard';
import { QrModal } from './components/QrModal';
import { InspectorModal } from './components/InspectorModal';
import { ExportModal } from './components/ExportModal';
import { CustomSourceModal } from './components/CustomSourceModal';
import { GeminiChatModal } from './components/GeminiChatModal';
import { AudioGuideModal } from './components/AudioGuideModal';
import { ImageGeneratorModal } from './components/ImageGeneratorModal';
import { BulkPingModal } from './components/BulkPingModal';
import { ClashConverterModal } from './components/ClashConverterModal';
import { SpeedTestModal } from './components/SpeedTestModal';
import { SourcesManagerModal, SourceItem } from './components/SourcesManagerModal';
import { QrGeneratorModal } from './components/QrGeneratorModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { NetworkToolkitHub } from './components/NetworkToolkitHub';
import { AllToolsDashboard } from './components/AllToolsDashboard';
import { 
  Loader2, 
  AlertCircle, 
  RefreshCw, 
  Radio, 
  Sparkles, 
  ShieldCheck, 
  Cpu, 
  ArrowUp, 
  CheckCircle,
  Smartphone,
  Layers,
  ChevronDown,
  Activity,
  FileCode,
  Globe,
  Settings,
  QrCode,
  BarChart3,
  Wrench
} from 'lucide-react';

export default function App() {
  const [configs, setConfigs] = useState<ParsedConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolFilter>('all');
  const [selectedSecurity, setSelectedSecurity] = useState<SecurityFilter>('all');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('ping-asc');

  const [sources, setSources] = useState<SourceItem[]>([
    { id: 'tvc-normal', name: 'TVC Mixed Subscription (GitHub)', url: 'https://raw.githubusercontent.com/yebekhe/TVC/main/subscriptions/xray/normal/mix', enabled: true },
    { id: 'vfarid-sub', name: 'V2ray-Configs / Barry-Far (Sub1)', url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub1.txt', enabled: true },
    { id: 'freefq-daily', name: 'FreeFQ Daily Nodes', url: 'https://raw.githubusercontent.com/freefq/free/master/v2', enabled: true },
    { id: 'barreto-mix', name: 'Barreto Sub Mix', url: 'https://raw.githubusercontent.com/barry-far/V2ray-Configs/main/Sub2.txt', enabled: true },
  ]);

  // Display limit for fast rendering
  const [visibleCount, setVisibleCount] = useState(24);

  // Modals
  const [qrConfig, setQrConfig] = useState<ParsedConfig | null>(null);
  const [inspectConfig, setInspectConfig] = useState<ParsedConfig | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAddSourceOpen, setIsAddSourceOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatConfigToAnalyze, setChatConfigToAnalyze] = useState<ParsedConfig | null>(null);
  const [isTTSOpen, setIsTTSOpen] = useState(false);
  const [ttsInitialText, setTtsInitialText] = useState<string>('');
  const [isImageGenOpen, setIsImageGenOpen] = useState(false);
  const [isBulkPingOpen, setIsBulkPingOpen] = useState(false);
  const [isClashConvOpen, setIsClashConvOpen] = useState(false);
  const [isSpeedTestOpen, setIsSpeedTestOpen] = useState(false);
  const [isSourcesManagerOpen, setIsSourcesManagerOpen] = useState(false);
  const [isQrGenOpen, setIsQrGenOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isNetworkToolkitOpen, setIsNetworkToolkitOpen] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState<'both' | 'tools' | 'configs'>('both');

  // Fetch configs from backend
  const fetchConfigs = async (refresh = false, customSources = sources) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sources: customSources, refresh }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'خطا در دریافت لیست کانفیگ‌ها');
      }
      setConfigs(data.configs || []);
      setLastUpdated(data.lastUpdated || new Date().toISOString());
    } catch (err: any) {
      setError(err.message || 'عدم برقراری ارتباط با سرور');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  // Compute available countries with counts
  const availableCountries = useMemo(() => {
    const map = new Map<string, { code: string; name: string; count: number }>();
    configs.forEach((c) => {
      const code = c.countryCode || 'GLOBAL';
      const name = c.countryName || 'Global / Other';
      if (!map.has(code)) {
        map.set(code, { code, name, count: 1 });
      } else {
        map.get(code)!.count += 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [configs]);

  // Filter & sort logic
  const filteredConfigs = useMemo(() => {
    return configs
      .filter((c) => {
        // Protocol filter
        if (selectedProtocol !== 'all' && c.protocol !== selectedProtocol) {
          return false;
        }

        // Security filter
        if (selectedSecurity === 'reality') {
          if (!c.security?.toLowerCase().includes('reality')) return false;
        } else if (selectedSecurity === 'tls') {
          if (c.security?.toLowerCase().includes('reality') || (!c.security?.toLowerCase().includes('tls') && c.port !== 443)) {
            return false;
          }
        } else if (selectedSecurity === 'none') {
          if (c.security && c.security !== 'none') return false;
        }

        // Country filter
        if (selectedCountry !== 'all' && c.countryCode !== selectedCountry) {
          return false;
        }

        // Search term
        if (searchTerm.trim()) {
          const s = searchTerm.toLowerCase();
          const matchesName = c.name.toLowerCase().includes(s);
          const matchesServer = c.server.toLowerCase().includes(s);
          const matchesPort = c.port.toString().includes(s);
          const matchesSni = c.sni ? c.sni.toLowerCase().includes(s) : false;
          if (!matchesName && !matchesServer && !matchesPort && !matchesSni) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'ping-asc') {
          return (a.ping || 999) - (b.ping || 999);
        }
        if (sortBy === 'ping-desc') {
          return (b.ping || 0) - (a.ping || 0);
        }
        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === 'country') {
          return a.countryName.localeCompare(b.countryName);
        }
        return 0;
      });
  }, [configs, selectedProtocol, selectedSecurity, selectedCountry, searchTerm, sortBy]);

  const displayedConfigs = useMemo(() => {
    return filteredConfigs.slice(0, visibleCount);
  }, [filteredConfigs, visibleCount]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedProtocol('all');
    setSelectedSecurity('all');
    setSelectedCountry('all');
    setSortBy('ping-asc');
  };

  const handleAskAI = (config: ParsedConfig) => {
    setChatConfigToAnalyze(config);
    setIsChatOpen(true);
  };

  const handleSpeakConfig = (config: ParsedConfig) => {
    const text = `توضیحات کانفیگ: این کانفیگ از نوع پروتکل ${config.protocol.toUpperCase()} واقع در کشور ${config.countryName} است. نوع رمزنگاری آن ${config.security || 'عادی'} و بستر انتقال داده ${config.transport} می‌باشد. پینگ تخمینی آن حدود ${config.ping || 80} میلی‌ثانیه گزارش شده است.`;
    setTtsInitialText(text);
    setIsTTSOpen(true);
  };

  const handleConfigsAdded = (newConfigs: ParsedConfig[]) => {
    setConfigs((prev) => {
      const combined = [...newConfigs, ...prev];
      // remove duplicate raw
      const unique = combined.filter((v, i, a) => a.findIndex((t) => t.raw === v.raw) === i);
      return unique;
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <Header
        onRefresh={() => fetchConfigs(true)}
        isLoading={loading}
        onOpenChat={() => {
          setChatConfigToAnalyze(null);
          setIsChatOpen(true);
        }}
        onOpenTTS={() => {
          setTtsInitialText('');
          setIsTTSOpen(true);
        }}
        onOpenImageGen={() => setIsImageGenOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenAddSource={() => setIsAddSourceOpen(true)}
        totalCount={configs.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Hero Section Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-slate-900/60 border border-indigo-500/20 p-6 sm:p-8 mb-6 shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>پایش زنده منابع و سورس‌های عمومی معتبر</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                کالکتور و موتور تجمیع کانفیگ‌های V2Ray، Reality و Hysteria
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                استخراج مستقیم، تست تاخیر، پارس فنی مشخصات، تولید بارکد QR، خروجی سابسکریپشن Base64 و دستیار هوشمند جیمینای جهت عیب‌یابی و راهنمایی صوتی.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setIsChatOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>مشاوره و حل خطای اتصال</span>
              </button>

              <button
                onClick={() => setIsExportOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>خروجی اشتراک (Sub)</span>
              </button>
            </div>
          </div>

          {/* Decorative glowing gradient sphere in background */}
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute right-10 -top-20 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Stats summary */}
        <StatsBar
          configs={configs}
          filteredCount={filteredConfigs.length}
          lastUpdated={lastUpdated}
        />

        {/* Pro Tools Quick Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mb-6">
          <button
            onClick={() => setIsBulkPingOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 hover:border-emerald-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">تست پینگ گروهی</span>
              <span className="text-[11px] text-slate-400">سنجش سرعت همزمان</span>
            </div>
          </button>

          <button
            onClick={() => setIsClashConvOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/60 to-slate-900 border border-cyan-500/30 hover:border-cyan-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
              <FileCode className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">مبدل Clash و Sing-box</span>
              <span className="text-[11px] text-slate-400">خروجی YAML و JSON</span>
            </div>
          </button>

          <button
            onClick={() => setIsSpeedTestOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-slate-900 border border-indigo-500/30 hover:border-indigo-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">تست IP و DNS Leak</span>
              <span className="text-[11px] text-slate-400">بررسی لوکیشن و امنیت</span>
            </div>
          </button>

          <button
            onClick={() => setIsSourcesManagerOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/30 hover:border-purple-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5 text-purple-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">مدیریت سورس‌ها</span>
              <span className="text-[11px] text-slate-400">ویرایش و فعال‌سازی منابع</span>
            </div>
          </button>

          <button
            onClick={() => setIsQrGenOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/30 hover:border-amber-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-amber-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">تولیدکننده QR</span>
              <span className="text-[11px] text-slate-400">ساخت بارکد سفارشی</span>
            </div>
          </button>

          <button
            onClick={() => setIsAnalyticsOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-pink-950/60 to-slate-900 border border-pink-500/30 hover:border-pink-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5 text-pink-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">نمودارهای تحلیلی</span>
              <span className="text-[11px] text-slate-400">آمار پروتکل‌ها و لوکیشن‌ها</span>
            </div>
          </button>

          <button
            onClick={() => {
              if (activeMainTab === 'configs') setActiveMainTab('tools');
              setTimeout(() => {
                document.getElementById('all-tools-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-950/60 to-slate-900 border border-blue-500/30 hover:border-blue-500/60 text-right transition group shadow-sm"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-blue-400 group-hover:scale-110 transition" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">جعبه ابزار شبکه (۲۴)</span>
              <span className="text-[11px] text-slate-400">مشاهده همه ابزارها</span>
            </div>
          </button>
        </div>

        {/* Main Section Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2 mb-6 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 max-w-2xl mx-auto">
          <button
            onClick={() => setActiveMainTab('both')}
            className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeMainTab === 'both' ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>نمایش همه (ابزارها + کانفیگ)</span>
          </button>
          <button
            onClick={() => setActiveMainTab('tools')}
            className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeMainTab === 'tools' ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>۲۴ ابزار شبکه</span>
          </button>
          <button
            onClick={() => setActiveMainTab('configs')}
            className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeMainTab === 'configs' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>کانفیگ‌ها ({configs.length})</span>
          </button>
        </div>

        {(activeMainTab === 'both' || activeMainTab === 'tools') && (
          <AllToolsDashboard />
        )}

        {(activeMainTab === 'both' || activeMainTab === 'configs') && (
          <>
            {/* Filters and Search */}
            <FilterBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              selectedProtocol={selectedProtocol}
              onProtocolChange={setSelectedProtocol}
              selectedSecurity={selectedSecurity}
              onSecurityChange={setSelectedSecurity}
              selectedCountry={selectedCountry}
              onCountryChange={setSelectedCountry}
              sortBy={sortBy}
              onSortChange={setSortBy}
              availableCountries={availableCountries}
              onReset={handleResetFilters}
            />

            {/* Content State: Loading, Error, Empty, or Cards */}
            {loading && configs.length === 0 ? (
              <div className="py-24 text-center space-y-4">
                <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
                <h3 className="text-base font-bold text-white">در حال جمع‌آوری و استخراج کانفیگ‌ها از منابع عمومی...</h3>
                <p className="text-xs text-slate-400">سورس‌های گیت‌هاب و لینک‌های سابسکریپشن در حال پایش و اعتبارسنجی هستند</p>
              </div>
            ) : error && configs.length === 0 ? (
              <div className="py-16 text-center max-w-md mx-auto p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">خطا در بارگذاری اطلاعات</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
                <button
                  onClick={() => fetchConfigs(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : filteredConfigs.length === 0 ? (
              <div className="py-16 text-center max-w-md mx-auto p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">کانفیگی با این مشخصات یافت نشد</h3>
                <p className="text-xs text-slate-400">
                  می‌توانید فیلترهای اعمال شده را تغییر دهید یا دکمه حذف فیلترها را بزنید.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
                >
                  حذف فیلترها
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Grid of Config Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {displayedConfigs.map((config) => (
                    <ConfigCard
                      key={config.id}
                      config={config}
                      onOpenQr={setQrConfig}
                      onOpenInspect={setInspectConfig}
                      onAskAI={handleAskAI}
                      onSpeakConfig={handleSpeakConfig}
                    />
                  ))}
                </div>

                {/* Load more button */}
                {visibleCount < filteredConfigs.length && (
                  <div className="text-center pt-4 pb-6">
                    <button
                      onClick={() => setVisibleCount((prev) => prev + 24)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white transition shadow-sm"
                    >
                      <ChevronDown className="w-4 h-4" />
                      <span>نمایش کانفیگ‌های بیشتر (باقی‌مانده: {filteredConfigs.length - visibleCount})</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-8 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Radio className="w-4 h-4 text-cyan-400" />
            <span>ConfigHub • سامانه کالکتور کانفیگ‌های عمومی، راهنمای صوتی و دستیار شبکه هوش مصنوعی</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>سازگار با: v2rayNG, Streisand, Sing-box, NekoBox, Shadowrocket, v2rayN</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {qrConfig && (
        <QrModal config={qrConfig} onClose={() => setQrConfig(null)} />
      )}

      {inspectConfig && (
        <InspectorModal config={inspectConfig} onClose={() => setInspectConfig(null)} />
      )}

      {isExportOpen && (
        <ExportModal
          configs={configs}
          filteredConfigs={filteredConfigs}
          onClose={() => setIsExportOpen(false)}
        />
      )}

      {isAddSourceOpen && (
        <CustomSourceModal
          onClose={() => setIsAddSourceOpen(false)}
          onConfigsAdded={handleConfigsAdded}
        />
      )}

      {isChatOpen && (
        <GeminiChatModal
          onClose={() => {
            setIsChatOpen(false);
            setChatConfigToAnalyze(null);
          }}
          initialConfigToAnalyze={chatConfigToAnalyze}
          onPlayTTS={(botText) => {
            setTtsInitialText(botText);
            setIsTTSOpen(true);
          }}
        />
      )}

      {isTTSOpen && (
        <AudioGuideModal
          onClose={() => setIsTTSOpen(false)}
          initialText={ttsInitialText}
        />
      )}

      {isImageGenOpen && (
        <ImageGeneratorModal onClose={() => setIsImageGenOpen(false)} />
      )}

      {isBulkPingOpen && (
        <BulkPingModal
          configs={configs}
          onClose={() => setIsBulkPingOpen(false)}
          onUpdatePing={(id, ping) => {
            setConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, ping } : c)));
          }}
        />
      )}

      {isClashConvOpen && (
        <ClashConverterModal
          configs={filteredConfigs.length > 0 ? filteredConfigs : configs}
          onClose={() => setIsClashConvOpen(false)}
        />
      )}

      {isSpeedTestOpen && (
        <SpeedTestModal onClose={() => setIsSpeedTestOpen(false)} />
      )}

      {isSourcesManagerOpen && (
        <SourcesManagerModal
          sources={sources}
          onClose={() => setIsSourcesManagerOpen(false)}
          onSaveSources={(updated) => {
            setSources(updated);
            fetchConfigs(true, updated);
          }}
        />
      )}

      {isQrGenOpen && (
        <QrGeneratorModal onClose={() => setIsQrGenOpen(false)} />
      )}

      {isAnalyticsOpen && (
        <AnalyticsCharts configs={configs} onClose={() => setIsAnalyticsOpen(false)} />
      )}

      {isNetworkToolkitOpen && (
        <NetworkToolkitHub onClose={() => setIsNetworkToolkitOpen(false)} />
      )}
    </div>
  );
}
